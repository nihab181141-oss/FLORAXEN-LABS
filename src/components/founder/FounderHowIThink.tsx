import { motion } from 'motion/react';

const principles = [
  {
    title: 'Build Before You Scale',
    desc: 'Start with something useful before adding unnecessary complexity.',
  },
  {
    title: 'Automate What Repeats',
    desc: 'Use technology to reduce repetitive work and return time to people.',
  },
  {
    title: 'Keep Technology Practical',
    desc: 'Technology should solve problems instead of creating new ones.',
  },
  {
    title: 'Design For People',
    desc: 'A powerful system is only useful when people can actually use it.',
  },
  {
    title: 'Think Long Term',
    desc: 'Build systems that can evolve with the business.',
  },
  {
    title: 'Move Fast. Learn Faster.',
    desc: 'Experiment, learn, improve, repeat.',
  },
];

export default function FounderHowIThink() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-heading tracking-tight">How I Think</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
          {principles.map((p, idx) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="border-l-2 border-primary/30 pl-6"
            >
              <h3 className="text-lg font-bold text-heading tracking-tight uppercase mb-2">{p.title}</h3>
              <p className="text-body leading-relaxed">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
