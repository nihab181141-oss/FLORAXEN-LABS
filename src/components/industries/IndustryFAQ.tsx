import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    q: 'Can AI work for my specific business?',
    a: 'Yes. Because our solutions are custom-built, we can adapt AI to fit the exact logic, vocabulary, and workflows of your specific industry and business model.'
  },
  {
    q: 'Do I need technical knowledge to manage the AI?',
    a: 'Not at all. We handle the entire technical setup, deployment, and maintenance. You simply enjoy the benefits of an automated business.'
  },
  {
    q: 'Can you automate existing legacy systems?',
    a: 'In most cases, yes. As long as your existing software has standard APIs or webhook capabilities, we can integrate our AI solutions seamlessly.'
  },
  {
    q: 'Can I customize everything?',
    a: 'Absolutely. Every AI agent, workflow, and automation sequence is completely customizable to match your brand voice and operational requirements.'
  }
];

export default function IndustryFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-24 bg-surface-secondary">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
            Common Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div 
                key={idx} 
                className={cn(
                  "bg-surface border rounded-2xl overflow-hidden transition-colors duration-300",
                  isOpen ? "border-primary/50 shadow-sm" : "border-border"
                )}
              >
                <button
                  className="w-full px-6 py-5 flex items-center justify-between text-left rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={`industry-faq-answer-${idx}`}
                >
                  <span className="font-semibold text-heading">{faq.q}</span>
                  <ChevronDown className={cn("w-5 h-5 text-body/70 transition-transform duration-300 shrink-0 ml-4", isOpen && "rotate-180 text-primary")} />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      id={`industry-faq-answer-${idx}`}
                      role="region"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="px-6 pb-5 text-body">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  );
}
