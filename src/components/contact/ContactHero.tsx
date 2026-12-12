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
          <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-black uppercase leading-[0.9] tracking-tight mb-4 [text-wrap:balance] text-white">
            Automate Anything{' '}
            <span className="font-kage lowercase italic text-[#CEFB3D]">with Floraxen Labs</span>
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-sky-50/95 leading-relaxed max-w-2xl mx-auto">
            Have a repetitive workflow you want automated, or looking for websites, social media, and branding? Message us directly for honest guidance and clear next steps.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
