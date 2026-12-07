import { motion } from 'motion/react';

const focusAreas = [
  'Digital experiences',
  'Business automation',
  'AI systems',
  'Websites',
  'CRM systems',
  'Digital infrastructure',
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
            Building More Than{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">websites</span>
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-body leading-relaxed mb-7 max-w-2xl mx-auto">
            Floraxen Labs isn&apos;t just about building websites. It&apos;s about the digital experiences, automation, and infrastructure businesses need to actually run — the systems behind the website, not just the website itself.
          </p>

          <div className="flex flex-wrap justify-center gap-2.5 mb-8">
            {focusAreas.map((area) => (
              <span
                key={area}
                className="px-4 py-2 rounded-full bg-sky-50 border border-sky-200/80 text-xs sm:text-sm font-bold text-heading"
              >
                {area}
              </span>
            ))}
          </div>

          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-[#ECFCCB] border border-lime-300/80 text-[#000000]">
            <span className="font-krisha text-lg sm:text-xl tracking-wide">Build</span>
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
