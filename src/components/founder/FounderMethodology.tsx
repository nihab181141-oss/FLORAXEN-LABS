import { motion } from 'motion/react';
import { methodologyPhases } from '@/data/methodology';

export default function FounderMethodology() {
  return (
    <section className="py-24 lg:py-32 bg-surface-secondary border-y border-border relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-primary/5 rounded-full blur-[160px] -z-0" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-4xl sm:text-5xl md:text-6xl font-bold text-heading tracking-tight text-center mb-20 [text-wrap:balance]"
        >
          Build. Automate. Scale.
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border rounded-3xl overflow-hidden border border-border">
          {methodologyPhases.map((phase, idx) => (
            <motion.div
              key={phase.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.12 }}
              className="bg-surface p-8 sm:p-10 flex flex-col"
            >
              <span className="text-6xl font-black text-primary/15 mb-4 leading-none">0{idx + 1}</span>
              <h3 className="text-2xl font-bold text-heading tracking-tight uppercase mb-4">{phase.title}</h3>
              <p className="text-body leading-relaxed">{phase.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
