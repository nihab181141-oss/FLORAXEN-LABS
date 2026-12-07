import { motion } from 'motion/react';
import Counter from '../ui/Counter';

const stats = [
  { value: 50, suffix: '+', label: 'Projects Delivered', cls: 'bg-sky-50 border-sky-200/70 text-[#000000]', valCls: 'text-primary' },
  { value: 150, suffix: '+', label: 'AI Automations Built', cls: 'bg-[#ECFCCB] border-lime-300/80 text-[#000000]', valCls: 'text-[#000000]' },
  { value: 10, suffix: 'k+', label: 'Hours Saved Monthly', cls: 'bg-[#075985] border-sky-900 text-white', valCls: 'text-[#CEFB3D]' },
  { value: 99, suffix: '%', label: 'Customer Satisfaction', cls: 'bg-white border-slate-200/80 text-[#000000]', valCls: 'text-primary' },
];

export default function CompanyStats() {
  return (
    <section className="py-12 sm:py-14 bg-white border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-center">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className={`min-w-0 rounded-3xl border p-4 sm:p-6 ${stat.cls}`}
            >
              <div className={`font-sugo tabular-nums text-3xl sm:text-5xl font-black leading-none mb-1.5 ${stat.valCls}`}>
                <Counter end={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-[11px] sm:text-sm font-semibold opacity-85 leading-snug">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
