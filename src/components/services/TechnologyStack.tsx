import { motion } from 'motion/react';
import { Network } from 'lucide-react';

const technologies = [
  'OpenAI', 'Anthropic', 'Gemini', 'WhatsApp API', 'Gmail', 'Google Workspace', 
  'Google Sheets', 'Google Calendar', 'Facebook Graph', 'Instagram Graph', 
  'Zapier', 'n8n', 'Make', 'Firebase', 'Custom APIs', 'CRM Platforms'
];

export default function TechnologyStack() {
  return (
    <section className="py-24 bg-surface overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-surface-secondary text-heading mb-8">
          <Network className="w-8 h-8" />
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-heading mb-6">
          Powered by Industry-Leading Technology
        </h2>
        <p className="text-lg text-body mb-16 max-w-2xl mx-auto">
          We build on top of the world's most powerful AI models and automation platforms to deliver robust, enterprise-grade solutions. 
          <br/><br/>
          <span className="font-semibold text-primary">We integrate with your existing tools whenever possible.</span>
        </p>

        <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
          {technologies.map((tech, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="px-6 py-3 bg-surface border border-border rounded-full shadow-sm text-sm font-semibold text-heading hover:border-primary/50 hover:shadow-md transition-all cursor-default"
            >
              {tech}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
