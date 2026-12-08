import { motion } from 'motion/react';
import { Check, Sparkles, Clock, ShieldCheck } from 'lucide-react';

const reasons = [
  'Tailored solutions',
  'Human-centered AI',
  'Dedicated support',
  'Transparent pricing',
  'Long-term partnerships',
  'Secure architecture',
];

const outcomes = [
  { icon: Clock, title: 'Instant Inquiry Handling', metric: '< 2s reply time', style: 'bg-white border-sky-100 text-[#000000]' },
  { icon: Sparkles, title: 'Automated CRM & Scheduling', metric: '24/7 booking sync', style: 'bg-[#ECFCCB] border-lime-300/80 text-[#000000]' },
  { icon: ShieldCheck, title: 'Role-Scoped Infrastructure', metric: '99.9% uptime SLA', style: 'bg-[#075985] border-sky-900 text-white' },
];

export default function WhyChooseUs() {
  return (
    <section className="py-12 sm:py-16 bg-slate-50/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6"
          >
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9] mb-4">
              Why Choose{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">floraxen labs</span>
            </h2>
            <p className="text-sm sm:text-base text-body mb-6 leading-relaxed">
              We don&apos;t sell generic templates. We engineer customized digital systems with transparent pricing, reliable execution, and long-term technical support.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {reasons.map((reason) => (
                <div key={reason} className="flex items-center gap-3 bg-white border border-sky-100 rounded-2xl px-4 py-3 shadow-sm">
                  <div className="w-6 h-6 rounded-full bg-[#CEFB3D] flex items-center justify-center text-[#000000] flex-shrink-0">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-extrabold text-heading">{reason}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-6 space-y-3.5"
          >
            {outcomes.map((item) => {
              const Icon = item.icon;
              const isDark = item.style.includes('text-white');
              return (
                <div
                  key={item.title}
                  className={`bento-tile p-5 sm:p-6 flex items-center justify-between gap-4 border ${item.style}`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                        isDark ? 'bg-white/15 text-[#CEFB3D]' : 'bg-[#0284C7] text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-krisha text-xl tracking-wide leading-tight">{item.title}</h3>
                      <p className={`text-xs font-bold uppercase tracking-wider mt-0.5 ${isDark ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`}>
                        {item.metric}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
