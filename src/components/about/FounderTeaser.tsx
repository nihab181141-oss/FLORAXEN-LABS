import { motion } from 'motion/react';
import { ArrowRight, User } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FounderTeaser() {
  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="bento-tile bg-sky-50/90 border border-sky-200/80 p-7 sm:p-9 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center shrink-0 shadow-sm">
            <User className="w-8 h-8" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-extrabold tracking-[0.14em] text-[#0284C7] uppercase mb-1">
              Behind Floraxen Labs
            </p>
            <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide text-heading mb-1.5">
              Nihab Al Mahjabin, Founder
            </h3>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Driven by a vision to help businesses grow smarter through AI automation and intelligent digital systems.
            </p>
          </div>
          <Link
            to="/founder"
            className="shrink-0 inline-flex items-center justify-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-6 py-3 rounded-full text-sm font-extrabold transition-all shadow-sm whitespace-nowrap min-h-[44px]"
          >
            <span>Meet the Founder</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
