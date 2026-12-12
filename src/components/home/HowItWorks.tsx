import { motion } from 'motion/react';

const phases = [
  {
    num: '01',
    title: 'Audit Anything Manual',
    desc: 'Tell us what slows your team down. We map every repetitive task, lead leak, and manual handoff into an ROI-first AI automation plan.',
    items: ['Free AI Strategy Call', 'Workflow & Stack Audit'],
    cls: 'bg-white border-slate-200/90 text-heading',
    numCls: 'text-[#0284C7]',
  },
  {
    num: '02',
    title: 'Build Custom AI & Systems',
    desc: 'We engineer your AI agents, omnichannel bots, API automations, and connected web or CRM tools — tested end-to-end before launch.',
    items: ['Bespoke AI Architecture', 'End-to-End QA Testing'],
    cls: 'bg-[#CEFB3D] border-lime-400 text-heading',
    numCls: 'text-heading',
  },
  {
    num: '03',
    title: 'Launch 24/7 Automation',
    desc: 'Go live within 7–14 days with zero disruption, backed by continuous monitoring and proactive optimization as you grow.',
    items: ['Seamless Deployment', 'Dedicated Ongoing Care'],
    cls: 'bg-[#075985] border-[#075985] text-white',
    numCls: 'text-[#CEFB3D]',
    dark: true,
  },
];

export default function HowItWorks() {
  return (
    <section className="py-14 sm:py-20 bg-[#F4F9FD] border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-3 leading-[0.98] sm:leading-[0.95] [text-wrap:balance]">
            From Manual Work to{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">live automation</span>
          </h2>
          <p className="text-sm sm:text-base text-body font-medium leading-relaxed">
            A done-for-you three-stage rollout engineered to automate anything repetitive without disrupting your daily operations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {phases.map((phase, idx) => (
            <motion.div
              key={phase.num}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.22, delay: idx * 0.03 }}
              className={`bento-tile p-6 sm:p-8 flex flex-col justify-between ${phase.cls}`}
            >
              <div className="min-w-0">
                <div className={`font-sugo tabular-nums text-5xl sm:text-6xl font-black leading-[0.94] mb-4 ${phase.numCls}`}>
                  {phase.num}
                </div>
                <h3 className={`font-krisha text-2xl sm:text-3xl tracking-wide leading-[1.15] mb-2.5 ${phase.dark ? 'text-white' : 'text-heading'}`}>
                  {phase.title}
                </h3>
                <p className={`text-sm leading-relaxed mb-6 ${phase.dark ? 'text-sky-100/90' : 'text-body font-medium'}`}>
                  {phase.desc}
                </p>
              </div>
              <div className={`pt-4 border-t text-xs font-bold ${phase.dark ? 'border-white/15 text-[#CEFB3D]' : 'border-heading/10 text-heading'}`}>
                {phase.items.join(' · ')}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
