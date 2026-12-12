export const PROJECT_CATEGORIES = [
  'AI Automation',
  'AI Agents & Chatbots',
  'Web Development',
  'SaaS & Platforms',
  'E-Commerce',
  'CRM & Workflows',
  'Branding & Identity',
  'Social & Growth',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number] | string;

export interface ProjectUrlValidation {
  valid: boolean;
  normalizedUrl: string;
  hostname: string;
  error?: string;
}

const PRIVATE_OR_LOCAL_HOST_PATTERNS = [
  /^localhost$/i,
  /\.local$/i,
  /\.internal$/i,
  /^0\.0\.0\.0$/,
  /^127\./,
  /^10\./,
  /^169\.254\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^\[?::1\]?$/,
  /^\[?fe80:/i,
  /^\[?f[cd][0-9a-f]{2}:/i,
];

/**
 * Validates and normalizes external project website URLs.
 * Allows strictly public http/https domains, rejecting dangerous schemes and local/private targets.
 */
export function validateAndNormalizeProjectUrl(raw: string): ProjectUrlValidation {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedUrl: '',
      hostname: '',
      error: 'Please enter the project website URL.',
    };
  }

  if (/[\s\u0000-\u001F\u007F<>"]/.test(trimmed)) {
    return {
      valid: false,
      normalizedUrl: '',
      hostname: '',
      error: 'URL contains invalid spaces or unsafe characters.',
    };
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:') ||
    lower.startsWith('blob:') ||
    lower.startsWith('about:')
  ) {
    return {
      valid: false,
      normalizedUrl: '',
      hostname: '',
      error: 'Unsafe URL scheme detected. Only public http:// or https:// websites are allowed.',
    };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  if (candidate.length > 1000) {
    return {
      valid: false,
      normalizedUrl: '',
      hostname: '',
      error: 'Website URL must be 1,000 characters or fewer.',
    };
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return {
        valid: false,
        normalizedUrl: '',
        hostname: '',
        error: 'Only http:// and https:// URLs are supported.',
      };
    }

    if (parsed.username || parsed.password) {
      return {
        valid: false,
        normalizedUrl: '',
        hostname: '',
        error: 'Embedded credentials in URLs are not permitted.',
      };
    }

    const hostname = parsed.hostname.toLowerCase();
    if (!hostname || !hostname.includes('.') || hostname.startsWith('.') || hostname.endsWith('.')) {
      return {
        valid: false,
        normalizedUrl: '',
        hostname: '',
        error: 'Please enter a valid public domain name (for example: https://example.com).',
      };
    }

    if (PRIVATE_OR_LOCAL_HOST_PATTERNS.some((pattern) => pattern.test(hostname))) {
      return {
        valid: false,
        normalizedUrl: '',
        hostname: '',
        error: 'Localhost or private network URLs cannot be published as public projects.',
      };
    }

    return {
      valid: true,
      normalizedUrl: parsed.toString(),
      hostname,
    };
  } catch {
    return {
      valid: false,
      normalizedUrl: '',
      hostname: '',
      error: 'Please enter a valid website URL (for example: https://example.com).',
    };
  }
}

/**
 * Normalizes common image hosting / cloud share URLs (Google Drive, Dropbox, GitHub)
 * and missing protocols into direct HTTPS image URLs whenever possible.
 */
export function normalizeShareImageUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  let candidate = trimmed;
  if (/^http:\/\//i.test(candidate)) {
    candidate = `https://${candidate.slice('http://'.length)}`;
  } else if (!/^https?:\/\//i.test(candidate) && !/^[a-z]+:/i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    const host = parsed.hostname.toLowerCase();

    // Google Drive share links -> direct high-res thumbnail endpoint
    if (host === 'drive.google.com' || host === 'docs.google.com') {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const idParam = parsed.searchParams.get('id');
      const fileId = fileMatch?.[1] || idParam;
      if (fileId) {
        return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1600`;
      }
    }

    // Dropbox share links -> direct raw image stream
    if (host === 'www.dropbox.com' || host === 'dropbox.com') {
      parsed.searchParams.delete('dl');
      parsed.searchParams.set('raw', '1');
      return parsed.toString();
    }

    // GitHub blob view -> raw.githubusercontent.com
    if (host === 'github.com') {
      const blobMatch = parsed.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
      if (blobMatch) {
        return `https://raw.githubusercontent.com/${blobMatch[1]}/${blobMatch[2]}/${blobMatch[3]}`;
      }
    }

    return parsed.toString();
  } catch {
    return candidate;
  }
}

export function validateThumbnailUrl(raw: string): { valid: boolean; normalizedUrl: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, normalizedUrl: '' };
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:') ||
    lower.startsWith('blob:') ||
    lower.startsWith('about:')
  ) {
    return {
      valid: false,
      normalizedUrl: '',
      error: 'Unsafe thumbnail URL scheme detected. Please use an https:// image link.',
    };
  }

  const normalized = normalizeShareImageUrl(trimmed);
  if (/[\s\u0000-\u001F\u007F<>"]/.test(normalized) || normalized.length > 1000) {
    return { valid: false, normalizedUrl: '', error: 'Thumbnail URL is invalid or exceeds 1,000 characters.' };
  }

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'https:') {
      return {
        valid: false,
        normalizedUrl: '',
        error: 'Thumbnail image URL must use https://.',
      };
    }

    if (parsed.username || parsed.password) {
      return {
        valid: false,
        normalizedUrl: '',
        error: 'Embedded credentials in thumbnail URLs are not permitted.',
      };
    }

    const hostname = parsed.hostname.toLowerCase();
    if (
      !hostname ||
      !hostname.includes('.') ||
      PRIVATE_OR_LOCAL_HOST_PATTERNS.some((pattern) => pattern.test(hostname))
    ) {
      return {
        valid: false,
        normalizedUrl: '',
        error: 'Localhost or private network thumbnail URLs are not allowed.',
      };
    }

    return { valid: true, normalizedUrl: parsed.toString() };
  } catch {
    return { valid: false, normalizedUrl: '', error: 'Please enter a valid https:// thumbnail URL.' };
  }
}
