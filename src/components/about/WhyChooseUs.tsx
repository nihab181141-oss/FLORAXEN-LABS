import { motion } from 'motion/react';
import { Check } from 'lucide-react';

const reasons = [
  'Tailored solutions',
  'Human-centered AI',
  'Premium support',
  'Transparent pricing',
  'Long-term partnerships',
  'Secure architecture'
];

export default function WhyChooseUs() {
  return (
    <section className="py-24 bg-surface-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-16">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="w-full lg:w-1/2"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-heading mb-6">
              Why Choose Floraxen Labs?
            </h2>
            <p className="text-lg text-body mb-8 leading-relaxed">
              We don't just sell software; we architect scalable AI ecosystems that fundamentally change how your business operates. We believe in building systems that empower humans, rather than replace them.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reasons.map((reason, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                    <Check className="w-4 h-4" />
                  </div>
                  <span className="font-semibold text-heading">{reason}</span>
                </div>
              ))}
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="w-full lg:w-1/2 relative"
          >
            <div className="aspect-[4/3] bg-surface rounded-3xl border border-border shadow-sm p-8 flex items-center justify-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
              <div className="w-full max-w-sm space-y-4 relative z-10">
                {[1, 2, 3].map((i) => (
                  <div key={i} className={`h-16 bg-surface rounded-2xl border border-border shadow-sm flex items-center px-4 gap-4 transform group-hover:translate-x-2 transition-transform duration-300`} style={{ transitionDelay: `${i * 100}ms` }}>
                    <div className="w-8 h-8 rounded-full bg-surface-secondary flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-2 w-2/3 bg-gray-200 rounded" />
                      <div className="h-2 w-1/2 bg-gray-100 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
