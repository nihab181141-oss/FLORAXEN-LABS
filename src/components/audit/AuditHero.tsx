import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function AuditHero() {
  return (
    <section className="relative pt-28 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-surface-secondary text-heading border-b border-border">
      <div aria-hidden="true" className="hidden md:block absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[140px] -z-10" />
      <div aria-hidden="true" className="hidden md:block absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/20 rounded-full blur-[140px] -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <Breadcrumbs items={[{ label: 'Free AI Audit' }]} className="mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 text-center lg:text-left"
          >
            <p className="text-primary font-semibold tracking-wider uppercase mb-4">Discover Your Potential</p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6 [text-wrap:balance]">
              Get a Free AI Automation Audit
            </h1>
            <p className="text-lg md:text-xl text-body leading-relaxed max-w-xl mx-auto lg:mx-0">
              We'll analyze your current operations, identify bottlenecks, and show you exactly where AI can save you time and increase your revenue.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-6 flex justify-center"
          >
            <img
              src="/assets/aistudio/Data_extraction-bro_76953182.svg"
              alt="AI workflow audit analyzing documents and extracting operational metrics"
              width={500}
              height={400}
              loading="eager"
              decoding="async"
              className="w-full max-w-lg h-auto"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
