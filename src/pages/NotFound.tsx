import Seo from '@/components/Seo';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Home, Layers, MessageCircle, Sparkles } from 'lucide-react';

const helpfulDestinations = [
  {
    title: 'AI Services',
    desc: 'Explore 25+ custom AI agents, chatbots, and workflows.',
    to: '/services',
    icon: Sparkles,
    cls: 'bg-[#E0F2FE] border-sky-200 text-heading',
  },
  {
    title: 'Plans & Pricing',
    desc: 'Compare BDT, USD, and EUR transparent pricing tiers.',
    to: '/pricing',
    icon: Layers,
    cls: 'bg-[#CEFB3D] border-lime-400 text-heading',
  },
  {
    title: 'Book Consultation',
    desc: 'Schedule a free discovery call with our engineering team.',
    to: '/book',
    icon: Compass,
    cls: 'bg-white border-slate-200/90 text-heading',
  },
];

export default function NotFound() {
  return (
    <>
      <Seo
        title="404 - Page Not Found | Floraxen Labs"
        description="The page you're looking for doesn't exist or has been moved."
        path="/404"
        noindex
      />

      <section className="min-h-[84vh] flex items-center justify-center sky-hero-compact text-white pt-28 pb-16">
        <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="bg-white/95 text-[#000000] rounded-[28px] sm:rounded-[36px] p-6 sm:p-10 shadow-[0_20px_50px_rgba(3,105,161,0.22)] border border-white"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-[#0284C7] text-xs font-extrabold uppercase tracking-[0.14em] mb-4">
              Route Not Found
            </div>

            <div className="font-sugo text-7xl sm:text-9xl font-black text-[#0284C7] leading-[0.82] tabular-nums mb-3">
              404
            </div>

            <h1 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-[#000000] leading-[0.92] mb-3 [text-wrap:balance]">
              Oops! That route is{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">off the map</span>
            </h1>

            <p className="text-sm sm:text-base text-body font-medium mb-7 max-w-md mx-auto leading-relaxed">
              The page you requested may have moved, been renamed, or does not exist. Let&apos;s get you back to the right place.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-3 mb-8">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-6 py-3 rounded-full text-sm font-extrabold transition-all shadow-sm whitespace-nowrap min-h-[44px]"
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                Back to Home
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 bg-sky-50 hover:bg-sky-100 text-[#000000] border border-sky-200 px-6 py-3 rounded-full text-sm font-extrabold transition-all whitespace-nowrap min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                Contact Support
              </Link>
            </div>

            <div className="pt-6 border-t border-slate-200/80 text-left">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-500 text-center mb-4">
                Popular Destinations
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {helpfulDestinations.map((dest) => {
                  const Icon = dest.icon;
                  return (
                    <Link
                      key={dest.to}
                      to={dest.to}
                      className={`group min-w-0 rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between ${dest.cls}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <Icon className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                          <ArrowRight className="w-3.5 h-3.5 text-heading/60 group-hover:translate-x-0.5 transition-transform shrink-0" aria-hidden="true" />
                        </div>
                        <h2 className="font-krisha text-lg text-heading tracking-wide leading-tight mb-1">
                          {dest.title}
                        </h2>
                        <p className="text-xs text-body font-medium leading-snug">
                          {dest.desc}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
