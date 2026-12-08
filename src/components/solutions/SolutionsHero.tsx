import { motion } from 'motion/react';
import { Headphones, TrendingUp, Building2 } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';

const pillars = [
  { icon: Headphones, title: 'Customer Support AI', stat: '80% fewer tickets', bg: 'bg-white text-heading' },
  { icon: TrendingUp, title: 'Sales & CRM Pipelines', stat: '< 2s response', bg: 'bg-[#CEFB3D] text-heading' },
  { icon: Building2, title: 'Enterprise Workflows', stat: 'Full-stack orchestration', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

export default function SolutionsHero() {
  return (
    <section className="relative pt-24 pb-11 sm:pt-28 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'Solutions' }]} light className="mb-4" />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase leading-[0.9] tracking-tight mb-3.5 [text-wrap:balance] text-white max-w-4xl mx-auto">
            AI Solutions Tailored{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
              to your business
            </span>
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium leading-relaxed max-w-2xl mx-auto mb-8">
            Generic software forces your team to adapt. We architect custom AI workflows that connect cleanly into your current stack and deliver fast, measurable ROI.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-4xl mx-auto">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            const isDark = pillar.bg.includes('text-white');
            return (
              <div key={pillar.title} className={`rounded-3xl p-4 flex items-center gap-3.5 text-left shadow-sm ${pillar.bg}`}>
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    isDark ? 'bg-white/15 text-[#CEFB3D]' : 'bg-[#E0F2FE] text-[#0284C7]'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="font-krisha text-xl tracking-wide leading-none mb-0.5 truncate">{pillar.title}</div>
                  <div className="text-xs font-bold opacity-80">{pillar.stat}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
