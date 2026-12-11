import { motion } from 'motion/react';
import { Activity, RefreshCcw, ShieldCheck, Zap, Settings, TrendingUp } from 'lucide-react';

const reasons = [
  { icon: Activity, title: 'Continuous Monitoring', desc: 'We monitor your workflows 24/7 so your pipelines never silently stall.', style: 'bg-white border-sky-100 text-[#000000]', iconBg: 'bg-sky-100 text-[#0284C7]' },
  { icon: RefreshCcw, title: 'Model Updates', desc: 'As leading AI models evolve, we upgrade your stack seamlessly.', style: 'bg-sky-50 border-sky-200 text-[#000000]', iconBg: 'bg-[#0284C7] text-white' },
  { icon: Settings, title: 'Ongoing Optimization', desc: 'We tune prompts and routing rules based on live customer conversations.', style: 'bg-[#ECFCCB] border-lime-300/70 text-[#000000]', iconBg: 'bg-[#CEFB3D] text-[#000000]' },
  { icon: ShieldCheck, title: 'Security Hardening', desc: 'Routine dependency patches and API key hygiene keep data locked down.', style: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white', iconBg: 'bg-white/20 text-[#CEFB3D]' },
  { icon: Zap, title: 'New Capability Rollouts', desc: 'Plug in fresh tools, channels, or triggers effortlessly as you grow.', style: 'bg-[#075985] border-sky-800/40 text-white', iconBg: 'bg-[#CEFB3D] text-[#000000]' },
  { icon: TrendingUp, title: 'Performance Tracking', desc: 'Clear monthly summaries showing time saved and conversions captured.', style: 'bg-white border-slate-200 text-[#000000]', iconBg: 'bg-emerald-100 text-emerald-700' },
];

export default function WhySubscribe() {
  return (
    <section className="py-14 sm:py-20 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3 [text-wrap:balance]">
            Why AI Systems Benefit From{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">active care</span>
          </h2>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            Reliable AI is never set-and-forget. Continuous monitoring, model updates, and real-conversation tuning protect uptime and compound your ROI every month.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {reasons.map((reason, idx) => {
            const Icon = reason.icon;
            const isLightText = reason.style.includes('text-white');
            return (
              <motion.div
                key={reason.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className={`p-6 sm:p-7 rounded-3xl border shadow-sm bento-tile flex items-start gap-4 min-w-0 ${reason.style}`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${reason.iconBg}`}>
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-krisha text-xl tracking-wide leading-[1.12] mb-2 break-words">{reason.title}</h3>
                  <p className={`text-sm leading-relaxed ${isLightText ? 'text-sky-100/90' : 'text-body'}`}>
                    {reason.desc}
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
