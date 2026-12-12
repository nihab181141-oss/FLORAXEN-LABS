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
const MAX_CHECKS_PER_WINDOW = 45;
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
