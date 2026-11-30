import { motion } from 'motion/react';
import { ArrowRight, MessageSquare, Zap, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function PricingHero() {
  return (
    <section className="relative pt-28 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-surface-secondary text-heading">
      <div aria-hidden="true" className="hidden md:block absolute top-0 right-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[140px] -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <Breadcrumbs items={[{ label: 'Pricing' }]} className="mb-8" />
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:w-1/2 text-center lg:text-left"
        >
          <p className="text-primary font-semibold tracking-wider uppercase mb-4">Plans &amp; Pricing</p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6">
            Simple, Transparent Pricing
          </h1>
          <p className="text-lg md:text-xl text-body leading-relaxed mb-10">
            One affordable setup fee, then a monthly subscription to keep your AI automation optimized, monitored, and continuously improved.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center lg:justify-start items-center gap-4">
            <Link
              to="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.39)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.23)] hover:-translate-y-0.5"
            >
              Book Free Consultation
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-surface hover:bg-surface-secondary text-heading border border-border px-8 py-4 rounded-full text-lg font-semibold transition-all"
            >
              Talk to an Expert
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="lg:w-1/2 relative w-full max-w-lg mx-auto"
        >
          <div className="bg-surface p-6 rounded-3xl border border-border shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent -z-10" />
            
            <div className="flex justify-between items-center mb-6">
              <div className="font-semibold text-heading">ROI Dashboard</div>
              <div className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">ACTIVE</div>
            </div>

            <div className="space-y-4">
              {[
                { icon: MessageSquare, label: 'Messages Handled', val: '12,450' },
                { icon: Zap, label: 'Hours Saved', val: '320' },
                { icon: Target, label: 'Leads Captured', val: '415' }
              ].map((stat, i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-surface-secondary border border-border">
                  <div className="w-10 h-10 rounded-full bg-surface flex items-center justify-center text-primary shadow-sm">
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-body font-medium">{stat.label}</div>
                    <div className="font-bold text-heading text-lg">{stat.val}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
