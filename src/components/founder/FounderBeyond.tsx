import { motion } from 'motion/react';

export default function FounderBeyond() {
  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9] mb-4">
            Beyond The <span className="font-kage lowercase italic text-[#0284C7]">business</span>
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-body leading-relaxed">
            Outside of Floraxen Labs, the same mindset carries over — learning constantly, building things to understand them, and staying curious about where technology and AI are headed next. Continuous improvement isn&apos;t just a company principle; it&apos;s how I approach everything.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
