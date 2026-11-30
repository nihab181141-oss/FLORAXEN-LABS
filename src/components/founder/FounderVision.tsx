import { motion } from 'motion/react';

export default function FounderVision() {
  return (
    <section className="py-24 lg:py-32 bg-surface-secondary">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-sm font-semibold tracking-widest text-primary uppercase mb-6">Where I'm Going</p>
          <h2 className="text-3xl md:text-5xl font-bold text-heading tracking-tight leading-tight [text-wrap:balance]">
            Building practical technology, AI systems, and automation that let businesses operate with less unnecessary complexity — and doing it in a way that stays accessible as it grows.
          </h2>
        </motion.div>
      </div>
    </section>
  );
}
