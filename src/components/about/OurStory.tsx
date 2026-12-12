import { motion } from 'motion/react';

const storyEvents = [
  {
    step: '01 · The Problem',
    title: 'Drowning in Manual Work',
    desc: 'Businesses were spending countless hours answering the same questions, updating spreadsheets, and chasing inbound leads.',
    cls: 'bg-white border-slate-200/80 text-[#000000]',
  },
  {
    step: '02 · The Insight',
    title: 'AI Became Practical',
    desc: 'Modern language models and workflow orchestration made reliable automation accessible for growing businesses of every size.',
    cls: 'bg-sky-50 border-sky-200/70 text-[#000000]',
  },
  {
    step: '03 · The Founding',
    title: 'Floraxen Labs Was Born',
    desc: 'We launched Floraxen Labs as an AI automation agency built to automate anything repetitive while supporting clients with web, social, and branding.',
    cls: 'bg-[#ECFCCB] border-lime-300/80 text-[#000000]',
  },
  {
    step: '04 · The Future',
    title: 'Automate Anything at Scale',
    desc: 'Our goal is simple: turn every manual workflow across sales, support, and ops into intelligent AI systems running cleanly 24/7.',
    cls: 'bg-[#075985] border-sky-900 text-white',
    dark: true,
  },
];

export default function OurStory() {
  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading mb-2 leading-[0.9]">
            Our <span className="font-kage lowercase italic text-[#0284C7]">story</span>
          </h2>
          <p className="text-sm sm:text-base text-body">How we started and where we are building next.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {storyEvents.map((event, idx) => (
            <motion.div
              key={event.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className={`bento-tile p-6 sm:p-7 ${event.cls}`}
            >
              <div className={`text-xs font-bold uppercase tracking-wider mb-2 ${event.dark ? 'text-[#CEFB3D]' : 'text-primary'}`}>
                {event.step}
              </div>
              <h3 className={`font-krisha text-2xl tracking-wide mb-2 ${event.dark ? 'text-white' : 'text-heading'}`}>
                {event.title}
              </h3>
              <p className={`text-sm leading-relaxed ${event.dark ? 'text-sky-100' : 'text-body'}`}>
                {event.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
