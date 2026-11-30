import { createContext, useContext, useState, type ReactNode } from 'react';

export type Currency = 'BDT' | 'USD' | 'EUR';

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  BDT: '৳',
  USD: '$',
  EUR: '€',
};

export const CURRENCY_FLAGS: Record<Currency, string> = {
  BDT: '🇧🇩',
  USD: '🇺🇸',
  EUR: '🇪🇺',
};

/**
 * Fixed local conversion rates, expressed as "1 BDT = X of this currency".
 * These are ONLY used to keep the ROI Calculator's free-form numeric inputs
 * (employee count, hourly rate, etc.) mathematically consistent when the
 * visitor switches currency — they are NOT used anywhere near the master
 * service price list, which always uses the exact figures supplied for
 * each market and is never auto-converted.
 */
export const BDT_CONVERSION_RATE: Record<Currency, number> = {
  BDT: 1,
  USD: 1 / 122,
  EUR: 1 / 132,
};

interface CurrencyContextValue {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  symbol: string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>('BDT');
  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, symbol: CURRENCY_SYMBOLS[currency] }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within a CurrencyProvider');
  return ctx;
}
