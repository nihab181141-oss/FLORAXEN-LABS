import { motion } from 'motion/react';

const storyEvents = [
  {
    year: 'The Problem',
    title: 'Drowning in Manual Work',
    desc: 'We noticed businesses spending countless hours on repetitive tasks—answering the same emails, managing spreadsheets, and chasing leads. Growth was limited by human bandwidth.'
  },
  {
    year: 'The Insight',
    title: 'AI is the Missing Link',
    desc: 'With the rapid advancement of Large Language Models, we realized that intelligent automation was no longer just for enterprise giants. It could be deployed for businesses of any size.'
  },
  {
    year: 'The Founding',
    title: 'Floraxen Labs was Born',
    desc: 'We created Floraxen Labs to bridge the gap between complex AI technology and practical business needs, offering custom-built systems that instantly generate ROI.'
  },
  {
    year: 'The Future',
    title: 'A Vision for 10x Operations',
    desc: 'Our long-term vision is to empower every business to operate at 10x efficiency, making human-centric AI a standard component of modern operations.'
  }
];

export default function OurStory() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">Our Story</h2>
          <p className="text-lg text-body">How we started and where we're going.</p>
        </div>

        <div className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
          {storyEvents.map((event, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active`}
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-primary text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                <div className="w-2 h-2 bg-surface rounded-full" />
              </div>
              
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-surface p-6 rounded-2xl border border-border shadow-sm">
                <div className="text-primary font-bold text-sm uppercase tracking-wider mb-1">{event.year}</div>
                <h3 className="font-bold text-heading text-xl mb-2">{event.title}</h3>
                <p className="text-body leading-relaxed">{event.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
