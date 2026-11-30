import { motion } from 'motion/react';
import { Lightbulb, Maximize, ShieldCheck, Eye, TrendingUp, HeartHandshake } from 'lucide-react';

const values = [
  { icon: Lightbulb, title: 'Innovation', desc: 'We constantly explore the edge of what AI can do, bringing the latest advancements to our clients.' },
  { icon: Maximize, title: 'Simplicity', desc: 'Complex systems fail. We design elegant, simple workflows that just work.' },
  { icon: ShieldCheck, title: 'Trust', desc: 'We handle sensitive business data with the highest levels of security and confidentiality.' },
  { icon: Eye, title: 'Transparency', desc: 'No hidden fees or black-box systems. We explain exactly how your AI works.' },
  { icon: TrendingUp, title: 'Continuous Improvement', desc: 'AI is always evolving, and so are our systems. We never stop optimizing.' },
  { icon: HeartHandshake, title: 'Customer Success', desc: 'Our success is measured entirely by the time and money we save our clients.' }
];

export default function CoreValues() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">Core Values</h2>
          <p className="text-lg text-body max-w-2xl mx-auto">
            The principles that guide our development, design, and client relationships.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {values.map((val, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="bg-surface p-8 rounded-3xl border border-border hover:shadow-[0_8px_30px_rgba(59,91,255,0.06)] hover:border-primary/20 transition-all duration-300 group"
            >
              <div className="w-14 h-14 rounded-full bg-surface-secondary flex items-center justify-center text-heading mb-6 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                <val.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-heading mb-3">{val.title}</h3>
              <p className="text-body leading-relaxed">{val.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
