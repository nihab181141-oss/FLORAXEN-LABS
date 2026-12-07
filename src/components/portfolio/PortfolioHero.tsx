import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

const summaryMetrics = [
  { value: '50+', label: 'Systems Shipped', bg: 'bg-white/95 text-[#000000]' },
  { value: '80%', label: 'Avg Ticket Reduction', bg: 'bg-[#CEFB3D] text-[#000000]' },
  { value: '< 14d', label: 'Avg Launch Window', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

export default function PortfolioHero() {
  return (
    <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <Breadcrumbs items={[{ label: 'Portfolio' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-ethno text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#CEFB3D] mb-3">
            Our Work
          </p>
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight mb-4 [text-wrap:balance] text-white">
            Projects That Drive{' '}
            <span className="font-kage text-[#CEFB3D]">Real Results</span>
          </h1>
          <p className="text-base sm:text-lg text-sky-50/90 leading-relaxed max-w-2xl mx-auto mb-8">
            Explore how Floraxen Labs helps businesses automate operations, scale faster, and elevate customer experiences.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto">
          {summaryMetrics.map((m) => (
            <div key={m.label} className={`rounded-3xl py-3.5 px-5 text-center shadow-sm ${m.bg}`}>
              <div className="font-krisha text-2xl sm:text-3xl font-bold tabular-nums leading-none mb-1">
                {m.value}
              </div>
              <div className="text-xs font-semibold opacity-85">{m.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
