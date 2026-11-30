import { motion } from 'motion/react';

const beliefs = [
  "I believe small businesses deserve great technology.",
  "I believe automation should give people their time back.",
  "I believe great digital products should feel simple.",
  "I believe you don't need a massive team to build something meaningful.",
  "I believe technology should create leverage.",
];

export default function FounderBeliefs() {
  return (
    <section className="py-24 bg-heading text-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center text-sm font-semibold tracking-[0.2em] uppercase text-white/50 mb-14"
        >
          What I Believe
        </motion.p>

        <div className="space-y-8">
          {beliefs.map((belief, idx) => (
            <motion.p
              key={belief}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="text-2xl sm:text-3xl font-medium leading-snug text-center [text-wrap:balance]"
            >
              {belief}
            </motion.p>
          ))}
        </div>
      </div>
    </section>
  );
}
