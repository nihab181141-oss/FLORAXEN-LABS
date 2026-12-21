import type {
  CommissionOverrideType,
  ExchangeRates,
  PortalCurrency,
  PortalProjectRecord,
} from '@/types/portal';

export const DEFAULT_EXCHANGE_RATES: ExchangeRates = {
  USD_TO_BDT: 120,
  EUR_TO_BDT: 130,
  EUR_TO_USD: 1.08,
};

export function currencySymbol(currency: PortalCurrency): string {
  if (currency === 'BDT') return '৳';
  if (currency === 'EUR') return '€';
  return '$';
}

export function formatMoney(amount: number, currency: PortalCurrency = 'USD'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe);
  return `${currencySymbol(currency)}${formatted}`;
}

export function convertCurrency(
  amount: number,
  from: PortalCurrency,
  to: PortalCurrency,
  rates: ExchangeRates = DEFAULT_EXCHANGE_RATES
): number {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (from === to) return safe;
  const usdToBdt = rates.USD_TO_BDT > 0 ? rates.USD_TO_BDT : 120;
  const eurToBdt = rates.EUR_TO_BDT > 0 ? rates.EUR_TO_BDT : 130;

  let bdtValue = safe;
  if (from === 'USD') bdtValue = safe * usdToBdt;
  if (from === 'EUR') bdtValue = safe * eurToBdt;

  if (to === 'BDT') return bdtValue;
  if (to === 'USD') return bdtValue / usdToBdt;
  return bdtValue / eurToBdt;
}

export function calculateCommission(
  dealAmount: number,
  commissionRate: number,
  overrideType: CommissionOverrideType = 'default',
  fixedAmount = 0
): number {
  const safeDeal = Math.max(0, Number.isFinite(dealAmount) ? dealAmount : 0);
  if (overrideType === 'fixed') {
    return Math.round(Math.max(0, Number.isFinite(fixedAmount) ? fixedAmount : 0) * 100) / 100;
  }
  const safeRate = Math.min(100, Math.max(0, Number.isFinite(commissionRate) ? commissionRate : 0));
  return Math.round(((safeDeal * safeRate) / 100) * 100) / 100;
}

export function isApprovedRevenueProject(project: PortalProjectRecord): boolean {
  return project.status === 'Approved' || project.status === 'Completed';
}

export function getTimestampMs(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'object' && value !== null) {
    const maybeTs = value as { toDate?: () => Date; seconds?: number };
    if (typeof maybeTs.toDate === 'function') {
      return maybeTs.toDate().getTime();
    }
    if (typeof maybeTs.seconds === 'number') {
      return maybeTs.seconds * 1000;
    }
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value).getTime();
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function formatShortDate(value: unknown): string {
  const ms = getTimestampMs(value);
  if (!ms) return '—';
  return new Date(ms).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(value: unknown): string {
  const ms = getTimestampMs(value);
  if (!ms) return '—';
  return new Date(ms).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateEmployeeCode(existingCodes: string[]): string {
  let maxNum = 0;
  for (const code of existingCodes) {
    const match = code.match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (Number.isFinite(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }
  return `FLX-${String(maxNum + 1).padStart(3, '0')}`;
}

export function generateTempPassword(length = 14): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%&*';
  const all = upper + lower + digits + symbols;
  const random = new Uint32Array(length);
  crypto.getRandomValues(random);
  const chars = [
    upper[random[0] % upper.length],
    lower[random[1] % lower.length],
    digits[random[2] % digits.length],
    symbols[random[3] % symbols.length],
  ];
  for (let i = 4; i < length; i += 1) {
    chars.push(all[random[i] % all.length]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = random[i] % (i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  return chars.join('');
}

export function makeSafeId(prefix = 'id'): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'id';
  const bytes = new Uint8Array(9);
  crypto.getRandomValues(bytes);
  const token = Array.from(bytes, (b) => b.toString(36).padStart(2, '0'))
    .join('')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 14);
  return `${cleanPrefix}_${Date.now().toString(36)}_${token}`;
}

export function calcDaysBetween(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00`).getTime();
  const end = new Date(`${endDate}T00:00:00`).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return 1;
  return Math.max(1, Math.round((end - start) / 86400000) + 1);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
