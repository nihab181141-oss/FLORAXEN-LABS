import { motion } from 'motion/react';
import { BrainCircuit, Puzzle, Unlock } from 'lucide-react';

const principles = [
  {
    icon: BrainCircuit,
    title: 'Best-in-Class AI, Applied Practically',
    desc: 'We build on leading models like OpenAI, Anthropic, and Gemini — matched carefully per task, never locked to one vendor.',
    style: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
    iconBg: 'bg-white/20 text-[#CEFB3D]',
  },
  {
    icon: Puzzle,
    title: 'Integrates With What You Already Use',
    desc: 'Our systems connect smoothly to your existing website, CRM, inbox, and tools instead of forcing an expensive rip-and-replace.',
    style: 'bg-[#ECFCCB] border-lime-300/70 text-[#000000]',
    iconBg: 'bg-[#CEFB3D] text-[#000000]',
  },
  {
    icon: Unlock,
    title: 'High-Value Systems, Accessible Pricing',
    desc: "Enterprise-grade reliability shouldn't require an enterprise budget. We bring modern automation within reach for growing teams.",
    style: 'bg-[#075985] border-sky-800/40 text-white',
    iconBg: 'bg-[#CEFB3D] text-[#000000]',
  },
];

export default function TechApproach() {
  return (
    <section className="py-12 sm:py-16 bg-surface-secondary border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-2xl mx-auto mb-9"
        >
          <p className="font-ethno text-[11px] font-semibold tracking-[0.2em] text-primary uppercase mb-2">
            Our Approach
          </p>
          <h2 className="font-sugo text-3xl sm:text-4xl font-bold text-heading mb-2 [text-wrap:balance]">
            Technology &amp; <span className="font-kage text-primary">AI Architecture</span>
          </h2>
          <p className="text-base text-body leading-relaxed">
            How we select cloud architecture, AI models, and practical integrations behind every Floraxen Labs deployment.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {principles.map((p, idx) => {
            const Icon = p.icon;
            const isLightText = p.style.includes('text-white');
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.06 }}
                className={`p-7 rounded-3xl border shadow-sm bento-tile ${p.style}`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${p.iconBg}`}>
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-motor text-lg font-bold mb-2">{p.title}</h3>
                <p className={`text-sm leading-relaxed ${isLightText ? 'text-sky-100/90' : 'text-body'}`}>
                  {p.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
