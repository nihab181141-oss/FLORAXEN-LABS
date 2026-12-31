import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

const industryStats = [
  { value: '22+', label: 'Industries Served', bg: 'bg-white text-heading' },
  { value: '100%', label: 'Tailored Playbooks', bg: 'bg-[#CEFB3D] text-heading' },
  { value: '10x', label: 'Faster Handling', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

export default function IndustriesHero() {
  return (
    <section className="relative pt-24 pb-11 sm:pt-28 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'Industries' }]} light className="mb-4" />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <h1 className="font-sugo text-[clamp(2.35rem,5.8vw,4.5rem)] font-black uppercase leading-[0.93] tracking-tight mb-3.5 [text-wrap:balance] text-white max-w-4xl mx-auto">
            Top Websites, Apps &amp; AI For{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
              every industry
            </span>
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium leading-relaxed max-w-2xl mx-auto mb-8">
            From healthcare clinics and hotels to real estate and e-commerce, Floraxen Labs builds Bangladesh&apos;s best web platforms, apps, and AI systems for every sector.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto">
          {industryStats.map((stat) => (
            <div key={stat.label} className={`rounded-3xl py-4 px-5 text-center shadow-sm ${stat.bg}`}>
              <div className="font-sugo text-3xl sm:text-4xl font-black tabular-nums leading-[0.9] mb-1">
                {stat.value}
              </div>
              <div className="text-xs font-bold opacity-85">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
