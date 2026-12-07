import { motion } from 'motion/react';
import { ArrowRight, MessageSquare, Zap, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';

const roiCards = [
  { icon: MessageSquare, label: 'Messages Handled', val: '12,450', style: 'bg-white/95 text-[#000000]' },
  { icon: Zap, label: 'Hours Saved', val: '320+', style: 'bg-[#CEFB3D] text-[#000000]' },
  { icon: Target, label: 'Leads Captured', val: '415', style: 'bg-[#075985] text-white border border-sky-300/25' },
];

export default function PricingHero() {
  return (
    <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'Pricing' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-ethno text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#CEFB3D] mb-3">
            Plans &amp; Pricing
          </p>
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight mb-4 [text-wrap:balance] text-white">
            Simple, Transparent{' '}
            <span className="font-kage text-[#CEFB3D]">Pricing</span>
          </h1>
          <p className="text-base sm:text-lg text-sky-50/90 leading-relaxed max-w-2xl mx-auto mb-7">
            Clear setup pricing paired with ongoing optimization so your websites and AI automation stay fast, reliable, and profitable.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mb-9">
            <Link
              to="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-7 py-3.5 rounded-full font-motor text-sm tracking-wide transition-all shadow-lg hover:-translate-y-0.5 whitespace-nowrap"
            >
              Book Free Consultation
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-md px-7 py-3.5 rounded-full font-motor text-sm tracking-wide transition-all whitespace-nowrap"
            >
              Talk to an Expert
            </Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-4xl mx-auto">
          {roiCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={`rounded-3xl p-4 flex items-center gap-3 text-left shadow-sm ${stat.style}`}>
                <div className="w-11 h-11 rounded-2xl bg-sky-500/15 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-krisha text-2xl font-bold tabular-nums leading-none mb-1">{stat.val}</div>
                  <div className="text-xs font-semibold opacity-85">{stat.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
