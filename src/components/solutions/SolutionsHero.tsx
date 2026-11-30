import { motion } from 'motion/react';

export default function SolutionsHero() {
  return (
    <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-surface-secondary text-heading border-b border-border">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-[600px] bg-primary/20 rounded-full blur-[140px] -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6">
            AI Solutions Tailored to Your Business
          </h1>
          <p className="text-lg md:text-xl text-body leading-relaxed max-w-2xl mx-auto">
            Every business is unique. We design custom AI systems that fit seamlessly into your existing workflows and accelerate your goals.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
