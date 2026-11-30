import { motion } from 'motion/react';
import { Globe, Workflow, BrainCircuit, Database } from 'lucide-react';

const areas = [
  {
    num: '01',
    icon: Globe,
    title: 'Websites',
    desc: 'Modern websites and digital experiences designed around real business needs.',
  },
  {
    num: '02',
    icon: Workflow,
    title: 'Automation',
    desc: 'Business, social media, communication, email, sales, and workflow automation.',
  },
  {
    num: '03',
    icon: BrainCircuit,
    title: 'AI Systems',
    desc: 'AI assistants, chatbots, intelligent workflows, and AI-powered business systems.',
  },
  {
    num: '04',
    icon: Database,
    title: 'Business Software',
    desc: 'Custom CRM systems, dashboards, internal tools, and digital infrastructure.',
  },
];

export default function FounderWhatIBuild() {
  return (
    <section className="py-24 bg-surface-secondary">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-heading tracking-tight">What I Build</h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {areas.map((area, idx) => (
            <motion.div
              key={area.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="bg-surface p-8 rounded-3xl border border-border shadow-sm hover:border-primary/30 transition-colors duration-300"
            >
              <p className="text-sm font-black text-gray-200 mb-4">{area.num}</p>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-5">
                <area.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-heading mb-2 tracking-tight uppercase">{area.title}</h3>
              <p className="text-sm text-body leading-relaxed">{area.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
