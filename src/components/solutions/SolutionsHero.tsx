import { motion } from 'motion/react';
import { Headphones, TrendingUp, Building2 } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';

const pillars = [
  { icon: Headphones, title: 'Customer Support AI', stat: '80% fewer tickets', bg: 'bg-white/95 text-[#000000]' },
  { icon: TrendingUp, title: 'Sales & CRM Pipelines', stat: '< 2s response', bg: 'bg-[#CEFB3D] text-[#000000]' },
  { icon: Building2, title: 'Enterprise Workflows', stat: 'Full-stack orchestration', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

export default function SolutionsHero() {
  return (
    <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'Solutions' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-ethno text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#CEFB3D] mb-3">
            Custom Systems
          </p>
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight mb-4 [text-wrap:balance] text-white">
            AI Solutions Tailored{' '}
            <span className="font-kage text-[#CEFB3D]">to Your Business</span>
          </h1>
          <p className="text-base sm:text-lg text-sky-50/90 leading-relaxed max-w-2xl mx-auto mb-8">
            Every business operates differently. We engineer custom AI architectures that plug cleanly into your existing tools and accelerate measurable outcomes.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-4xl mx-auto">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className={`rounded-3xl p-4 flex items-center gap-3 text-left shadow-sm ${pillar.bg}`}>
                <div className="w-10 h-10 rounded-2xl bg-sky-500/15 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-motor text-sm font-bold leading-tight">{pillar.title}</div>
                  <div className="text-xs opacity-80">{pillar.stat}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
