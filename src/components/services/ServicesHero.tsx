import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';

const heroHighlights = [
  { value: '25+', label: 'Automation Services', bg: 'bg-white/95 text-[#000000]' },
  { value: '48h', label: 'Prototype Delivery', bg: 'bg-[#CEFB3D] text-[#000000]' },
  { value: '99.9%', label: 'System Uptime', bg: 'bg-white/15 text-white border border-white/25 backdrop-blur-md' },
  { value: '24/7', label: 'AI Operations', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

export default function ServicesHero() {
  return (
    <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'Services' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-ethno text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#CEFB3D] mb-3">
            Our Expertise
          </p>
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight mb-4 [text-wrap:balance] text-white">
            AI Automation Services{' '}
            <span className="font-kage text-[#CEFB3D]">Built to Scale</span>
          </h1>
          <p className="text-base sm:text-lg text-sky-50/90 mb-7 leading-relaxed max-w-2xl mx-auto">
            We design, engineer, and deploy intelligent systems across operations, customer support, sales, websites, and internal workflows.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mb-9">
            <Link
              to="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-7 py-3.5 rounded-full font-motor text-sm tracking-wide transition-all shadow-lg hover:-translate-y-0.5 whitespace-nowrap"
            >
              Book a Free Consultation
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/solutions"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-md px-7 py-3.5 rounded-full font-motor text-sm tracking-wide transition-all whitespace-nowrap"
            >
              Explore Solutions
            </Link>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-4xl mx-auto">
          {heroHighlights.map((item) => (
            <div key={item.label} className={`rounded-3xl px-4 py-3.5 text-center shadow-sm ${item.bg}`}>
              <div className="font-krisha text-2xl sm:text-3xl font-bold tabular-nums leading-none mb-1">
                {item.value}
              </div>
              <div className="text-xs font-semibold opacity-85">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
