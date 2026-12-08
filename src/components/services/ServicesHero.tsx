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
    <section className="relative pt-24 pb-11 sm:pt-28 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'Services' }]} light className="mb-4" />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase leading-[0.9] tracking-tight mb-3.5 [text-wrap:balance] text-white max-w-4xl mx-auto">
            AI Automation Services{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
              built to scale
            </span>
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium mb-6 leading-relaxed max-w-2xl mx-auto">
            Stop losing leads and payroll hours to manual tasks. We design, engineer, and deploy reliable websites and AI systems built for measurable business growth.
          </p>

          <div className="flex flex-wrap justify-center items-center gap-3 mb-8">
            <Link
              to="/book"
              className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[44px]"
            >
              <span>Book Free Consultation</span>
              <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
            <Link
              to="/solutions"
              className="inline-flex items-center justify-center bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[44px]"
            >
              Explore Our Solutions
            </Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 max-w-4xl mx-auto">
          {heroHighlights.map((item) => (
            <div key={item.label} className={`min-w-0 rounded-3xl px-3 py-3.5 sm:px-4 sm:py-4 text-center shadow-sm ${item.bg}`}>
              <div className="font-sugo text-2xl sm:text-4xl font-black tabular-nums leading-[0.9] mb-1">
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
