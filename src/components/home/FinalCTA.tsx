import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FinalCTA() {
  return (
    <section id="contact" className="py-24 md:py-32 text-heading relative overflow-hidden ">
      {/* Animated glowing gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[600px] bg-primary/5 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-[100px] -z-10 animate-pulse" />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight">
            Ready to Start Your AI Journey?
          </h2>
          <p className="text-xl text-body mb-10 max-w-2xl mx-auto leading-relaxed">
            Book a free consultation or request a free audit to discover how AI can save your business time and money while scaling your operations.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link
              to="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.39)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.23)] hover:-translate-y-0.5"
            >
              Book Consultation
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/audit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-surface hover:bg-surface-secondary text-heading border border-border px-8 py-4 rounded-full text-lg font-semibold transition-all hover:border-gray-300"
            >
              Get Free Audit
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
