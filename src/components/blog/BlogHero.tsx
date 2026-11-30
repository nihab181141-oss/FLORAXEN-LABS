import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function BlogHero() {
  return (
    <section className="relative pt-28 pb-16 lg:pt-40 lg:pb-24 overflow-hidden bg-surface-secondary text-heading border-b border-border">
      <div aria-hidden="true" className="hidden md:block absolute top-0 right-1/4 w-[400px] h-[400px] bg-primary/20 rounded-full blur-[120px] -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div className="flex justify-center mb-8">
          <Breadcrumbs items={[{ label: 'Blog' }]} />
        </div>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6">
            Insights, Guides &amp; AI Trends
          </h1>
          <p className="text-lg md:text-xl text-body leading-relaxed max-w-2xl mx-auto">
            Stay ahead of the curve with our latest articles on AI automation, business growth, and productivity.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
