import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function BlogHero() {
  return (
    <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <Breadcrumbs items={[{ label: 'Blog' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-ethno text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#CEFB3D] mb-3">
            Journal &amp; Guides
          </p>
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight mb-4 [text-wrap:balance] text-white">
            Insights, Guides &amp;{' '}
            <span className="font-kage text-[#CEFB3D]">AI Trends</span>
          </h1>
          <p className="text-base sm:text-lg text-sky-50/90 leading-relaxed max-w-2xl mx-auto">
            Practical playbooks on AI automation, customer operations, web systems, and measurable business growth.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
