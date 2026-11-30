import { motion } from 'motion/react';

export default function GlobalPresence() {
  return (
    <section className="py-20 w-full bg-surface-secondary border-y border-border relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-6 text-center md:text-left space-y-4"
          >
            <p className="text-sm font-semibold tracking-widest text-primary uppercase">
              Worldwide Delivery
            </p>
            <h2 className="text-3xl font-bold text-heading [text-wrap:balance]">
              Global Remote-First Studio
            </h2>
            <p className="text-lg text-body leading-relaxed max-w-md mx-auto md:mx-0">
              We collaborate with businesses across time zones as a global remote-first studio, delivering websites and AI automation wherever your customers are.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="md:col-span-6 flex justify-center"
          >
            <img
              src="/assets/aistudio/Online_world-cuate_fcf422fa.svg"
              alt="Global remote team and connected customers around the world"
              width={500}
              height={400}
              loading="lazy"
              decoding="async"
              className="w-full max-w-sm h-auto"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
