import { motion } from 'motion/react';
import { ArrowRight, MessageSquare, Zap, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';

const roiCards = [
  { icon: MessageSquare, label: 'Messages Handled', val: '12,450', style: 'bg-white text-heading' },
  { icon: Zap, label: 'Hours Saved', val: '320+', style: 'bg-[#CEFB3D] text-heading' },
  { icon: Target, label: 'Leads Captured', val: '415', style: 'bg-[#075985] text-white border border-sky-300/25' },
];

export default function PricingHero() {
  return (
    <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'Pricing' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase leading-[0.98] sm:leading-[0.94] tracking-tight mb-4 [text-wrap:balance] text-white max-w-4xl mx-auto">
            AI Automation &amp; Agency{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
              pricing
            </span>
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium leading-relaxed max-w-2xl mx-auto mb-7">
            Exclusive Early Client rates for custom AI automation, 24/7 omnichannel bots, websites, social growth, and brand identity — built so every workflow pays for itself in reclaimed hours.
          </p>

          <div className="flex flex-wrap justify-center items-center gap-3.5 mb-9">
            <Link
              to="/book"
              className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all min-h-[44px]"
            >
              <span>Book Free Consultation</span>
              <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all min-h-[44px]"
            >
              Request a Custom Quote
            </Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 max-w-4xl mx-auto">
          {roiCards.map((stat) => {
            const Icon = stat.icon;
            const isDark = stat.style.includes('text-white');
            return (
              <div key={stat.label} className={`min-w-0 rounded-3xl p-4 sm:p-5 flex items-center gap-3.5 text-left shadow-sm ${stat.style}`}>
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    isDark ? 'bg-white/15 text-[#CEFB3D]' : 'bg-[#E0F2FE] text-[#0284C7]'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="font-sugo text-3xl font-black tabular-nums leading-[0.98] mb-0.5 break-words">{stat.val}</div>
                  <div className="text-xs font-bold opacity-85 leading-snug">{stat.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
