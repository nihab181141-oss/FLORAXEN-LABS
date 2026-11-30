import { motion } from 'motion/react';

const steps = [
  { num: '01', title: 'Understand', desc: 'Understand the business, audience, goals, and problem.' },
  { num: '02', title: 'Design', desc: 'Turn the idea into a clear experience and system.' },
  { num: '03', title: 'Build', desc: 'Develop the actual website, application, or digital infrastructure.' },
  { num: '04', title: 'Automate & Improve', desc: 'Connect automation and AI where useful, then continuously improve the system.' },
];

export default function FounderHowIBuild() {
  return (
    <section className="py-24 bg-surface-secondary">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-heading tracking-tight">How I Build</h2>
        </motion.div>

        <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="hidden lg:block absolute top-6 left-[12.5%] right-[12.5%] h-px bg-border" />
          {steps.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="relative text-center lg:text-left"
            >
              <div className="w-12 h-12 rounded-full bg-surface border-2 border-primary text-primary font-bold flex items-center justify-center mx-auto lg:mx-0 mb-5 relative z-10">
                {step.num}
              </div>
              <h3 className="text-lg font-bold text-heading mb-2">{step.title}</h3>
              <p className="text-sm text-body leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
