import Seo from '@/components/Seo';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Home, MessageCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <>
      <Seo
        title="404 - Page Not Found | Floraxen Labs"
        description="The page you're looking for doesn't exist or has been moved."
        path="/404"
        noindex
      />

      <section className="min-h-[82vh] flex items-center justify-center sky-hero-compact text-white pt-24 pb-16">
        <div className="max-w-xl mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="bg-white/95 text-[#000000] rounded-[32px] p-7 sm:p-11 shadow-xl border border-white"
          >
            <div className="font-sugo text-7xl sm:text-8xl font-black text-[#0284C7] leading-none tabular-nums mb-3">
              404
            </div>
            <h1 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-[#000000] leading-[0.95] mb-3 [text-wrap:balance]">
              Oops! Page{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">not found</span>
            </h1>
            <p className="text-sm sm:text-base text-body mb-7 max-w-md mx-auto">
              The page you are looking for may have been moved, renamed, or is temporarily unavailable.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-3">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-6 py-3 rounded-full text-sm font-extrabold transition-all shadow-sm whitespace-nowrap min-h-[44px]"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                Return Home
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 bg-sky-50 hover:bg-sky-100 text-[#000000] border border-sky-200 px-6 py-3 rounded-full text-sm font-extrabold transition-all whitespace-nowrap min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                Contact Support
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
