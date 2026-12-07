import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function AboutHero() {
  return (
    <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <Breadcrumbs items={[{ label: 'About' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto"
        >
          <p className="font-ethno text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#CEFB3D] mb-3">
            Our Company
          </p>
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight mb-4 [text-wrap:balance] text-white">
            Building the Future of{' '}
            <span className="font-kage text-[#CEFB3D]">Business with AI</span>
          </h1>
          <p className="text-base sm:text-lg text-sky-50/90 mb-7 leading-relaxed max-w-2xl mx-auto">
            Floraxen Labs helps businesses eliminate repetitive work, deliver instant customer experiences, and scale faster with dependable systems.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-3">
            <Link
              to="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-7 py-3.5 rounded-full font-motor text-sm tracking-wide transition-all shadow-lg hover:-translate-y-0.5 whitespace-nowrap"
            >
              Book Free Consultation
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/services"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-md px-7 py-3.5 rounded-full font-motor text-sm tracking-wide transition-all whitespace-nowrap"
            >
              Explore Our Services
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
