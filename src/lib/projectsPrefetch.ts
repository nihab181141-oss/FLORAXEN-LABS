import {
  subscribePublishedProjects,
  type ShowcaseProject,
} from '@/lib/projectsService';
import {
  normalizeShareImageUrl,
  validateAndNormalizeProjectUrl,
} from '@/lib/projectUrl';

export interface ResolvedThumbEntry {
  imageUrl: string;
  needsProxy?: boolean;
  resolvedFromPage?: boolean;
  ts: number;
}

export interface CachedPreviewCompatibility {
  embeddable: 'likely' | 'blocked' | 'unknown';
  reason?: string;
  ts: number;
}

const THUMB_MAP_STORAGE_KEY = 'floraxen_thumb_map_v1';
const PROJECTS_CACHE_STORAGE_KEY = 'floraxen_projects_cache_v1';
const THUMB_MAP_TTL_MS = 24 * 60 * 60 * 1000;
const PROJECTS_CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const PREVIEW_CHECK_TTL_MS = 10 * 60 * 1000;

const KNOWN_SHARE_PAGE_HOSTS = new Set([
  'ibb.co',
  'ibb.co.com',
  'postimg.cc',
  'prnt.sc',
  'imgbb.com',
  'freeimage.host',
  'unsplash.com',
]);

const IMAGE_EXTENSION_REGEX = /\.(png|jpe?g|webp|gif|avif|bmp|ico)(\?.*)?$/i;

const resolvedThumbnailMap = new Map<string, ResolvedThumbEntry>();
const loadedImageUrls = new Set<string>();
const inFlightImagePreloads = new Set<string>();
const inFlightThumbResolves = new Map<string, Promise<ResolvedThumbEntry | null>>();

const previewCompatibilityCache = new Map<string, CachedPreviewCompatibility>();
const inFlightPreviewChecks = new Map<string, Promise<CachedPreviewCompatibility | null>>();

let thumbHydrated = false;
let projectsHydrated = false;
let sharedProjectsSnapshot: ShowcaseProject[] | null = null;
let sharedUnsubscribe: (() => void) | null = null;
let chunkPreloadStarted = false;

const projectSubscribers = new Set<(projects: ShowcaseProject[]) => void>();
const projectErrorSubscribers = new Set<(error: Error) => void>();

function hydrateThumbMapFromStorage() {
  if (thumbHydrated || typeof window === 'undefined') return;
  thumbHydrated = true;
  try {
    const raw = window.localStorage.getItem(THUMB_MAP_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, ResolvedThumbEntry>;
    const now = Date.now();
    for (const [key, entry] of Object.entries(parsed)) {
      if (entry && typeof entry.imageUrl === 'string' && now - (entry.ts || 0) < THUMB_MAP_TTL_MS) {
        resolvedThumbnailMap.set(key, entry);
      }
    }
  } catch {
    // Ignore corrupt localStorage entries
  }
}

function persistThumbMapToStorage() {
  if (typeof window === 'undefined') return;
  try {
    const obj: Record<string, ResolvedThumbEntry> = {};
    const entries = Array.from(resolvedThumbnailMap.entries()).slice(-200);
    for (const [k, v] of entries) {
      obj[k] = v;
    }
    window.localStorage.setItem(THUMB_MAP_STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // Ignore storage quota errors
  }
}

function readCachedProjectsFromStorage(): ShowcaseProject[] | null {
  if (projectsHydrated) return sharedProjectsSnapshot;
  projectsHydrated = true;
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(PROJECTS_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts?: number; items?: ShowcaseProject[] };
    if (!parsed || !Array.isArray(parsed.items)) return null;
    if (Date.now() - (parsed.ts || 0) > PROJECTS_CACHE_TTL_MS) return null;
    const validItems = parsed.items.filter(
      (p): p is ShowcaseProject =>
        Boolean(p) &&
        typeof p.id === 'string' &&
        typeof p.title === 'string' &&
        typeof p.url === 'string' &&
        typeof p.description === 'string' &&
        typeof p.category === 'string'
    );
    sharedProjectsSnapshot = validItems;
    return validItems;
  } catch {
    return null;
  }
}

function writeCachedProjectsToStorage(items: ShowcaseProject[]) {
  if (typeof window === 'undefined') return;
  try {
    const compact = items.slice(0, 100).map((p) => ({
      id: p.id,
      title: p.title,
      url: p.url,
      description: p.description,
      category: p.category,
      thumbnail: p.thumbnail,
      featured: p.featured,
      published: p.published,
      displayOrder: p.displayOrder,
      updatedBy: p.updatedBy,
    }));
    window.localStorage.setItem(
      PROJECTS_CACHE_STORAGE_KEY,
      JSON.stringify({ ts: Date.now(), items: compact })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function shouldResolvePageFirst(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (KNOWN_SHARE_PAGE_HOSTS.has(host)) return true;
    if (
      host === 'i.ibb.co' ||
      host === 'i.postimg.cc' ||
      host === 'drive.google.com' ||
      host === 'lh3.googleusercontent.com' ||
      host === 'firebasestorage.googleapis.com' ||
      host === 'raw.githubusercontent.com' ||
      host === 'images.unsplash.com'
    ) {
      return false;
    }
    if (host === 'imgur.com' && !IMAGE_EXTENSION_REGEX.test(parsed.pathname)) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function getCachedResolvedThumb(normalizedUrl: string): ResolvedThumbEntry | undefined {
  hydrateThumbMapFromStorage();
  return resolvedThumbnailMap.get(normalizedUrl);
}

export function setCachedResolvedThumb(normalizedUrl: string, entry: Omit<ResolvedThumbEntry, 'ts'>) {
  hydrateThumbMapFromStorage();
  resolvedThumbnailMap.set(normalizedUrl, { ...entry, ts: Date.now() });
  persistThumbMapToStorage();
}

export function isImageMarkedLoaded(url: string): boolean {
  return Boolean(url && loadedImageUrls.has(url));
}

export function markImageLoaded(url: string) {
  if (url) {
    loadedImageUrls.add(url);
  }
}

export function buildImageProxyUrl(rawUrl: string): string {
  return `/api/image-proxy?url=${encodeURIComponent(rawUrl)}`;
}

export function preloadImageUrl(url: string, priority = false): void {
  if (typeof window === 'undefined' || !url) return;
  if (loadedImageUrls.has(url) || inFlightImagePreloads.has(url)) return;

  inFlightImagePreloads.add(url);
  const img = new Image();
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  if (priority && 'fetchPriority' in img) {
    (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high';
  }
  img.onload = () => {
    loadedImageUrls.add(url);
    inFlightImagePreloads.delete(url);
    if (typeof img.decode === 'function') {
      void img.decode().catch(() => undefined);
    }
  };
  img.onerror = () => {
    inFlightImagePreloads.delete(url);
  };
  img.src = url;
}

export async function resolveThumbnailRemote(normalizedUrl: string): Promise<ResolvedThumbEntry | null> {
  if (!normalizedUrl) return null;
  const cached = getCachedResolvedThumb(normalizedUrl);
  if (cached) return cached;

  const existingPromise = inFlightThumbResolves.get(normalizedUrl);
  if (existingPromise) return existingPromise;

  const promise = (async (): Promise<ResolvedThumbEntry | null> => {
    try {
      const res = await fetch(`/api/resolve-thumbnail?url=${encodeURIComponent(normalizedUrl)}`);
      if (!res.ok) return null;
      const data = (await res.json()) as {
        ok?: boolean;
        imageUrl?: string;
        resolvedFromPage?: boolean;
        needsProxy?: boolean;
      };
      if (data.ok && data.imageUrl) {
        const entry: ResolvedThumbEntry = {
          imageUrl: data.imageUrl,
          needsProxy: data.needsProxy,
          resolvedFromPage: data.resolvedFromPage,
          ts: Date.now(),
        };
        setCachedResolvedThumb(normalizedUrl, entry);
        return entry;
      }
      return null;
    } catch {
      return null;
    } finally {
      inFlightThumbResolves.delete(normalizedUrl);
    }
  })();

  inFlightThumbResolves.set(normalizedUrl, promise);
  return promise;
}

export function preloadProjectThumbnails(projects: ShowcaseProject[], maxCount = 12): void {
  if (typeof window === 'undefined') return;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return;

  const slice = projects.slice(0, maxCount);
  slice.forEach((project, idx) => {
    if (!project.thumbnail?.trim()) return;
    const normalized = normalizeShareImageUrl(project.thumbnail);
    if (!normalized) return;

    const priority = idx < 6;
    const cached = getCachedResolvedThumb(normalized);
    if (cached) {
      const targetSrc = cached.needsProxy ? buildImageProxyUrl(cached.imageUrl) : cached.imageUrl;
      preloadImageUrl(targetSrc, priority);
      return;
    }

    if (shouldResolvePageFirst(normalized)) {
      void resolveThumbnailRemote(normalized).then((resolved) => {
        if (!resolved) return;
        const targetSrc = resolved.needsProxy
          ? buildImageProxyUrl(resolved.imageUrl)
          : resolved.imageUrl;
        preloadImageUrl(targetSrc, priority);
      });
      return;
    }

    preloadImageUrl(normalized, priority);
  });
}

function ensureSharedSubscription() {
  if (sharedUnsubscribe) return;

  readCachedProjectsFromStorage();

  sharedUnsubscribe = subscribePublishedProjects(
    (items) => {
      sharedProjectsSnapshot = items;
      writeCachedProjectsToStorage(items);
      preloadProjectThumbnails(items, 12);
      for (const cb of projectSubscribers) {
        cb(items);
      }
    },
    (error) => {
      for (const errCb of projectErrorSubscribers) {
        errCb(error);
      }
    }
  );
}

export function getInitialCachedProjects(): ShowcaseProject[] | null {
  return readCachedProjectsFromStorage();
}

export function subscribePublishedProjectsCached(
  onProjects: (projects: ShowcaseProject[]) => void,
  onError?: (error: Error) => void
): () => void {
  const initial = readCachedProjectsFromStorage();
  if (initial) {
    onProjects(initial);
    preloadProjectThumbnails(initial, 12);
  }

  projectSubscribers.add(onProjects);
  if (onError) projectErrorSubscribers.add(onError);
  ensureSharedSubscription();

  return () => {
    projectSubscribers.delete(onProjects);
    if (onError) projectErrorSubscribers.delete(onError);
  };
}

export function warmupPublishedProjectsShowcase(): void {
  if (typeof window === 'undefined') return;

  if (!chunkPreloadStarted) {
    chunkPreloadStarted = true;
    void import('../pages/Projects').catch(() => undefined);
  }

  const cached = readCachedProjectsFromStorage();
  if (cached && cached.length > 0) {
    preloadProjectThumbnails(cached, 12);
  }

  ensureSharedSubscription();
}

export function getCachedPreviewCompatibility(rawUrl: string): CachedPreviewCompatibility | null {
  const check = validateAndNormalizeProjectUrl(rawUrl);
  if (!check.valid) return null;
  const hit = previewCompatibilityCache.get(check.normalizedUrl);
  if (!hit) return null;
  if (Date.now() - hit.ts > PREVIEW_CHECK_TTL_MS) {
    previewCompatibilityCache.delete(check.normalizedUrl);
    return null;
  }
  return hit;
}

export async function prefetchPreviewCompatibility(
  rawUrl: string
): Promise<CachedPreviewCompatibility | null> {
  const check = validateAndNormalizeProjectUrl(rawUrl);
  if (!check.valid) return null;

  const existing = getCachedPreviewCompatibility(check.normalizedUrl);
  if (existing) return existing;

  const inflight = inFlightPreviewChecks.get(check.normalizedUrl);
  if (inflight) return inflight;

  const promise = (async (): Promise<CachedPreviewCompatibility | null> => {
    try {
      const res = await fetch(
        `/api/preview-check?url=${encodeURIComponent(check.normalizedUrl)}`
      );
      if (!res.ok) return null;
      const data = (await res.json()) as {
        embeddable?: 'likely' | 'blocked' | 'unknown';
        reason?: string;
      };
      const entry: CachedPreviewCompatibility = {
        embeddable: data.embeddable || 'unknown',
        reason: data.reason,
        ts: Date.now(),
      };
      previewCompatibilityCache.set(check.normalizedUrl, entry);
      return entry;
    } catch {
      return null;
    } finally {
      inFlightPreviewChecks.delete(check.normalizedUrl);
    }
  })();

  inFlightPreviewChecks.set(check.normalizedUrl, promise);
  return promise;
}
