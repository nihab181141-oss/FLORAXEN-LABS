import { motion } from 'motion/react';
import { BrainCircuit, Puzzle, Unlock } from 'lucide-react';

const principles = [
  {
    icon: BrainCircuit,
    title: 'Best-in-Class AI, Applied Practically',
    desc: 'We build on top of leading AI models like OpenAI, Anthropic, and Gemini — chosen per task, not locked to one vendor.',
  },
  {
    icon: Puzzle,
    title: 'Integrates With What You Already Use',
    desc: 'Our systems connect to your existing tools and workflows wherever possible, instead of forcing a rebuild from scratch.',
  },
  {
    icon: Unlock,
    title: 'High-Value Systems, Accessible Pricing',
    desc: "Enterprise-grade automation shouldn't require an enterprise budget. We focus on making it accessible for growing businesses too.",
  },
];

export default function TechApproach() {
  return (
    <section className="py-24 bg-surface-secondary border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-sm font-semibold tracking-widest text-primary uppercase mb-3">Our Approach</p>
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">Technology &amp; AI Approach</h2>
          <p className="text-lg text-body leading-relaxed">
            How we think about the technology behind every Floraxen Labs system.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {principles.map((p, idx) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="bg-surface p-8 rounded-3xl border border-border shadow-sm"
            >
              <div className="w-14 h-14 rounded-full bg-surface-secondary flex items-center justify-center text-heading mb-6">
                <p.icon className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-heading mb-3">{p.title}</h3>
              <p className="text-body leading-relaxed">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
