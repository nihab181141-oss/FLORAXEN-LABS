import { motion } from 'motion/react';

const steps = [
  {
    num: '01',
    title: 'Curiosity',
    desc: 'Learning technology and understanding how digital products actually work.',
  },
  {
    num: '02',
    title: 'Building',
    desc: 'Turning ideas into real websites, applications, and systems.',
  },
  {
    num: '03',
    title: 'Experimenting',
    desc: 'Exploring AI, automation, SaaS, and modern business systems.',
  },
  {
    num: '04',
    title: 'Floraxen Labs',
    desc: 'Turning those experiments into a structured digital technology and automation company.',
  },
];

export default function FounderTimeline() {
  return (
    <section className="py-24 bg-surface-secondary">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-heading tracking-tight">
            Where It Started
          </h2>
        </motion.div>

        <div className="relative pl-10 sm:pl-14 space-y-12 before:absolute before:top-2 before:left-4 sm:before:left-6 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-primary/40 before:via-primary/20 before:to-transparent">
          {steps.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="relative"
            >
              <div className="absolute -left-10 sm:-left-14 top-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-surface border-2 border-primary flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-primary" />
              </div>
              <p className="text-sm font-bold text-primary tracking-widest mb-1">{step.num}</p>
              <h3 className="text-xl font-bold text-heading mb-2">{step.title}</h3>
              <p className="text-body leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
