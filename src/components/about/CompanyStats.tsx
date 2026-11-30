import { motion } from 'motion/react';
import Counter from '../ui/Counter';

const stats = [
  { value: 50, suffix: '+', label: 'Projects Delivered' },
  { value: 150, suffix: '+', label: 'AI Automations Built' },
  { value: 10, suffix: 'k+', label: 'Hours Saved Monthly' },
  { value: 99, suffix: '%', label: 'Customer Satisfaction' },
];

export default function CompanyStats() {
  return (
    <section className="py-24 bg-surface text-heading relative overflow-hidden border-y border-border">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-full bg-primary/5 blur-[100px] -z-10" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 text-center">
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
            >
              <div className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary mb-2">
                <Counter end={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-sm md:text-base font-semibold text-body uppercase tracking-wider">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
