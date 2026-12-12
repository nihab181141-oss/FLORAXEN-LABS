import { motion } from 'motion/react';
import { Globe, Workflow, BrainCircuit, Database } from 'lucide-react';

const areas = [
  {
    num: '01',
    icon: Workflow,
    title: 'Custom AI Automation',
    desc: 'We can automate anything repeatable — sales, WhatsApp, email, invoices, and multi-tool workflows.',
    cardCls: 'bg-white border-sky-100 text-[#000000]',
    iconCls: 'bg-sky-100 text-[#0284C7]',
    numCls: 'text-[#0284C7]',
  },
  {
    num: '02',
    icon: BrainCircuit,
    title: 'AI Agents & Chatbots',
    desc: '24/7 omnichannel AI concierges, knowledge assistants, and digital employees trained on your business.',
    cardCls: 'bg-sky-50 border-sky-200 text-[#000000]',
    iconCls: 'bg-[#0284C7] text-white',
    numCls: 'text-[#0284C7]',
  },
  {
    num: '03',
    icon: Database,
    title: 'Business & CRM Software',
    desc: 'Custom CRM pipelines, booking portals, dashboards, and connected internal tools.',
    cardCls: 'bg-[#ECFCCB] border-lime-300/80 text-[#000000]',
    iconCls: 'bg-[#075985] text-[#CEFB3D]',
    numCls: 'text-[#075985]',
  },
  {
    num: '04',
    icon: Globe,
    title: 'Websites & Digital Brand',
    desc: 'High-converting websites, social media growth retainers, and cohesive brand identity.',
    cardCls: 'bg-[#075985] border-sky-900 text-white',
    iconCls: 'bg-[#CEFB3D] text-[#000000]',
    numCls: 'text-[#CEFB3D]',
  },
];

export default function FounderWhatIBuild() {
  return (
    <section className="py-12 sm:py-16 bg-slate-50/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="text-center mb-9"
        >
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9]">
            What I <span className="font-kage lowercase italic text-[#0284C7]">build</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {areas.map((area, idx) => {
            const isDark = area.cardCls.includes('text-white');
            return (
              <motion.div
                key={area.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className={`bento-tile p-6 sm:p-7 border flex flex-col justify-between ${area.cardCls}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${area.iconCls}`}>
                      <area.icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className={`font-sugo text-2xl font-black tabular-nums ${area.numCls}`}>
                      {area.num}
                    </span>
                  </div>
                  <h3 className="font-krisha text-xl sm:text-2xl tracking-wide mb-2">{area.title}</h3>
                  <p className={`text-sm leading-relaxed ${isDark ? 'text-sky-100/90' : 'text-body'}`}>
                    {area.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
