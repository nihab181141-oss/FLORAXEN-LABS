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

const CURRENCY_STORAGE_KEY = 'floraxen_selected_currency';
const VALID_CURRENCIES: ReadonlySet<string> = new Set(['BDT', 'USD', 'EUR']);

function getInitialCurrency(): Currency {
  if (typeof window === 'undefined') return 'BDT';
  try {
    const stored = window.sessionStorage.getItem(CURRENCY_STORAGE_KEY);
    if (stored && VALID_CURRENCIES.has(stored)) {
      return stored as Currency;
    }
  } catch {
    // sessionStorage unavailable in restricted contexts
  }
  return 'BDT';
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>(getInitialCurrency);

  const setCurrency = (next: Currency) => {
    setCurrencyState(next);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(CURRENCY_STORAGE_KEY, next);
      } catch {
        // Ignore storage write restrictions
      }
    }
  };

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
