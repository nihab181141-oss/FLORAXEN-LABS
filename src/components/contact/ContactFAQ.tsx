import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    q: 'How fast will you respond to my inquiry?',
    a: 'We aim to respond to all inquiries within 24 business hours. If you need immediate assistance, please use the WhatsApp contact option.'
  },
  {
    q: 'How does the consultation process work?',
    a: 'Once you book a consultation, we will have a 30-minute discovery call to understand your business bottlenecks. We then propose a tailored AI automation strategy.'
  },
  {
    q: 'What time zones do you operate in?',
    a: 'While our core team is based in EST, we work with clients globally and can accommodate meetings across most major time zones.'
  },
  {
    q: 'Do you offer ongoing support after deployment?',
    a: 'Yes! All our custom builds come with an optional maintenance and support package to ensure your systems remain optimized and up-to-date.'
  }
];

export default function ContactFAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="py-24 bg-surface">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">Contact FAQ</h2>
          <p className="text-lg text-body">Common questions about getting in touch with us.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div 
              key={idx}
              className="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm"
            >
              <button
                onClick={() => setOpen(open === idx ? null : idx)}
                className="w-full flex items-center justify-between p-6 text-left rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                aria-expanded={open === idx}
                aria-controls={`contact-faq-answer-${idx}`}
              >
                <span className="font-bold text-heading pr-8">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-body shrink-0 transition-transform duration-300 ${open === idx ? 'rotate-180' : ''}`} />
              </button>
              
              <AnimatePresence>
                {open === idx && (
                  <motion.div
                    id={`contact-faq-answer-${idx}`}
                    role="region"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-6 pt-0 text-body leading-relaxed">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
