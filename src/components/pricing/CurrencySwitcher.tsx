import { motion } from 'motion/react';
import { useCurrency, CURRENCY_FLAGS, type Currency } from '@/context/CurrencyContext';
import { cn } from '@/lib/utils';

const OPTIONS: Currency[] = ['BDT', 'USD', 'EUR'];

export default function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency();

  return (
    <div
      role="radiogroup"
      aria-label="Select pricing currency"
      className="relative inline-flex items-center gap-1 p-1 rounded-full bg-surface-secondary border border-border mx-auto"
    >
      {OPTIONS.map((opt) => {
        const active = currency === opt;
        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setCurrency(opt)}
            className={cn(
              'relative z-10 px-4 sm:px-5 py-2 rounded-full text-sm font-semibold transition-colors duration-200 flex items-center gap-1.5',
              active ? 'text-white' : 'text-body hover:text-heading'
            )}
          >
            {active && (
              <motion.span
                layoutId="currency-pill"
                className="absolute inset-0 -z-10 bg-primary rounded-full"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span aria-hidden="true">{CURRENCY_FLAGS[opt]}</span>
            {opt}
          </button>
        );
      })}
    </div>
  );
}
