import { motion } from 'motion/react';
import { methodologyPhases } from '@/data/methodology';

const tileStyles = [
  'bg-white border-slate-200/80 text-[#000000]',
  'bg-sky-50/90 border-sky-200/80 text-[#000000]',
  'bg-[#ECFCCB] border-lime-300/80 text-[#000000]',
];

export default function Methodology() {
  return (
    <section className="py-12 sm:py-16 bg-slate-50/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading mb-2 leading-[0.9]">
            Build &middot; Automate &middot;{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">scale</span>
          </h2>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            Our three-phase engagement model designed to make enterprise-grade digital systems practical and accessible.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {methodologyPhases.map((phase, idx) => (
            <motion.div
              key={phase.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className={`bento-tile p-6 sm:p-7 flex flex-col justify-between ${tileStyles[idx % tileStyles.length]}`}
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center">
                    <phase.icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="font-sugo tabular-nums text-3xl font-black text-primary leading-none">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="font-krisha text-2xl tracking-wide text-heading mb-2">{phase.title}</h3>
                <p className="text-sm text-body leading-relaxed">{phase.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
