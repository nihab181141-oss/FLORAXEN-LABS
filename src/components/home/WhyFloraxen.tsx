import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';

const comparisons = [
  { traditional: 'Manual Replies (Hours)', ai: 'Instant AI Replies (Seconds)' },
  { traditional: 'Paper Records & Excel', ai: 'Smart Automated CRM' },
  { traditional: 'Missed After-Hours Leads', ai: '24/7 Lead Capture' },
  { traditional: 'Slow, Error-Prone Workflows', ai: 'Flawless Automated Operations' },
  { traditional: 'High Support Staff Costs', ai: 'Fraction of the Cost' },
];

export default function WhyFloraxen() {
  return (
    <section className="py-14 sm:py-16 bg-slate-50/70 border-y border-slate-200/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <p className="font-ethno text-[11px] uppercase tracking-[0.2em] text-primary mb-2">
            The Difference
          </p>
          <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading mb-2">
            Why Choose Floraxen Labs
          </h2>
          <p className="text-sm sm:text-base text-body">
            Traditional manual operations vs. an automated, always-on business system.
          </p>
        </div>

        <div className="bento-tile bg-white overflow-hidden">
          <div className="grid grid-cols-2 border-b border-slate-200/80">
            <div className="p-4 sm:p-5 bg-slate-100/70 text-center">
              <h3 className="font-motor text-lg sm:text-xl font-bold text-slate-500">Traditional Business</h3>
            </div>
            <div className="p-4 sm:p-5 bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] text-center">
              <h3 className="font-motor text-lg sm:text-xl font-bold text-white">AI-Powered Business</h3>
            </div>
          </div>

          <div className="divide-y divide-slate-200/70">
            {comparisons.map((item, idx) => (
              <div key={idx} className="grid grid-cols-2">
                <motion.div
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-3 bg-slate-50/50 text-center sm:text-left"
                >
                  <div className="w-6 h-6 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                  <span className="text-sm text-body font-medium">{item.traditional}</span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-3 bg-sky-50/40 text-center sm:text-left"
                >
                  <div className="w-6 h-6 rounded-full bg-[#CEFB3D] text-[#000000] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                  <span className="text-sm text-heading font-bold">{item.ai}</span>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
