import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { methodologyPhases } from '@/data/methodology';

export default function Methodology() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold tracking-widest text-primary uppercase mb-3">How We Work</p>
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">Build → Automate → Scale</h2>
          <p className="text-lg text-body leading-relaxed">
            Our methodology behind every engagement — designed to make high-value digital systems accessible, not just for enterprise budgets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {methodologyPhases.map((phase, idx) => (
            <motion.div
              key={phase.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.12 }}
              className="relative bg-surface p-8 rounded-3xl border border-border shadow-sm hover:border-primary/30 hover:shadow-[0_8px_30px_rgba(59,91,255,0.08)] transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6">
                <phase.icon className="w-7 h-7" />
              </div>
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-3xl font-black text-gray-100">0{idx + 1}</span>
                <h3 className="text-xl font-bold text-heading">{phase.title}</h3>
              </div>
              <p className="text-body leading-relaxed">{phase.desc}</p>

              {idx < methodologyPhases.length - 1 && (
                <ArrowRight className="hidden md:block absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 text-primary/30 z-10" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
