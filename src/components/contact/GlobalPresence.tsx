import { motion } from 'motion/react';
import { Globe2, Clock, Sparkles } from 'lucide-react';

const regions = [
  { icon: Globe2, title: 'Global Remote-First', detail: 'Collaborating seamlessly across North America, Europe, Middle East & Asia-Pacific.', style: 'bg-white border-sky-100 text-[#000000]' },
  { icon: Clock, title: 'Async + Live Sync', detail: 'Structured Loom walkthroughs, shared tracking, and scheduled check-ins.', style: 'bg-[#CEFB3D] border-lime-300 text-[#000000]' },
  { icon: Sparkles, title: 'Multi-Currency Billing', detail: 'Transparent scopes billed clearly in USD, EUR, or BDT.', style: 'bg-[#075985] border-sky-800/40 text-white' },
];

export default function GlobalPresence() {
  return (
    <section className="py-12 sm:py-16 w-full bg-surface-secondary border-y border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-2xl mx-auto mb-8"
        >
          <p className="font-ethno text-[11px] font-semibold tracking-[0.2em] text-primary uppercase mb-2">
            Worldwide Delivery
          </p>
          <h2 className="font-sugo text-3xl sm:text-4xl font-bold text-heading mb-2 [text-wrap:balance]">
            Global Remote-First <span className="font-kage text-primary">Studio</span>
          </h2>
          <p className="text-base text-body leading-relaxed">
            We partner with businesses across time zones to ship websites and AI automation wherever your customers operate.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {regions.map((item) => {
            const Icon = item.icon;
            const isLightText = item.style.includes('text-white');
            return (
              <div key={item.title} className={`p-6 rounded-3xl border shadow-sm bento-tile ${item.style}`}>
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${
                    isLightText ? 'bg-white/15 text-[#CEFB3D]' : 'bg-sky-100 text-[#0284C7]'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-motor text-lg font-bold mb-1.5">{item.title}</h3>
                <p className={`text-sm leading-relaxed ${isLightText ? 'text-sky-100/90' : 'text-body'}`}>
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
