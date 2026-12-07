import { motion } from 'motion/react';
import { MessageSquare, Search, Lightbulb, Code2, Beaker, Rocket, Activity } from 'lucide-react';

const steps = [
  { icon: MessageSquare, title: 'Consultation', desc: 'Understanding your goals and bottlenecks.' },
  { icon: Search, title: 'Business Analysis', desc: 'Auditing channels, tools, and response gaps.' },
  { icon: Lightbulb, title: 'Automation Strategy', desc: 'Blueprinting your AI & CRM workflow.' },
  { icon: Code2, title: 'Development', desc: 'Building custom agents, APIs, and pages.' },
  { icon: Beaker, title: 'Testing', desc: 'Stress-testing every edge case before launch.' },
  { icon: Rocket, title: 'Deployment', desc: 'Going live seamlessly with zero downtime.' },
  { icon: Activity, title: 'Optimization', desc: 'Continuous monthly tuning and updates.' },
];

export default function OurProcess() {
  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading mb-2 leading-[0.9]">
            Our Delivery{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">process</span>
          </h2>
          <p className="text-sm sm:text-base text-body">
            How we take your business from manual chaos to predictable automation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((step, idx) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className={`bento-tile p-5 sm:p-6 flex flex-col justify-between ${
                idx === 6
                  ? 'sm:col-span-2 bg-[#075985] border-sky-900 text-white'
                  : idx % 3 === 1
                    ? 'bg-sky-50 border-sky-200/70 text-[#000000]'
                    : 'bg-slate-50 border-slate-200/80 text-[#000000]'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                    idx === 6 ? 'bg-[#CEFB3D] text-[#000000]' : 'bg-white border border-slate-200 text-primary'
                  }`}
                >
                  <step.icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className={`font-sugo tabular-nums text-2xl font-black ${idx === 6 ? 'text-[#CEFB3D]' : 'text-primary'}`}>
                  0{idx + 1}
                </span>
              </div>
              <div>
                <h3 className={`font-krisha text-xl tracking-wide mb-1 ${idx === 6 ? 'text-white' : 'text-heading'}`}>
                  {step.title}
                </h3>
                <p className={`text-sm leading-relaxed ${idx === 6 ? 'text-sky-100' : 'text-body'}`}>
                  {step.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
