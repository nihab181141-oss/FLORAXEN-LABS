import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    q: 'What types of websites and apps does Floraxen Labs build?',
    a: 'We build every kind of digital platform — business & corporate websites, high-converting landing pages, e-commerce stores, hotel and clinic booking systems, custom CRMs, SaaS web applications, and mobile apps (iOS & Android) engineered for speed, SEO, and conversion.',
  },
  {
    q: 'What processes can your AI automation team automate for my business?',
    a: 'Almost anything repeatable across sales, WhatsApp & social DMs, customer support, CRM updates, calendar booking, invoicing, reporting, or custom APIs — we connect your website or app directly to 24/7 AI workflows.',
  },
  {
    q: 'How long does setup take?',
    a: 'Most AI agents, omnichannel automation workflows, and custom integrations launch within 7 to 14 days — engineered cleanly around your existing tools with zero disruption to ongoing operations.',
  },
  {
    q: 'Do you provide support after launch?',
    a: 'Yes. Every ongoing plan includes active 24/7 workflow monitoring, model updates, prompt tuning based on real conversations, and priority technical support so your systems keep improving.',
  },
  {
    q: 'Can you integrate WhatsApp, Instagram, and Facebook together?',
    a: 'Yes. We unify WhatsApp, Instagram DMs, Facebook Messenger, Email, and your CRM into one reliable omnichannel system so no inquiry ever slips through the cracks.',
  },
  {
    q: 'Can you build custom AI agents around our exact workflow?',
    a: 'Yes. Beyond standard chat, we engineer bespoke AI agents, AI business employees, and custom software tailored specifically to your sales pipeline, approval rules, and internal processes.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-14 sm:py-20 bg-[#FFFFFF]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 sm:mb-12">
          <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95]">
            Frequently Asked{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">questions</span>
          </h2>
        </div>

        <div className="space-y-3.5">
          {faqs.map((faq, idx) => {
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
                  aria-controls={`faq-answer-${idx}`}
                >
                  <span className="text-base sm:text-lg font-extrabold text-heading leading-snug">{faq.q}</span>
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
                      id={`faq-answer-${idx}`}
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
