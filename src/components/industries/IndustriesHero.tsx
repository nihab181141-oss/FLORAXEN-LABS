import { motion } from 'motion/react';

export default function IndustriesHero() {
  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-surface text-heading">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[140px] -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-primary font-semibold tracking-wider uppercase mb-4">Specialized Focus</p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6">
            AI Automation for Every Industry
          </h1>
          <p className="text-lg md:text-xl text-body leading-relaxed max-w-2xl mx-auto">
            From healthcare to real estate, Floraxen Labs builds intelligent automation solutions tailored to the unique operational demands of your sector.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
