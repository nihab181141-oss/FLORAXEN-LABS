import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

const industryStats = [
  { value: '22+', label: 'Industries Served', bg: 'bg-white/95 text-[#000000]' },
  { value: '100%', label: 'Tailored Playbooks', bg: 'bg-[#CEFB3D] text-[#000000]' },
  { value: '10x', label: 'Faster Handling', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

export default function IndustriesHero() {
  return (
    <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'Industries' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-ethno text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#CEFB3D] mb-3">
            Specialized Focus
          </p>
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight mb-4 [text-wrap:balance] text-white">
            AI Automation for{' '}
            <span className="font-kage text-[#CEFB3D]">Every Industry</span>
          </h1>
          <p className="text-base sm:text-lg text-sky-50/90 leading-relaxed max-w-2xl mx-auto mb-8">
            From healthcare to real estate and SaaS, Floraxen Labs engineers intelligent automation systems tuned to your sector.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto">
          {industryStats.map((stat) => (
            <div key={stat.label} className={`rounded-3xl py-3.5 px-5 text-center shadow-sm ${stat.bg}`}>
              <div className="font-krisha text-2xl sm:text-3xl font-bold tabular-nums leading-none mb-1">
                {stat.value}
              </div>
              <div className="text-xs font-semibold opacity-85">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
