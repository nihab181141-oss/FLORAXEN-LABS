import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function FounderHero() {
  return (
    <section className="relative pt-24 pb-11 sm:pt-28 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <Breadcrumbs items={[{ label: 'About', to: '/about' }, { label: 'Founder' }]} light className="mb-4" />

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-black uppercase text-white tracking-tight leading-[0.9] mb-3 [text-wrap:balance]"
        >
          Nihab Al <span className="font-kage lowercase italic text-[#CEFB3D]">mahjabin</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-4"
        >
          Founder of Floraxen Labs
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14 }}
          className="text-sm sm:text-base md:text-lg text-sky-50/95 leading-relaxed max-w-2xl mx-auto mb-7"
        >
          Nihab Al Mahjabin leads Floraxen Labs as an AI automation agency engineered to automate anything clients need — supported by modern websites, social growth, and brand systems.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <Link
            to="/book"
            className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold transition-all shadow-lg hover:-translate-y-0.5 whitespace-nowrap min-h-[44px]"
          >
            <span>Schedule Consultation</span>
            <span className="w-7 h-7 rounded-full bg-[#075985] text-white flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
