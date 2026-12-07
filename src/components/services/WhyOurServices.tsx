import { motion } from 'motion/react';
import { Clock, TrendingUp, HeartHandshake, Zap, Expand, ShieldAlert } from 'lucide-react';

const benefits = [
  {
    icon: Clock,
    title: 'Save Time',
    desc: 'Automate repetitive tasks and free up hundreds of team hours every month.',
    cardClass: 'bg-white border-sky-100 text-[#000000]',
    iconClass: 'bg-sky-100 text-[#0284C7]',
  },
  {
    icon: TrendingUp,
    title: 'Increase Revenue',
    desc: 'Capture every lead and respond in seconds to convert more inquiries into clients.',
    cardClass: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
    iconClass: 'bg-white/20 text-[#CEFB3D]',
  },
  {
    icon: HeartHandshake,
    title: 'Improve Experience',
    desc: 'Deliver warm, accurate 24/7 support that builds instant trust across channels.',
    cardClass: 'bg-[#ECFCCB] border-lime-300/70 text-[#000000]',
    iconClass: 'bg-[#CEFB3D] text-[#000000]',
  },
  {
    icon: Zap,
    title: 'Reduce Overhead',
    desc: 'Lower operational costs by automating manual back-office handoffs and data entry.',
    cardClass: 'bg-sky-50 border-sky-200 text-[#000000]',
    iconClass: 'bg-[#0284C7] text-white',
  },
  {
    icon: Expand,
    title: 'Scale Faster',
    desc: 'Handle 10x inquiry and order volume without proportional headcount expansion.',
    cardClass: 'bg-[#075985] border-sky-800/40 text-white',
    iconClass: 'bg-[#CEFB3D] text-[#000000]',
  },
  {
    icon: ShieldAlert,
    title: 'Zero Manual Errors',
    desc: 'Guarantee clean CRM records, validated inputs, and reliable workflow execution.',
    cardClass: 'bg-white border-slate-200 text-[#000000]',
    iconClass: 'bg-emerald-100 text-emerald-700',
  },
];

export default function WhyOurServices() {
  return (
    <section className="py-12 sm:py-16 bg-surface-secondary border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-3xl mx-auto mb-9"
        >
          <p className="font-ethno text-[11px] uppercase tracking-[0.2em] text-primary mb-2">
            Intelligent Architecture
          </p>
          <h2 className="font-sugo text-3xl sm:text-4xl lg:text-5xl font-bold text-heading mb-3 [text-wrap:balance]">
            More Than Automation —{' '}
            <span className="font-kage text-primary">Business Systems</span>
          </h2>
          <p className="text-base sm:text-lg text-body leading-relaxed">
            We architect interconnected AI ecosystems that convert operational noise into reliable, measurable output.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {benefits.map((benefit, idx) => {
            const Icon = benefit.icon;
            const isLightText = benefit.cardClass.includes('text-white');
            return (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className={`flex gap-4 p-6 rounded-3xl border shadow-sm bento-tile ${benefit.cardClass}`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${benefit.iconClass}`}>
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-motor text-lg font-bold mb-1.5">{benefit.title}</h3>
                  <p className={`text-sm leading-relaxed ${isLightText ? 'text-sky-100/90' : 'text-body'}`}>
                    {benefit.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
