import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Bot, Calendar, Mail, MessageCircle, ShieldCheck, Users, Workflow, Zap } from 'lucide-react';

const services = [
  {
    num: '01',
    icon: Bot,
    title: 'AI Chatbots & Concierges',
    desc: 'Turn website visitors into qualified leads and booked calls around the clock — trained directly on your offers and FAQs.',
    span: 'lg:col-span-6',
    tileCls: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-[#0284C7]/30 text-white',
    iconCls: 'bg-[#CEFB3D] text-heading',
    light: true,
  },
  {
    num: '02',
    icon: MessageCircle,
    title: 'WhatsApp & Social DMs',
    desc: 'Never leave a buyer waiting. Automate instant replies, lead qualification, and bookings right inside WhatsApp, IG, and Messenger.',
    span: 'lg:col-span-3',
    tileCls: 'bg-[#CEFB3D] border-lime-400 text-heading',
    iconCls: 'bg-[#075985] text-[#CEFB3D]',
    light: false,
  },
  {
    num: '03',
    icon: Users,
    title: 'CRM & Pipeline Sync',
    desc: 'Eliminate lost deals and manual data entry. Every inquiry, stage update, and team reminder stays cleanly organized.',
    span: 'lg:col-span-3',
    tileCls: 'bg-white border-slate-200/90 text-heading',
    iconCls: 'bg-[#E0F2FE] text-[#0284C7]',
    light: false,
  },
  {
    num: '04',
    icon: Workflow,
    title: 'Workflow Automation',
    desc: 'Reclaim hours every week by connecting your forms, spreadsheets, and internal tools so handoffs happen automatically.',
    span: 'lg:col-span-4',
    tileCls: 'bg-white border-slate-200/90 text-heading',
    iconCls: 'bg-[#E0F2FE] text-[#0284C7]',
    light: false,
  },
  {
    num: '05',
    icon: Mail,
    title: 'Email & Lead Nurturing',
    desc: 'Convert hesitant prospects into paying clients with timely, automated follow-ups triggered by real customer actions.',
    span: 'lg:col-span-4',
    tileCls: 'bg-[#E0F2FE] border-sky-200 text-heading',
    iconCls: 'bg-[#0284C7] text-white',
    light: false,
  },
  {
    num: '06',
    icon: Calendar,
    title: 'Custom Web & Booking',
    desc: 'Elevate your brand with a fast, high-converting website built to showcase authority and book appointments effortlessly.',
    span: 'lg:col-span-4',
    tileCls: 'bg-[#075985] border-[#075985] text-white',
    iconCls: 'bg-[#CEFB3D] text-heading',
    light: true,
  },
];

const foundationNotes = [
  { icon: Zap, label: '7–14 day live deployment' },
  { icon: ShieldCheck, label: 'Enterprise-grade data security' },
  { icon: Workflow, label: 'Integrates cleanly with your current tools' },
];

export default function ServicesPreview() {
  return (
    <section id="services" className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-5">
          <div className="max-w-2xl text-center md:text-left mx-auto md:mx-0">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-3 leading-[0.98] sm:leading-[0.95] [text-wrap:balance]">
              Core AI &amp; Web{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">capabilities</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium leading-relaxed">
              Practical digital systems engineered to save hours, elevate customer trust, and grow revenue without extra overhead.
            </p>
          </div>
          <Link
            to="/services"
            className="mx-auto md:mx-0 inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-sm hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <span>Explore Our Services</span>
            <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 sm:gap-6">
          {services.map((service, idx) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.25, delay: idx * 0.025 }}
                className={`${service.span} bento-tile group p-6 sm:p-7 flex flex-col justify-between ${service.tileCls}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${service.iconCls}`}>
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className={`font-sugo tabular-nums text-3xl font-black leading-none ${service.light ? 'text-white/40' : 'text-heading/20'}`}>
                      {service.num}
                    </span>
                  </div>
                  <h3 className={`font-krisha text-2xl sm:text-[1.65rem] tracking-wide leading-[1.15] mb-2 break-words ${service.light ? 'text-white' : 'text-heading'}`}>
                    {service.title}
                  </h3>
                  <p className={`text-sm leading-relaxed ${service.light ? 'text-sky-50/90' : 'text-body font-medium'}`}>
                    {service.desc}
                  </p>
                </div>

                <Link
                  to="/services"
                  className={`mt-5 inline-flex items-center gap-1.5 text-sm font-bold ${
                    service.light ? 'text-[#CEFB3D] hover:text-white' : 'text-heading hover:text-[#0284C7]'
                  } transition-colors min-h-[40px]`}
                >
                  <span>Learn more</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Clean Single-Row Foundation Guarantees */}
        <div className="mt-8 flex flex-wrap items-center justify-center md:justify-between gap-4 pt-6 border-t border-slate-200/70 text-xs sm:text-sm font-bold text-heading">
          {foundationNotes.map((note) => {
            const Icon = note.icon;
            return (
              <div key={note.label} className="inline-flex items-center gap-2">
                <Icon className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>{note.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
