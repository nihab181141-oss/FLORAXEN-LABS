import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ServiceFaqItem {
  q: string;
  a: string;
}

export default function ServiceSectionFaq({
  titlePrefix,
  titleHighlight,
  items,
  surface = 'bg-[#FFFFFF]',
}: {
  titlePrefix: string;
  titleHighlight: string;
  items: ServiceFaqItem[];
  surface?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className={cn('py-14 sm:py-20', surface)}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] [text-wrap:balance]">
            {titlePrefix}{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">{titleHighlight}</span>
          </h2>
        </div>

        <div className="space-y-4">
          {items.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.q}
                className={cn(
                  'rounded-3xl border overflow-hidden transition-colors duration-200',
                  isOpen
                    ? 'bg-[#E0F2FE] border-sky-400'
                    : 'bg-white border-slate-200/90 hover:border-sky-400'
                )}
              >
                <button
                  type="button"
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] cursor-pointer min-h-[54px]"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={`svc-faq-${idx}`}
                >
                  <span className="text-base sm:text-lg font-extrabold text-heading leading-snug">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={cn(
                      'w-5 h-5 text-heading transition-transform duration-200 shrink-0 ml-4',
                      isOpen && 'rotate-180 text-[#0284C7]'
                    )}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`svc-faq-${idx}`}
                      role="region"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-5 sm:px-6 pb-5 text-sm sm:text-base text-body leading-relaxed">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
