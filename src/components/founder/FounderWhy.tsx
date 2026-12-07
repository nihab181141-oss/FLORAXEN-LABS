import { motion } from 'motion/react';

export default function FounderWhy() {
  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="bento-tile bg-sky-50/80 border border-sky-200/80 p-7 sm:p-11 text-center"
        >
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9] mb-5">
            Why I Built{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">floraxen labs</span>
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-body leading-relaxed mb-4 max-w-2xl mx-auto">
            Many businesses need better websites, automation, and AI tools — but traditional agency solutions can be expensive, complicated, and unnecessarily slow.
          </p>
          <p className="text-sm sm:text-base md:text-lg text-heading font-semibold leading-relaxed max-w-2xl mx-auto">
            Floraxen Labs exists to make modern digital systems more accessible, efficient, practical, and scalable — for businesses that don&apos;t have an enterprise budget, not just the ones that do.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
