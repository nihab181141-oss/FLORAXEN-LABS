import { motion } from 'motion/react';
import { Clock, Code2, ShieldCheck, Zap, Cloud, BarChart3, LayoutTemplate, Headset } from 'lucide-react';

const features = [
  { icon: Clock, title: '24/7 AI Availability', desc: 'Your business stays responsive at every hour.', bg: 'bg-sky-50', iconCls: 'bg-sky-600 text-white' },
  { icon: Code2, title: 'Custom Solutions', desc: 'Tailor-made workflows fitted to your stack.', bg: 'bg-white', iconCls: 'bg-[#075985] text-[#CEFB3D]' },
  { icon: ShieldCheck, title: 'Enterprise Security', desc: 'Role-scoped APIs and strict data isolation.', bg: 'bg-[#EBF0DB]', iconCls: 'bg-[#075985] text-[#CEFB3D]' },
  { icon: Zap, title: 'Fast Deployment', desc: 'Launch production systems in days, not months.', bg: 'bg-amber-50', iconCls: 'bg-amber-500 text-white' },
  { icon: Cloud, title: 'Cloud Ready', desc: 'Scalable architecture built for peak volume.', bg: 'bg-white', iconCls: 'bg-sky-500 text-white' },
  { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Real-time visibility across leads & bookings.', bg: 'bg-emerald-50', iconCls: 'bg-emerald-600 text-white' },
  { icon: LayoutTemplate, title: 'Scalable Architecture', desc: 'Modular integrations ready to expand anytime.', bg: 'bg-sky-100/70', iconCls: 'bg-[#075985] text-white' },
  { icon: Headset, title: 'Dedicated Support', desc: 'Continuous monitoring and monthly tuning.', bg: 'bg-white', iconCls: 'bg-sky-600 text-white' },
];

export default function Features() {
  return (
    <section className="py-14 sm:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-9">
          <p className="font-ethno text-[11px] uppercase tracking-[0.2em] text-primary mb-2">
            Reliable Foundation
          </p>
          <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading mb-2">
            Enterprise-Grade Infrastructure
          </h2>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            Built on resilient cloud technologies, monitored APIs, and modular automation pipelines that scale effortlessly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className={`bento-tile p-6 flex flex-col justify-between ${feature.bg}`}
              >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${feature.iconCls}`}>
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-motor text-lg font-bold text-heading mb-1.5">{feature.title}</h3>
                  <p className="text-sm text-body leading-relaxed">{feature.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
