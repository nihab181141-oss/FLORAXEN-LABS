import { motion } from 'motion/react';

export default function FounderWhy() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-heading tracking-tight mb-10">
            Why I Built Floraxen Labs
          </h2>
          <p className="text-lg md:text-xl text-body leading-relaxed mb-6 max-w-2xl mx-auto">
            Many businesses need better websites, automation, and AI tools — but traditional agency solutions can be expensive, complicated, and unnecessarily slow.
          </p>
          <p className="text-lg md:text-xl text-heading font-medium leading-relaxed max-w-2xl mx-auto">
            Floraxen Labs exists to make modern digital systems more accessible, efficient, practical, and scalable — for businesses that don't have an enterprise budget, not just the ones that do.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
