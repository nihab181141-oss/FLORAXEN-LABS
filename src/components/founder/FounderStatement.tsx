import { motion } from 'motion/react';

export default function FounderStatement() {
  return (
    <section className="py-28 lg:py-40 bg-heading text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.15] [text-wrap:balance]"
        >
          Don't just build a business that works.
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-violet to-accent">
            Build a system that keeps working.
          </span>
        </motion.h2>
      </div>
    </section>
  );
}
