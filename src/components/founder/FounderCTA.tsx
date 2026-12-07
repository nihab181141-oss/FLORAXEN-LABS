import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FounderCTA() {
  return (
    <section className="py-12 sm:py-16 bg-surface border-t border-slate-200/80">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="rounded-[32px] sky-hero-compact text-white p-8 sm:p-12 text-center shadow-[0_14px_34px_rgba(30,73,99,0.16)]"
        >
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-white leading-[0.92] mb-4 [text-wrap:balance]">
            Have Something{' '}
            <span className="font-kage lowercase italic text-[#CEFB3D]">worth building?</span>
          </h2>
          <p className="text-sm sm:text-base text-sky-50/95 mb-7 max-w-xl mx-auto leading-relaxed">
            Whether you&apos;re starting a business, upgrading your digital presence, or automating daily operations, let&apos;s build something dependable.
          </p>

          <div className="flex flex-wrap justify-center items-center gap-3">
            <Link
              to="/book"
              className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold transition-all shadow-lg hover:-translate-y-0.5 whitespace-nowrap min-h-[44px]"
            >
              <span>Start a Project</span>
              <span className="w-7 h-7 rounded-full bg-[#075985] text-white flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-sky-50 text-[#000000] px-5 py-2.5 rounded-full text-sm font-extrabold transition-all shadow-md whitespace-nowrap min-h-[44px]"
            >
              Talk to Floraxen
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
