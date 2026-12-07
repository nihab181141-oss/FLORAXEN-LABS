import { motion } from 'motion/react';

export default function FounderStatement() {
  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[32px] bg-gradient-to-br from-[#0284C7] via-[#075985] to-[#075985] p-8 sm:p-14 text-center text-white shadow-lg border border-sky-400/25">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="font-sugo text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-[0.95] [text-wrap:balance]"
          >
            Don&apos;t just build a business that works.
            <br />
            <span className="font-kage lowercase italic text-[#CEFB3D]">
              build a system that keeps working.
            </span>
          </motion.h2>
        </div>
      </div>
    </section>
  );
}
