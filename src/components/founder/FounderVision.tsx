import { motion } from 'motion/react';

export default function FounderVision() {
  return (
    <section className="py-12 sm:py-16 bg-sky-50/80 border-y border-sky-200/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
        >
          <p className="text-xs font-extrabold tracking-[0.16em] text-[#0284C7] uppercase mb-3">
            Where I&apos;m Going
          </p>
          <h2 className="font-sugo text-2xl sm:text-4xl lg:text-5xl font-black uppercase text-heading tracking-tight leading-[0.98] [text-wrap:balance]">
            Building practical technology, AI systems, and automation that let businesses operate with less unnecessary complexity — and stay accessible as they grow.
          </h2>
        </motion.div>
      </div>
    </section>
  );
}
