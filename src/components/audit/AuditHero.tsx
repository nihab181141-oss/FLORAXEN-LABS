import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

const auditSteps = [
  { step: '01', title: 'Workflow Scan', bg: 'bg-white/95 text-[#000000]' },
  { step: '02', title: 'Bottleneck Map', bg: 'bg-[#CEFB3D] text-[#000000]' },
  { step: '03', title: 'ROI Estimate', bg: 'bg-white/15 text-white border border-white/25 backdrop-blur-md' },
  { step: '04', title: 'Build Roadmap', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

export default function AuditHero() {
  return (
    <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'Free AI Audit' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-ethno text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#CEFB3D] mb-3">
            Discover Your Potential
          </p>
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight mb-4 [text-wrap:balance] text-white">
            Get a Free AI{' '}
            <span className="font-kage text-[#CEFB3D]">Automation Audit</span>
          </h1>
          <p className="text-base sm:text-lg text-sky-50/90 leading-relaxed max-w-2xl mx-auto mb-8">
            We review your current workflows, pinpoint manual bottlenecks, and highlight the exact automations that save hours and increase conversions.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto">
          {auditSteps.map((item) => (
            <div key={item.step} className={`rounded-3xl p-4 text-center shadow-sm ${item.bg}`}>
              <div className="font-krisha text-2xl font-bold tabular-nums opacity-85 mb-0.5">{item.step}</div>
              <div className="font-motor text-xs sm:text-sm font-bold">{item.title}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
