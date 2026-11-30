import { motion } from 'motion/react';

const focusAreas = [
  'Digital experiences',
  'Business automation',
  'AI systems',
  'Websites',
  'CRM systems',
  'Digital infrastructure',
];

export default function FounderIntro() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-5xl font-bold text-heading tracking-tight mb-8">
            Building More Than Websites
          </h2>
          <p className="text-lg md:text-xl text-body leading-relaxed mb-10 max-w-2xl mx-auto">
            Floraxen Labs isn't just about building websites. It's about the digital experiences, automation, and infrastructure businesses need to actually run — the systems behind the website, not just the website itself.
          </p>

          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {focusAreas.map((area) => (
              <span
                key={area}
                className="px-4 py-2 rounded-full bg-surface-secondary border border-border text-sm font-semibold text-heading"
              >
                {area}
              </span>
            ))}
          </div>

          <p className="text-2xl md:text-3xl font-bold text-heading tracking-tight">
            Build <span className="text-primary">→</span> Automate <span className="text-primary">→</span> Scale
          </p>
        </motion.div>
      </div>
    </section>
  );
}
