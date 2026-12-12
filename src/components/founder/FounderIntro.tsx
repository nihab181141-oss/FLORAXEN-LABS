import { motion } from 'motion/react';

const focusAreas = [
  'Custom AI Automation',
  '24/7 AI Agents & Chatbots',
  'Omnichannel DM Workflows',
  'CRM & Business Software',
  'Conversion Websites',
  'Brand & Social Growth',
];

export default function FounderIntro() {
  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
        >
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9] mb-5">
            AI Automation First, Full{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">digital systems</span>
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-body leading-relaxed mb-7 max-w-2xl mx-auto">
            At Floraxen Labs, AI automation is the core business — if your team repeats a task, we can automate it. Alongside custom AI agents and workflows, we craft the websites, CRMs, social marketing, and brand identity behind your growth.
          </p>

          <p className="text-xs sm:text-sm font-bold text-heading mb-8 leading-relaxed">
            {focusAreas.join('  ·  ')}
          </p>

          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-[#ECFCCB] border border-lime-300/80 text-[#000000]">
            <span className="font-krisha text-lg sm:text-xl tracking-wide">Audit</span>
            <span className="text-[#0284C7] font-black">&rarr;</span>
            <span className="font-krisha text-lg sm:text-xl tracking-wide">Automate</span>
            <span className="text-[#0284C7] font-black">&rarr;</span>
            <span className="font-krisha text-lg sm:text-xl tracking-wide">Scale</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
