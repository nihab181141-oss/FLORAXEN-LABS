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

export function validateThumbnailUrl(raw: string): { valid: boolean; normalizedUrl: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, normalizedUrl: '' };
  }
  if (/[\s\u0000-\u001F\u007F<>"]/.test(trimmed) || trimmed.length > 1000) {
    return { valid: false, normalizedUrl: '', error: 'Thumbnail URL is invalid or exceeds 1,000 characters.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return {
        valid: false,
        normalizedUrl: '',
        error: 'Thumbnail image URL must use https://.',
      };
    }
    return { valid: true, normalizedUrl: parsed.toString() };
  } catch {
    return { valid: false, normalizedUrl: '', error: 'Please enter a valid https:// thumbnail URL.' };
  }
}
