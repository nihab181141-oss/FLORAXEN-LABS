import type {
  AffiliateCurrency,
  AffiliateReferralRecord,
  AffiliateSettingsRecord,
} from '@/types/affiliate';

export function affiliateCurrencySymbol(currency: AffiliateCurrency): string {
  switch (currency) {
    case 'USD':
      return '$';
    case 'BDT':
      return '৳';
    case 'EUR':
      return '€';
    case 'GBP':
      return '£';
  }
}

export function formatAffiliateMoney(
  amount: number,
  currency: AffiliateCurrency = 'USD',
  opts?: { compact?: boolean }
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const maxDigits = currency === 'BDT' ? 0 : 2;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : Math.min(2, maxDigits),
    maximumFractionDigits: opts?.compact ? 0 : maxDigits,
  }).format(safe);
  return currency === 'BDT' ? `BDT ${formatted}` : `${affiliateCurrencySymbol(currency)}${formatted}`;
}

export function convertAffiliateCurrency(
  amount: number,
  from: AffiliateCurrency,
  to: AffiliateCurrency,
  rates: Record<AffiliateCurrency, number>
): number {
  if (from === to) return amount;
  const fromRate = rates[from] && rates[from] > 0 ? rates[from] : 1;
  const toRate = rates[to] && rates[to] > 0 ? rates[to] : 1;
  const usdAmount = amount / fromRate;
  return usdAmount * toRate;
}

export function generateAffiliateCode(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const num = 10000 + ((bytes[0] * 256 + bytes[1]) % 89999);
  return `FLX${num}`;
}

export function generateReferralCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return `REF-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')}`;
}

export function generateTransactionCode(prefix = 'TXN'): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return `${prefix}-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')}`;
}

export function normalizeCompareString(raw?: string): string {
  return (raw || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '')
    .replace(/[^a-z0-9]/g, '');
}

export function normalizePhoneDigits(raw?: string): string {
  return (raw || '').replace(/\D/g, '').slice(-10);
}

export interface DuplicateMatch {
  referral: AffiliateReferralRecord;
  reasons: string[];
}

/**
 * Checks a candidate referral against existing referrals to flag potential duplicates
 * by business name, client email, phone number, or website domain.
 */
export function findPotentialDuplicateReferrals(
  candidate: {
    id?: string;
    clientName: string;
    clientEmail?: string;
    clientPhone?: string;
    website?: string;
  },
  existing: AffiliateReferralRecord[]
): DuplicateMatch[] {
  const nameKey = normalizeCompareString(candidate.clientName);
  const emailKey = (candidate.clientEmail || '').trim().toLowerCase();
  const phoneKey = normalizePhoneDigits(candidate.clientPhone);
  const webKey = normalizeCompareString(candidate.website);

  const matches: DuplicateMatch[] = [];
  for (const item of existing) {
    if (candidate.id && item.id === candidate.id) continue;
    const reasons: string[] = [];

    const itemName = normalizeCompareString(item.clientName);
    if (nameKey.length >= 4 && itemName && (itemName === nameKey || (itemName.length >= 6 && nameKey.includes(itemName)) || (nameKey.length >= 6 && itemName.includes(nameKey)))) {
      reasons.push('Similar business/client name');
    }

    if (emailKey && item.clientEmail && item.clientEmail.trim().toLowerCase() === emailKey) {
      reasons.push('Matching client email');
    }

    if (phoneKey.length >= 7 && item.clientPhone && normalizePhoneDigits(item.clientPhone) === phoneKey) {
      reasons.push('Matching phone number');
    }

    const itemWeb = normalizeCompareString(item.website);
    if (webKey.length >= 4 && itemWeb && itemWeb === webKey) {
      reasons.push('Matching website domain');
    }

    if (reasons.length > 0) {
      matches.push({ referral: item, reasons });
    }
  }
  return matches;
}

export function sumEarningsInCurrency(
  items: Array<{ amount: number; currency: AffiliateCurrency }>,
  target: AffiliateCurrency,
  rates: AffiliateSettingsRecord['exchangeRates']
): number {
  return items.reduce(
    (sum, item) => sum + convertAffiliateCurrency(item.amount, item.currency, target, rates),
    0
  );
}

export function exportAffiliateCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
