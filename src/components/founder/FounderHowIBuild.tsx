import { motion } from 'motion/react';

const steps = [
  { num: '01', title: 'Understand', desc: 'Understand the business, audience, goals, and problem.' },
  { num: '02', title: 'Design', desc: 'Turn the idea into a clear experience and system.' },
  { num: '03', title: 'Build', desc: 'Develop the actual website, application, or digital infrastructure.' },
  { num: '04', title: 'Automate & Improve', desc: 'Connect automation and AI where useful, then continuously improve the system.' },
];

export default function FounderHowIBuild() {
  return (
    <section className="py-12 sm:py-16 bg-slate-50/70 border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="text-center mb-9"
        >
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9]">
            How I <span className="font-kage lowercase italic text-[#0284C7]">build</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {steps.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="bento-tile bg-white border border-sky-100 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#0284C7] text-white font-sugo text-xl font-black flex items-center justify-center mb-4 tabular-nums">
                  {step.num}
                </div>
                <h3 className="font-krisha text-xl tracking-wide text-heading mb-2">{step.title}</h3>
                <p className="text-sm text-body leading-relaxed">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
