import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function ServicesHero() {
  return (
    <section className="relative pt-28 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-surface-secondary text-heading border-b border-border">
      {/* Background Gradients */}
      <div aria-hidden="true" className="hidden md:block absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[128px] -z-10" />
      <div aria-hidden="true" className="hidden md:block absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent/20 rounded-full blur-[128px] -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <Breadcrumbs items={[{ label: 'Services' }]} className="mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            <p className="text-primary font-semibold tracking-wider uppercase mb-4">Our Expertise</p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6 [text-wrap:balance]">
              AI Automation Services Built for Modern Businesses
            </h1>
            <p className="text-lg md:text-xl text-body mb-10 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              We help businesses automate operations, customer support, marketing, sales, and internal workflows with enterprise-grade AI.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start items-center gap-4">
              <Link
                to="/book"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.39)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.23)] hover:-translate-y-0.5 whitespace-nowrap"
              >
                Book a Free Consultation
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <Link
                to="/solutions"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-surface hover:bg-white text-heading border border-border hover:border-primary/50 px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-sm whitespace-nowrap"
              >
                Explore Solutions
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5 flex justify-center"
          >
            <img
              src="/assets/aistudio/Server-rafiki_410210a5.svg"
              alt="Cloud server automation engineer configuring scalable AI systems"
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
