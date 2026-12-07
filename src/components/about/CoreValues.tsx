import { motion } from 'motion/react';
import { Lightbulb, Maximize, ShieldCheck, Eye, TrendingUp, HeartHandshake } from 'lucide-react';

const values = [
  { icon: Lightbulb, title: 'Innovation', desc: 'We constantly explore practical AI breakthroughs, bringing reliable advancements straight to our clients.', bg: 'bg-white border-sky-100 text-[#000000]', iconCls: 'bg-sky-100 text-[#0284C7]' },
  { icon: Maximize, title: 'Simplicity', desc: 'Over-engineered systems break. We design clean, dependable workflows that run smoothly every day.', bg: 'bg-sky-50 border-sky-200 text-[#000000]', iconCls: 'bg-[#0284C7] text-white' },
  { icon: ShieldCheck, title: 'Trust', desc: 'We handle sensitive business data with strict role isolation, clean API boundaries, and confidentiality.', bg: 'bg-[#ECFCCB] border-lime-300/80 text-[#000000]', iconCls: 'bg-[#075985] text-[#CEFB3D]' },
  { icon: Eye, title: 'Transparency', desc: 'No hidden fees or black-box pipelines. We document clearly how your systems and automations work.', bg: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white', iconCls: 'bg-white/20 text-[#CEFB3D]' },
  { icon: TrendingUp, title: 'Continuous Care', desc: 'AI moves fast, and so do our systems. We tune prompts, connectors, and benchmarks month after month.', bg: 'bg-[#075985] border-sky-800/40 text-white', iconCls: 'bg-[#CEFB3D] text-[#000000]' },
  { icon: HeartHandshake, title: 'Client Outcomes', desc: 'Our work is measured by real response speed, qualified bookings, and hours returned to your team.', bg: 'bg-white border-slate-200 text-[#000000]', iconCls: 'bg-emerald-100 text-emerald-700' },
];

export default function CoreValues() {
  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-9 max-w-2xl mx-auto">
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9] mb-2">
            Core <span className="font-kage lowercase italic text-[#0284C7]">values</span>
          </h2>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            The engineering principles that guide our architecture, design, and client partnerships.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {values.map((val, idx) => {
            const isLightText = val.bg.includes('text-white');
            return (
              <motion.div
                key={val.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className={`p-6 sm:p-7 rounded-3xl border shadow-sm bento-tile flex flex-col justify-between ${val.bg}`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${val.iconCls}`}>
                  <val.icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-krisha text-xl sm:text-2xl tracking-wide mb-2">{val.title}</h3>
                  <p className={`text-sm leading-relaxed ${isLightText ? 'text-sky-100/90' : 'text-body'}`}>
                    {val.desc}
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
