import dns from 'node:dns/promises';
import net from 'node:net';

export interface PreviewCheckResult {
  statusCode: number;
  body: {
    ok: boolean;
    embeddable: 'likely' | 'blocked' | 'unknown';
    reason?: string;
    error?: string;
  };
}

const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_CHECKS_PER_WINDOW = 120;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(clientIp: string): boolean {
  const now = Date.now();
  const key = clientIp || 'unknown';
  const existing = rateBuckets.get(key) ?? [];
  const active = existing.filter((ts) => now - ts < RATE_WINDOW_MS);

  if (active.length >= MAX_CHECKS_PER_WINDOW) {
    rateBuckets.set(key, active);
    return true;
  }

  active.push(now);
  rateBuckets.set(key, active);

  if (rateBuckets.size > 500) {
    for (const [ip, timestamps] of rateBuckets.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (fresh.length === 0) rateBuckets.delete(ip);
      else rateBuckets.set(ip, fresh);
    }
  }

  return false;
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a >= 224) return true; // Multicast / reserved
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const cleaned = ip.trim().toLowerCase();
  const version = net.isIP(cleaned);
  if (version === 4) {
    return isPrivateOrReservedIpv4(cleaned);
  }
  if (version === 6) {
    if (cleaned === '::' || cleaned === '::1') return true;
    if (cleaned.startsWith('::ffff:')) {
      const mapped = cleaned.slice('::ffff:'.length);
      if (net.isIP(mapped) === 4) return isPrivateOrReservedIpv4(mapped);
    }
    if (cleaned.startsWith('fc') || cleaned.startsWith('fd')) return true; // ULA
    if (cleaned.startsWith('fe8') || cleaned.startsWith('fe9') || cleaned.startsWith('fea') || cleaned.startsWith('feb')) {
      return true; // Link-local
    }
    if (cleaned.startsWith('ff')) return true; // Multicast
    return false;
  }
  return true;
}

async function assertPublicHttpTarget(rawUrl: string): Promise<URL> {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 1000) {
    throw new Error('INVALID_URL');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('INVALID_URL');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('INVALID_URL');
  }

  if (parsed.username || parsed.password) {
    throw new Error('INVALID_URL');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    !host.includes('.') ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    throw new Error('BLOCKED_HOST');
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw new Error('BLOCKED_HOST');
    }
    return parsed;
  }

  const resolved = await dns.lookup(host, { all: true });
  if (!resolved.length || resolved.some((entry) => isPrivateOrReservedIp(entry.address))) {
    throw new Error('BLOCKED_HOST');
  }

  return parsed;
}

function inspectFrameHeaders(headers: Headers): { blocked: boolean; reason?: string } {
  const xfo = (headers.get('x-frame-options') || '').trim().toLowerCase();
  if (xfo) {
    if (xfo.includes('deny')) {
      return { blocked: true, reason: 'Website sends X-Frame-Options: DENY.' };
    }
    if (xfo.includes('sameorigin')) {
      return { blocked: true, reason: 'Website sends X-Frame-Options: SAMEORIGIN.' };
    }
  }

  const csp = headers.get('content-security-policy') || '';
  if (csp) {
    const directives = csp.split(';').map((d) => d.trim());
    const frameAncestors = directives.find((d) => d.toLowerCase().startsWith('frame-ancestors'));
    if (frameAncestors) {
      const value = frameAncestors.slice('frame-ancestors'.length).trim().toLowerCase();
      const tokens = value.split(/\s+/).filter(Boolean);
      const allowsAllHttps = tokens.includes('*') || tokens.includes('https:');
      if (!allowsAllHttps) {
        return {
          blocked: true,
          reason: 'Website restricts embedding via Content-Security-Policy (frame-ancestors).',
        };
      }
    }
  }

  return { blocked: false };
}

export async function checkWebsitePreviewability(
  rawUrl: string | undefined,
  clientIp = 'unknown'
): Promise<PreviewCheckResult> {
  if (isRateLimited(clientIp)) {
    return {
      statusCode: 429,
      body: { ok: false, embeddable: 'unknown', error: 'Too many preview checks. Please wait a moment.' },
    };
  }

  if (!rawUrl || typeof rawUrl !== 'string') {
    return {
      statusCode: 400,
      body: { ok: false, embeddable: 'unknown', error: 'Missing url parameter.' },
    };
  }

  let target: URL;
  try {
    target = await assertPublicHttpTarget(rawUrl);
  } catch (err) {
    const code = err instanceof Error ? err.message : 'INVALID_URL';
    return {
      statusCode: 400,
      body: {
        ok: false,
        embeddable: 'unknown',
        error: code === 'BLOCKED_HOST' ? 'Private or local network addresses are not permitted.' : 'Invalid URL.',
      },
    };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    let currentTarget = target;
    let response: Response | null = null;

    try {
      for (let hop = 0; hop <= 2; hop += 1) {
        response = await fetch(currentTarget.toString(), {
          method: 'HEAD',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent': 'FloraxenLabsPreviewInspector/1.0',
          },
        });

        if (response.status === 405 || response.status === 501) {
          response = await fetch(currentTarget.toString(), {
            method: 'GET',
            redirect: 'manual',
            signal: controller.signal,
            headers: {
              'User-Agent': 'FloraxenLabsPreviewInspector/1.0',
            },
          });
          void response.body?.cancel().catch(() => undefined);
        }

        const isRedirect =
          response.status === 301 ||
          response.status === 302 ||
          response.status === 303 ||
          response.status === 307 ||
          response.status === 308;

        if (!isRedirect) break;

        const location = response.headers.get('location');
        if (!location || hop === 2) break;

        const nextCandidate = new URL(location, currentTarget).toString();
        currentTarget = await assertPublicHttpTarget(nextCandidate);
      }
    } finally {
      clearTimeout(timer);
    }

    if (!response) {
      return {
        statusCode: 200,
        body: {
          ok: true,
          embeddable: 'unknown',
          reason: 'Could not verify embed headers ahead of time.',
        },
      };
    }

    const inspection = inspectFrameHeaders(response.headers);
    if (inspection.blocked) {
      return {
        statusCode: 200,
        body: {
          ok: true,
          embeddable: 'blocked',
          reason: inspection.reason,
        },
      };
    }

    return {
      statusCode: 200,
      body: {
        ok: true,
        embeddable: 'likely',
      },
    };
  } catch {
    return {
      statusCode: 200,
      body: {
        ok: true,
        embeddable: 'unknown',
        reason: 'Could not verify embed headers ahead of time.',
      },
    };
  }
}

const SAFE_RASTER_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/avif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]);

const MAX_PROXY_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_HTML_INSPECT_BYTES = 256 * 1024;

function normalizeContentType(headerValue: string | null): string {
  return (headerValue || '').split(';')[0].trim().toLowerCase();
}

async function readBoundedText(response: Response, maxBytes: number): Promise<string> {
  if (!response.body) return '';
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      const remaining = maxBytes - total;
      const slice = value.byteLength > remaining ? value.subarray(0, remaining) : value;
      chunks.push(slice);
      total += slice.byteLength;
      if (total >= maxBytes) break;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }

  return Buffer.concat(chunks).toString('utf8');
}

async function readBoundedBuffer(response: Response, maxBytes: number): Promise<Buffer | null> {
  const declared = Number(response.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes) {
    void response.body?.cancel().catch(() => undefined);
    return null;
  }

  if (!response.body) return Buffer.alloc(0);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      total += value.byteLength;
      if (total > maxBytes) {
        return null;
      }
      chunks.push(value);
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }

  return Buffer.concat(chunks);
}

function decodeBasicHtmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function extractMetaImageFromHtml(html: string): string | null {
  const metaTagRegex = /<(?:meta|link)\b[^>]{1,600}>/gi;
  const candidates: Array<{ priority: number; url: string }> = [];

  for (const match of html.matchAll(metaTagRegex)) {
    const tag = match[0];
    const propMatch = tag.match(/\b(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i);
    const relMatch = tag.match(/\brel\s*=\s*["']([^"']+)["']/i);
    const contentMatch = tag.match(/\bcontent\s*=\s*["']([^"']+)["']/i);
    const hrefMatch = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i);

    const key = (propMatch?.[1] || '').trim().toLowerCase();
    const rel = (relMatch?.[1] || '').trim().toLowerCase();
    const rawVal = (contentMatch?.[1] || hrefMatch?.[1] || '').trim();
    if (!rawVal) continue;

    if (key === 'og:image:secure_url') candidates.push({ priority: 1, url: rawVal });
    else if (key === 'og:image') candidates.push({ priority: 2, url: rawVal });
    else if (key === 'twitter:image:src' || key === 'twitter:image') candidates.push({ priority: 3, url: rawVal });
    else if (rel === 'image_src') candidates.push({ priority: 4, url: rawVal });
    else if (rel === 'apple-touch-icon') candidates.push({ priority: 5, url: rawVal });
  }

  candidates.sort((a, b) => a.priority - b.priority);
  return candidates[0]?.url ? decodeBasicHtmlEntities(candidates[0].url) : null;
}

async function fetchWithSafeRedirects(
  initialTarget: URL,
  signal: AbortSignal
): Promise<{ response: Response; finalTarget: URL }> {
  let currentTarget = initialTarget;
  let response: Response | null = null;

  for (let hop = 0; hop <= 3; hop += 1) {
    response = await fetch(currentTarget.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; FloraxenLabsPreview/1.0)',
        Accept: 'image/avif,image/webp,image/png,image/jpeg,image/gif,text/html;q=0.8,*/*;q=0.5',
      },
    });

    const isRedirect =
      response.status === 301 ||
      response.status === 302 ||
      response.status === 303 ||
      response.status === 307 ||
      response.status === 308;

    if (!isRedirect) break;

    void response.body?.cancel().catch(() => undefined);
    const location = response.headers.get('location');
    if (!location || hop === 3) break;

    const nextCandidate = new URL(location, currentTarget).toString();
    currentTarget = await assertPublicHttpTarget(nextCandidate);
  }

  if (!response) {
    throw new Error('NO_RESPONSE');
  }

  return { response, finalTarget: currentTarget };
}

export interface ResolveThumbnailResult {
  statusCode: number;
  body: {
    ok: boolean;
    imageUrl?: string;
    resolvedFromPage?: boolean;
    needsProxy?: boolean;
    error?: string;
  };
}

const THUMB_META_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const thumbMetaCache = new Map<string, { expiresAt: number; result: ResolveThumbnailResult }>();

export async function resolveThumbnailFromUrl(
  rawUrl: string | undefined,
  clientIp = 'unknown'
): Promise<ResolveThumbnailResult> {
  if (isRateLimited(clientIp)) {
    return {
      statusCode: 429,
      body: { ok: false, error: 'Too many thumbnail checks. Please wait a moment.' },
    };
  }

  if (!rawUrl || typeof rawUrl !== 'string') {
    return { statusCode: 400, body: { ok: false, error: 'Missing url parameter.' } };
  }

  let target: URL;
  try {
    target = await assertPublicHttpTarget(rawUrl);
  } catch (err) {
    const code = err instanceof Error ? err.message : 'INVALID_URL';
    return {
      statusCode: 400,
      body: {
        ok: false,
        error: code === 'BLOCKED_HOST' ? 'Private or local network addresses are not allowed.' : 'Invalid URL.',
      },
    };
  }

  const cacheKey = target.toString();
  const cached = thumbMetaCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);

  try {
    const { response, finalTarget } = await fetchWithSafeRedirects(target, controller.signal);
    const contentType = normalizeContentType(response.headers.get('content-type'));

    if (contentType === 'image/svg+xml') {
      void response.body?.cancel().catch(() => undefined);
      return {
        statusCode: 200,
        body: { ok: false, error: 'SVG URLs cannot be used as thumbnails for security reasons.' },
      };
    }

    if (SAFE_RASTER_IMAGE_TYPES.has(contentType)) {
      void response.body?.cancel().catch(() => undefined);
      const corp = (response.headers.get('cross-origin-resource-policy') || '').toLowerCase();
      return {
        statusCode: 200,
        body: {
          ok: response.ok,
          imageUrl: finalTarget.toString(),
          resolvedFromPage: false,
          needsProxy: corp.includes('same-origin') || corp.includes('same-site') || !response.ok,
          ...(response.ok ? {} : { error: `Image server responded with HTTP ${response.status}.` }),
        },
      };
    }

    if (contentType.includes('text/html') || contentType.includes('application/xhtml+xml')) {
      const html = await readBoundedText(response, MAX_HTML_INSPECT_BYTES);
      const rawExtracted = extractMetaImageFromHtml(html);
      if (!rawExtracted) {
        return {
          statusCode: 200,
          body: {
            ok: false,
            error: 'No preview image found on that webpage. Please paste a direct image URL or upload one.',
          },
        };
      }

      const resolvedCandidate = new URL(rawExtracted, finalTarget).toString();
      const verifiedImageTarget = await assertPublicHttpTarget(resolvedCandidate);
      const httpsUrl =
        verifiedImageTarget.protocol === 'http:'
          ? `https://${verifiedImageTarget.toString().slice('http://'.length)}`
          : verifiedImageTarget.toString();

      const successResult: ResolveThumbnailResult = {
        statusCode: 200,
        body: {
          ok: true,
          imageUrl: httpsUrl,
          resolvedFromPage: true,
        },
      };
      if (thumbMetaCache.size > 300) thumbMetaCache.clear();
      thumbMetaCache.set(cacheKey, {
        expiresAt: Date.now() + THUMB_META_CACHE_TTL_MS,
        result: successResult,
      });
      return successResult;
    }

    void response.body?.cancel().catch(() => undefined);
    return {
      statusCode: 200,
      body: {
        ok: false,
        error: 'This URL does not return a supported image (PNG, JPG, WebP, GIF, or AVIF).',
      },
    };
  } catch {
    return {
      statusCode: 200,
      body: {
        ok: false,
        error: 'Unable to fetch thumbnail metadata from that URL.',
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

export interface ProxyImageResult {
  statusCode: number;
  contentType?: string;
  buffer?: Buffer;
  error?: string;
}

export async function proxySafeImage(
  rawUrl: string | undefined,
  clientIp = 'unknown'
): Promise<ProxyImageResult> {
  if (isRateLimited(clientIp)) {
    return { statusCode: 429, error: 'Too many image requests. Please wait a moment.' };
  }

  if (!rawUrl || typeof rawUrl !== 'string') {
    return { statusCode: 400, error: 'Missing url parameter.' };
  }

  let target: URL;
  try {
    target = await assertPublicHttpTarget(rawUrl);
  } catch {
    return { statusCode: 400, error: 'Invalid or restricted image URL.' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const { response } = await fetchWithSafeRedirects(target, controller.signal);
    if (!response.ok) {
      void response.body?.cancel().catch(() => undefined);
      return { statusCode: 502, error: 'Upstream image host refused request.' };
    }

    const contentType = normalizeContentType(response.headers.get('content-type'));
    if (!SAFE_RASTER_IMAGE_TYPES.has(contentType)) {
      void response.body?.cancel().catch(() => undefined);
      return { statusCode: 415, error: 'Unsupported remote file type.' };
    }

    const buffer = await readBoundedBuffer(response, MAX_PROXY_IMAGE_BYTES);
    if (!buffer || buffer.byteLength === 0) {
      return { statusCode: 413, error: 'Image is empty or exceeds 5 MB limit.' };
    }

    return {
      statusCode: 200,
      contentType,
      buffer,
    };
  } catch {
    return { statusCode: 502, error: 'Unable to load remote image.' };
  } finally {
    clearTimeout(timer);
  }
}
