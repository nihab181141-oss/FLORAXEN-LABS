import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    q: 'How fast will you respond to my inquiry?',
    a: 'We respond to all email and booking inquiries within 24 business hours — often within a couple of hours during active studio hours.',
  },
  {
    q: 'How does the consultation process work?',
    a: 'Once you book a consultation, we hold a focused 30-minute discovery call to understand your business bottlenecks and propose a tailored automation roadmap.',
  },
  {
    q: 'What time zones do you operate in?',
    a: 'Our core studio operates in GMT+6 and collaborates asynchronously and live with clients across North America, Europe, the Middle East, and Asia-Pacific.',
  },
  {
    q: 'Do you offer ongoing support after deployment?',
    a: 'Yes! All our custom builds come with monthly maintenance plans covering 24/7 monitoring, prompt tuning, and connector updates.',
  },
];

export default function ContactFAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="py-12 sm:py-16 bg-[#FFFFFF]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9] mb-2">
            Contact{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">questions</span>
          </h2>
          <p className="text-sm sm:text-base text-body">Common questions about getting in touch with our team.</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = open === idx;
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
                  onClick={() => setOpen(isOpen ? null : idx)}
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] cursor-pointer min-h-[54px]"
                  aria-expanded={isOpen}
                  aria-controls={`contact-faq-answer-${idx}`}
                >
                  <span className="text-base sm:text-lg font-extrabold text-heading leading-snug pr-4">{faq.q}</span>
                  <ChevronDown
                    className={cn(
                      'w-5 h-5 text-heading shrink-0 transition-transform duration-200',
                      isOpen && 'rotate-180 text-[#0284C7]'
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`contact-faq-answer-${idx}`}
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
