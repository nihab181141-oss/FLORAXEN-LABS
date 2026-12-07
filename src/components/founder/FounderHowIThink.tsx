import { motion } from 'motion/react';

const principles = [
  {
    title: 'Build Before You Scale',
    desc: 'Start with something useful before adding unnecessary complexity.',
    bg: 'bg-white border-sky-100',
  },
  {
    title: 'Automate What Repeats',
    desc: 'Use technology to reduce repetitive work and return time to people.',
    bg: 'bg-sky-50 border-sky-200/80',
  },
  {
    title: 'Keep Technology Practical',
    desc: 'Technology should solve real problems instead of creating new ones.',
    bg: 'bg-[#ECFCCB] border-lime-300/80',
  },
  {
    title: 'Design For People',
    desc: 'A powerful system is only useful when people can actually use it.',
    bg: 'bg-white border-slate-200',
  },
  {
    title: 'Think Long Term',
    desc: 'Build architectures that can evolve smoothly with your business.',
    bg: 'bg-sky-50 border-sky-200/80',
  },
  {
    title: 'Move Fast. Learn Faster.',
    desc: 'Experiment, measure results, refine, and ship continuously.',
    bg: 'bg-white border-sky-100',
  },
];

export default function FounderHowIThink() {
  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="text-center mb-9"
        >
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9]">
            How I <span className="font-kage lowercase italic text-[#0284C7]">think</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {principles.map((p, idx) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className={`bento-tile p-6 border ${p.bg}`}
            >
              <h3 className="font-krisha text-xl tracking-wide text-heading mb-2">{p.title}</h3>
              <p className="text-sm text-body leading-relaxed">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
