import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';

const heroHighlights = [
  { value: '25+', label: 'Automation Services', bg: 'bg-white text-heading' },
  { value: '48h', label: 'Prototype Delivery', bg: 'bg-[#CEFB3D] text-heading' },
  { value: '99.9%', label: 'System Uptime', bg: 'bg-[#E0F2FE] text-heading' },
  { value: '24/7', label: 'AI Operations', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

export default function ServicesHero() {
  return (
    <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'Services' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase leading-[0.98] sm:leading-[0.94] tracking-tight mb-4 [text-wrap:balance] text-white max-w-4xl mx-auto">
            AI Automation Services{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
              automate anything
            </span>
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium mb-7 leading-relaxed max-w-2xl mx-auto">
            We automate anything repetitive in your business — AI agents, WhatsApp &amp; social DMs, CRM pipelines, and bespoke workflows — alongside conversion-ready websites, social growth, and brand identity.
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
              to="/solutions"
              className="inline-flex items-center justify-center bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all min-h-[44px]"
            >
              Explore Our Solutions
            </Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
          {heroHighlights.map((item) => (
            <div key={item.label} className={`min-w-0 rounded-3xl p-4 sm:p-5 text-center shadow-sm ${item.bg}`}>
              <div className="font-sugo text-xl sm:text-2xl lg:text-3xl font-black tabular-nums leading-[1.02] break-words mb-1.5">
                {item.value}
              </div>
              <div className="text-[11px] sm:text-xs font-bold opacity-85 leading-snug">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
