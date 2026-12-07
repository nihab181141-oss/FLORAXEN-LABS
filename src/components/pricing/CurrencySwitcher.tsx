import { useId, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  useCurrency,
  CURRENCY_FLAGS,
  CURRENCY_SYMBOLS,
  type Currency,
} from '@/context/CurrencyContext';
import { cn } from '@/lib/utils';

const OPTIONS: Currency[] = ['BDT', 'USD', 'EUR'];

export function AnimatedPrice({
  value,
  currencyKey,
  className = '',
  as = 'span',
}: {
  value: ReactNode;
  currencyKey: string;
  className?: string;
  as?: 'span' | 'div';
}) {
  const Component = as === 'div' ? motion.div : motion.span;

  return (
    <span className="inline-flex max-w-full overflow-hidden align-baseline">
      <AnimatePresence mode="wait" initial={false}>
        <Component
          key={currencyKey}
          initial={{ opacity: 0, y: 12, filter: 'blur(4px)', scale: 0.96 }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
          exit={{ opacity: 0, y: -12, filter: 'blur(4px)', scale: 0.96 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className={cn('inline-block', className)}
        >
          {value}
        </Component>
      </AnimatePresence>
    </span>
  );
}

export default function CurrencySwitcher({ className }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();
  const uid = useId();

  return (
    <div
      role="radiogroup"
      aria-label="Select pricing currency"
      className={cn(
        'relative inline-flex max-w-full items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-full bg-sky-50/95 border border-sky-200/90 shadow-[0_4px_16px_rgba(2,132,199,0.08)] mx-auto',
        className
      )}
    >
      {OPTIONS.map((opt) => {
        const active = currency === opt;
        return (
          <motion.button
            key={opt}
            type="button"
            role="radio"
            aria-checked={active}
            whileTap={{ scale: 0.96 }}
            onClick={() => setCurrency(opt)}
            className={cn(
              'relative z-10 px-2.5 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-colors duration-200 flex items-center gap-1 sm:gap-1.5 cursor-pointer min-h-[38px] whitespace-nowrap',
              active ? 'text-white' : 'text-heading hover:text-[#0284C7]'
            )}
          >
            {active && (
              <motion.span
                layoutId={`currency-pill-${uid}`}
                className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0284C7] to-[#075985] rounded-full shadow-[0_4px_12px_rgba(2,132,199,0.28)]"
                transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.8 }}
              />
            )}
            <span aria-hidden="true" className="text-sm sm:text-base leading-none">
              {CURRENCY_FLAGS[opt]}
            </span>
            <span>{opt}</span>
            <span
              aria-hidden="true"
              className={cn(
                'text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none transition-colors duration-200',
                active ? 'bg-white/20 text-[#CEFB3D]' : 'bg-sky-100 text-[#075985]'
              )}
            >
              {CURRENCY_SYMBOLS[opt]}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
