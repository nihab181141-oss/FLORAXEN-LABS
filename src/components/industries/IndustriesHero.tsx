import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function IndustriesHero() {
  return (
    <section className="relative pt-28 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-surface text-heading">
      <div aria-hidden="true" className="hidden md:block absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[140px] -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <Breadcrumbs items={[{ label: 'Industries' }]} className="mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            <p className="text-primary font-semibold tracking-wider uppercase mb-4">Specialized Focus</p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6 [text-wrap:balance]">
              AI Automation for Every Industry
            </h1>
            <p className="text-lg md:text-xl text-body leading-relaxed max-w-2xl mx-auto lg:mx-0">
              From healthcare to real estate, Floraxen Labs builds intelligent automation solutions tailored to the unique operational demands of your sector.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5 flex justify-center"
          >
            <img
              src="/assets/aistudio/Online_world-cuate_fcf422fa.svg"
              alt="Businesses connected with customers across industries worldwide"
              width={500}
              height={400}
              loading="eager"
              decoding="async"
              className="w-full max-w-md h-auto"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
