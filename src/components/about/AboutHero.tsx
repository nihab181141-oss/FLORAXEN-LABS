import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function AboutHero() {
  return (
    <section className="relative pt-24 pb-11 sm:pt-28 sm:pb-14 overflow-hidden sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <Breadcrumbs items={[{ label: 'About' }]} light className="mb-4" />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-4xl mx-auto"
        >
          <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase leading-[0.9] tracking-tight mb-3.5 [text-wrap:balance] text-white">
            An AI Automation Agency Built To{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
              automate anything
            </span>
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium mb-6 leading-relaxed max-w-2xl mx-auto">
            Floraxen Labs turns manual operations into reliable 24/7 AI workflows — custom agents, omnichannel bots, and CRM integrations, backed by websites, social media, and branding.
          </p>

          <div className="flex flex-wrap justify-center items-center gap-3">
            <Link
              to="/book"
              className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[44px]"
            >
              <span>Book Free Consultation</span>
              <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center justify-center bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[44px]"
            >
              Explore Our Services
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
