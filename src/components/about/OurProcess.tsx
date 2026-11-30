import { motion } from 'motion/react';
import { MessageSquare, Search, Lightbulb, Code2, Beaker, Rocket, Activity } from 'lucide-react';

const steps = [
  { icon: MessageSquare, title: 'Consultation', desc: 'Understanding your goals.' },
  { icon: Search, title: 'Business Analysis', desc: 'Identifying bottlenecks.' },
  { icon: Lightbulb, title: 'Automation Strategy', desc: 'Designing the AI solution.' },
  { icon: Code2, title: 'Development', desc: 'Building custom workflows.' },
  { icon: Beaker, title: 'Testing', desc: 'Ensuring absolute reliability.' },
  { icon: Rocket, title: 'Deployment', desc: 'Going live seamlessly.' },
  { icon: Activity, title: 'Optimization', desc: 'Continuous improvements.' }
];

export default function OurProcess() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">Our Process</h2>
          <p className="text-lg text-body">How we take you from manual chaos to automated efficiency.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="bg-surface p-6 rounded-3xl border border-border shadow-sm flex flex-col relative overflow-hidden group"
            >
              <div className="absolute top-4 right-4 text-6xl font-black text-gray-50 opacity-50 group-hover:scale-110 transition-transform duration-500 z-0 select-none">
                {idx + 1}
              </div>
              <div className="relative z-10">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
                  <step.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-heading mb-2">{step.title}</h3>
                <p className="text-sm text-body">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
