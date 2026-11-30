import { motion } from 'motion/react';

export default function FounderBeyond() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold text-heading tracking-tight mb-6">
            Beyond The Business
          </h2>
          <p className="text-lg text-body leading-relaxed">
            Outside of Floraxen Labs, the same mindset carries over — learning constantly, building things to understand them, and staying curious about where technology and AI are headed next. Continuous improvement isn't just a company principle; it's how I approach everything.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
