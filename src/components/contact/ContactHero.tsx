import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function ContactHero() {
  return (
    <section className="relative pt-24 pb-11 sm:pt-28 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <Breadcrumbs items={[{ label: 'Contact' }]} light className="mb-4" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <h1 className="font-sugo text-[clamp(2.25rem,5.5vw,3.85rem)] font-black uppercase leading-[0.92] tracking-tight mb-4 [text-wrap:balance] text-white">
            Work With Bangladesh&apos;s Best{' '}
            <span className="font-kage lowercase italic text-[#CEFB3D]">digital agency</span>
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-sky-50/95 leading-relaxed max-w-2xl mx-auto">
            Need a custom website, web or mobile app, e-commerce store, AI automation, or brand identity? Message us directly for honest guidance and clear next steps.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
