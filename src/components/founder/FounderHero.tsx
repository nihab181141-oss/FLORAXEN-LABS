import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function FounderHero() {
  return (
    <section className="relative pt-28 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-surface-secondary border-b border-border">
      <div aria-hidden="true" className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-primary/10 rounded-full blur-[140px] -z-10" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <div className="flex justify-center mb-8">
          <Breadcrumbs items={[{ label: 'About', to: '/about' }, { label: 'Founder' }]} />
        </div>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-primary font-semibold tracking-[0.2em] uppercase mb-8 text-sm"
        >
          Meet the Founder
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-heading tracking-tight leading-[1.05] mb-6 [text-wrap:balance]"
        >
          Nihab Al Mahjabin
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-xl sm:text-2xl text-primary font-semibold mb-8"
        >
          Founder of Floraxen Labs
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-lg text-body leading-relaxed max-w-2xl mx-auto mb-12"
        >
          Nihab Al Mahjabin is building Floraxen Labs around modern websites, AI, and automation — practical digital systems that help businesses build, operate, and scale more efficiently.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <Link
            to="/book"
            className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full text-base font-semibold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.39)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.23)] hover:-translate-y-0.5"
          >
            Schedule Consultation
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
