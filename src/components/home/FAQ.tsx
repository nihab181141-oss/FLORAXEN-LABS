import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    q: 'What is AI Automation, and how does it help my business?',
    a: 'AI Automation uses dependable software workflows and trained assistants to handle repetitive tasks — replying to inquiries in seconds, qualifying leads, updating your CRM, and booking calls so your team stays focused on high-value client work.',
  },
  {
    q: 'How long does setup take?',
    a: 'Most custom websites, AI chatbots, and omnichannel automation workflows launch within 7 to 14 days — engineered cleanly around your tools with zero disruption to ongoing operations.',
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
    q: 'Can you upgrade or automate our existing website?',
    a: 'Yes — without rebuilding from scratch. We plug AI chat, instant lead capture, calendar scheduling, and CRM webhooks directly into your current website or CMS.',
  },
  {
    q: 'Can you build custom AI agents around our exact workflow?',
    a: 'Yes. Beyond standard chat, we design tailor-made AI agents and custom business software built specifically around your sales pipeline, booking rules, and internal processes.',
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
