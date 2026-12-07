import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function BookingHero() {
  return (
    <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <Breadcrumbs items={[{ label: 'Book Consultation' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-ethno text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#CEFB3D] mb-3">
            Let&apos;s Talk Strategy
          </p>
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight mb-4 [text-wrap:balance] text-white">
            Book Your Free{' '}
            <span className="font-kage text-[#CEFB3D]">Consultation</span>
          </h1>
          <p className="text-base sm:text-lg text-sky-50/90 leading-relaxed max-w-2xl mx-auto">
            Ready to scale your operations with AI? Pick a time with our team to map out your automation roadmap.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
