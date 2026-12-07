import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function ContactHero() {
  return (
    <section className="relative pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <Breadcrumbs items={[{ label: 'Contact' }]} light className="mb-5" />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-ethno text-[11px] sm:text-xs font-semibold tracking-[0.22em] uppercase text-[#CEFB3D] mb-3">
            Get In Touch
          </p>
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-tight mb-4 [text-wrap:balance] text-white">
            Let&apos;s Build Something{' '}
            <span className="font-kage text-[#CEFB3D]">Intelligent Together</span>
          </h1>
          <p className="text-base sm:text-lg text-sky-50/90 leading-relaxed max-w-2xl mx-auto">
            Whether you need AI automation, a custom web system, or practical advice, our team is ready to help you scale cleanly.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
