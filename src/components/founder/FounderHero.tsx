import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function FounderHero() {
  return (
    <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'About', to: '/about' }, { label: 'Founder' }]} light className="mb-5" />

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="font-ethno text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#CEFB3D] mb-3"
        >
          Meet the Founder
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="font-sugo text-5xl sm:text-6xl md:text-7xl font-bold text-white tracking-tight leading-[0.98] mb-3 [text-wrap:balance]"
        >
          Nihab Al <span className="font-kage text-[#CEFB3D]">Mahjabin</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="font-motor text-lg sm:text-xl text-sky-100 mb-4"
        >
          Founder of Floraxen Labs
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.24 }}
          className="text-base sm:text-lg text-sky-50/90 leading-relaxed max-w-2xl mx-auto mb-7"
        >
          Nihab Al Mahjabin is building Floraxen Labs around modern websites, AI, and practical automation systems that help businesses operate and scale efficiently.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Link
            to="/book"
            className="inline-flex items-center justify-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-7 py-3.5 rounded-full font-motor text-sm tracking-wide transition-all shadow-lg hover:-translate-y-0.5 whitespace-nowrap"
          >
            Schedule Consultation
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
