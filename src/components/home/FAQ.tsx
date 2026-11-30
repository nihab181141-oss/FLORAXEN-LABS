import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    q: 'What is AI Automation?',
    a: 'AI Automation uses artificial intelligence and software to perform tasks that typically require human intervention, such as answering customer queries, organizing data, and scheduling appointments.'
  },
  {
    q: 'How long does setup take?',
    a: 'Most standard automations and AI chatbots can be deployed within 7 to 14 days, depending on the complexity of your business logic and required integrations.'
  },
  {
    q: 'Do you provide support after launch?',
    a: 'Yes, all our monthly plans include ongoing support, system monitoring, and periodic optimization to ensure your AI agents perform flawlessly.'
  },
  {
    q: 'Can you integrate WhatsApp?',
    a: 'Absolutely. We specialize in WhatsApp automation, connecting it directly to your CRM, calendar, and AI agents for seamless customer communication.'
  },
  {
    q: 'Can you automate existing websites?',
    a: 'Yes, our solutions can be integrated into almost any existing website, CMS, or software stack using standard APIs and webhooks.'
  },
  {
    q: 'Can you build custom AI agents?',
    a: 'Yes. Beyond standard chatbots, we build custom autonomous agents capable of complex reasoning, multi-step tasks, and deep workflow integration.'
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-24">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
            Frequently Asked Questions
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div 
                key={idx} 
                className={cn(
                  "glass rounded-2xl overflow-hidden transition-colors duration-300",
                  isOpen ? "border-primary/50 shadow-sm" : " "
                )}
              >
                <button
                  className="w-full px-6 py-5 flex items-center justify-between text-left rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${idx}`}
                >
                  <span className="font-semibold text-heading">{faq.q}</span>
                  <ChevronDown className={cn("w-5 h-5 text-body/70 transition-transform duration-300 shrink-0 ml-4", isOpen && "rotate-180 text-primary")} />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      id={`faq-answer-${idx}`}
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
        </motion.div>
      </div>
    </section>
  );
}
