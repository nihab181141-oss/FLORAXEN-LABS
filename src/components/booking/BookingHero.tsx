import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function BookingHero() {
  return (
    <section className="relative pt-28 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-surface-secondary text-heading border-b border-border">
      <div aria-hidden="true" className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[140px] -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div className="flex justify-center mb-8">
          <Breadcrumbs items={[{ label: 'Book Consultation' }]} />
        </div>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-primary font-semibold tracking-wider uppercase mb-4">Let's Talk Strategy</p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6">
            Book Your Free Consultation
          </h1>
          <p className="text-lg md:text-xl text-body leading-relaxed max-w-2xl mx-auto">
            Ready to scale your operations with AI? Schedule a discovery call with our experts to map out your automation strategy.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
