import { motion } from 'motion/react';

const beliefs = [
  { text: 'I believe small businesses deserve great technology.', style: 'bg-white/95 text-[#000000]' },
  { text: 'I believe automation should give people their time back.', style: 'bg-[#CEFB3D] text-[#000000]' },
  { text: 'I believe great digital products should feel simple.', style: 'bg-white/15 text-white border border-white/25 backdrop-blur-md' },
  { text: "I believe you don't need a massive team to build something meaningful.", style: 'bg-[#075985] text-white border border-sky-300/20' },
  { text: 'I believe technology should create leverage.', style: 'bg-white/95 text-[#000000] sm:col-span-2' },
];

export default function FounderBeliefs() {
  return (
    <section className="py-12 sm:py-16 sky-hero-compact text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="font-sugo text-center text-3xl sm:text-5xl font-black uppercase text-white leading-[0.9] mb-7"
        >
          What I <span className="font-kage lowercase italic text-[#CEFB3D]">believe</span>
        </motion.h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {beliefs.map((belief, idx) => (
            <motion.div
              key={belief.text}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className={`p-6 sm:p-7 rounded-3xl shadow-sm flex items-center justify-center text-center bento-tile ${belief.style}`}
            >
              <p className="font-krisha text-xl sm:text-2xl tracking-wide leading-tight [text-wrap:balance]">
                {belief.text}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
