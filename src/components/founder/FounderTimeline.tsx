import { motion } from 'motion/react';

const steps = [
  {
    num: '01',
    title: 'Curiosity',
    desc: 'Learning technology and understanding how digital products actually work.',
    cls: 'bg-white border-sky-100 text-[#000000]',
  },
  {
    num: '02',
    title: 'Building',
    desc: 'Turning ideas into real websites, applications, and connected systems.',
    cls: 'bg-sky-50 border-sky-200/80 text-[#000000]',
  },
  {
    num: '03',
    title: 'Experimenting',
    desc: 'Exploring AI, automation, SaaS, and modern business workflows.',
    cls: 'bg-[#ECFCCB] border-lime-300/80 text-[#000000]',
  },
  {
    num: '04',
    title: 'Floraxen Labs',
    desc: 'Turning those experiments into a structured digital technology and automation studio.',
    cls: 'bg-[#075985] border-sky-900 text-white',
    dark: true,
  },
];

export default function FounderTimeline() {
  return (
    <section className="py-12 sm:py-16 bg-slate-50/70 border-y border-slate-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="text-center mb-9"
        >
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9]">
            Where It <span className="font-kage lowercase italic text-[#0284C7]">started</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {steps.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className={`bento-tile p-6 sm:p-7 border ${step.cls}`}
            >
              <div className={`font-sugo text-3xl font-black tabular-nums leading-none mb-2 ${step.dark ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`}>
                {step.num}
              </div>
              <h3 className={`font-krisha text-2xl tracking-wide mb-2 ${step.dark ? 'text-white' : 'text-heading'}`}>
                {step.title}
              </h3>
              <p className={`text-sm leading-relaxed ${step.dark ? 'text-sky-100/90' : 'text-body'}`}>
                {step.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
