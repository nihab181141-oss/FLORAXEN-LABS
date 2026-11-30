import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';

const comparisons = [
  { traditional: 'Manual Replies (Hours)', ai: 'Instant AI Replies (Seconds)' },
  { traditional: 'Paper Records / Excel', ai: 'Smart Automated CRM' },
  { traditional: 'Missed After-Hours Leads', ai: '24/7 Lead Capture' },
  { traditional: 'Slow, Error-Prone Workflows', ai: 'Flawless Automated Operations' },
  { traditional: 'High Support Staff Costs', ai: 'Fraction of the Cost' },
];

export default function WhyFloraxen() {
  return (
    <section className="py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
            Why Choose Floraxen Labs
          </h2>
          <p className="text-lg text-body">
            The difference between a traditional business and an AI-powered enterprise.
          </p>
        </div>

        <div className="glass rounded-3xl border border-border shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
          <div className="grid grid-cols-2 bg-surface-secondary border-b border-border p-6 text-center">
            <h3 className="text-lg font-bold text-body">Traditional Business</h3>
            <h3 className="text-lg font-bold text-primary flex items-center justify-center gap-2">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-primary" />
              AI Powered Business
            </h3>
          </div>
          
          <div className="divide-y divide-border">
            {comparisons.map((item, idx) => (
              <div key={idx} className="grid grid-cols-2">
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="p-6 flex flex-col sm:flex-row items-center justify-center text-center sm:text-left gap-3 bg-surface-secondary/50"
                >
                  <div className="w-6 h-6 rounded-full bg-danger/20 text-danger flex items-center justify-center flex-shrink-0">
                    <X className="w-4 h-4" />
                  </div>
                  <span className="text-body font-medium">{item.traditional}</span>
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="p-6 flex flex-col sm:flex-row items-center justify-center text-center sm:text-left gap-3 bg-primary/5"
                >
                  <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                    <Check className="w-4 h-4" />
                  </div>
                  <span className="text-heading font-bold">{item.ai}</span>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
