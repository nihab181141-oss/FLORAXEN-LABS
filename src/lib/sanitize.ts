const SAFE_URL_PROTOCOLS = ['https:', 'http:', 'mailto:', 'tel:'] as const;

export function sanitizeUrl(raw: unknown, fallback = '/'): string {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  if (trimmed.startsWith('#')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if ((SAFE_URL_PROTOCOLS as readonly string[]).includes(parsed.protocol)) {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export function normalizeSlug(raw: string): string {
  let cleaned = raw.trim().toLowerCase();
  if (!cleaned) return '/custom-page';

  if (!cleaned.startsWith('/')) {
    cleaned = '/' + cleaned;
  }

  cleaned = cleaned
    .replace(/\/+/g, '/')
    .replace(/[^a-z0-9\-/]/g, '-')
    .replace(/-+/g, '-');

  if (cleaned.length > 1 && cleaned.endsWith('/')) {
    cleaned = cleaned.slice(0, -1);
  }

  return cleaned || '/';
}

export function slugToPageId(slug: string): string {
  const normalized = normalizeSlug(slug);
  if (normalized === '/') return 'home';
  return normalized
    .replace(/^\//, '')
    .replace(/\//g, '__')
    .replace(/[^a-z0-9_-]/g, '-')
    .slice(0, 120);
}

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
  'image/avif',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export function validateImageFile(file: File): string | null {
  if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return 'Unsupported file type. Please upload PNG, JPG, WebP, GIF, or AVIF images only (SVG is disabled for security).';
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image file must be under 5 MB.';
  }
  return null;
}

export function sanitizeText(raw: unknown, maxLen = 4000): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, maxLen);
}

const STRICT_EMAIL_REGEX = /^[^\s@<>()[\]\\,;:'"]+@[^\s@<>()[\]\\,;:'"]+\.[^\s@<>()[\]\\,;:'"]{2,}$/;

export function sanitizeEmailAddress(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.replace(/[\r\n\u0000-\u001F\u007F\s]+/g, '').trim().slice(0, 200);
  return STRICT_EMAIL_REGEX.test(cleaned) ? cleaned : '';
}

export function buildSafeMailtoHref(rawEmail: unknown, subject?: string): string {
  const safeEmail = sanitizeEmailAddress(rawEmail);
  if (!safeEmail) return '#';
  return subject ? `mailto:${safeEmail}?subject=${encodeURIComponent(subject)}` : `mailto:${safeEmail}`;
}
