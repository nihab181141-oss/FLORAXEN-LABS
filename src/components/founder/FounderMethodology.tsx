import { motion } from 'motion/react';
import { methodologyPhases } from '@/data/methodology';

const tileCls = [
  'bg-white border-sky-100 text-[#000000]',
  'bg-[#ECFCCB] border-lime-300/80 text-[#000000]',
  'bg-[#075985] border-sky-900 text-white',
];

export default function FounderMethodology() {
  return (
    <section className="py-12 sm:py-16 bg-slate-50/70 border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9] text-center mb-9 [text-wrap:balance]"
        >
          Build &middot; Automate &middot;{' '}
          <span className="font-kage lowercase italic text-[#0284C7]">scale</span>
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {methodologyPhases.map((phase, idx) => {
            const isDark = idx === 2;
            return (
              <motion.div
                key={phase.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className={`bento-tile border p-6 sm:p-8 flex flex-col justify-between ${tileCls[idx % tileCls.length]}`}
              >
                <div>
                  <span className={`font-sugo text-4xl font-black leading-none block mb-4 ${isDark ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`}>
                    0{idx + 1}
                  </span>
                  <h3 className={`font-krisha text-2xl tracking-wide mb-3 ${isDark ? 'text-white' : 'text-heading'}`}>
                    {phase.title}
                  </h3>
                  <p className={`text-sm leading-relaxed ${isDark ? 'text-sky-100/90' : 'text-body'}`}>
                    {phase.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
