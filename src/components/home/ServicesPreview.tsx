import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Bot, Cpu, Globe, Layers, MessageCircle, ShieldCheck, Smartphone, Workflow, Zap } from 'lucide-react';

const services = [
  {
    num: '01',
    icon: Globe,
    title: 'Custom Websites & Web Apps',
    desc: 'Bangladesh’s finest business websites, SaaS platforms, booking portals, and e-commerce stores — hand-crafted for speed, SEO dominance, and higher sales.',
    href: '/web-development',
    ctaLabel: 'Explore Web Development',
    span: 'lg:col-span-6',
    tileCls: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-[#0284C7]/30 text-white',
    iconCls: 'bg-[#CEFB3D] text-heading',
    light: true,
  },
  {
    num: '02',
    icon: Smartphone,
    title: 'Mobile Apps & E-Commerce',
    desc: 'Custom iOS, Android, and online store builds engineered around real checkout, booking, and customer retention.',
    href: '/web-development/inquire',
    ctaLabel: 'Start App Project',
    span: 'lg:col-span-3',
    tileCls: 'bg-[#CEFB3D] border-lime-400 text-heading',
    iconCls: 'bg-[#075985] text-[#CEFB3D]',
    light: false,
  },
  {
    num: '03',
    icon: Bot,
    title: 'Custom AI Agents & Chatbots',
    desc: '24/7 AI assistants trained on your exact offers and policies — answering leads, qualifying buyers, and booking calls automatically.',
    href: '/ai-automation',
    ctaLabel: 'Explore AI Automation',
    span: 'lg:col-span-3',
    tileCls: 'bg-white border-slate-200/90 text-heading',
    iconCls: 'bg-[#E0F2FE] text-[#0284C7]',
    light: false,
  },
  {
    num: '04',
    icon: MessageCircle,
    title: 'WhatsApp & Social DM Bots',
    desc: 'Instant human-like replies across WhatsApp, Instagram DMs, and Messenger that capture buyer intent around the clock.',
    href: '/ai-automation',
    ctaLabel: 'Explore Automation',
    span: 'lg:col-span-4',
    tileCls: 'bg-white border-slate-200/90 text-heading',
    iconCls: 'bg-[#E0F2FE] text-[#0284C7]',
    light: false,
  },
  {
    num: '05',
    icon: Cpu,
    title: 'Custom CRMs & Workflow AI',
    desc: 'Tailored internal dashboards, invoicing flows, API integrations, and multi-step AI employees built around your operations.',
    href: '/ai-automation',
    ctaLabel: 'Explore Systems',
    span: 'lg:col-span-4',
    tileCls: 'bg-[#E0F2FE] border-sky-200 text-heading',
    iconCls: 'bg-[#0284C7] text-white',
    light: false,
  },
  {
    num: '06',
    icon: Layers,
    title: 'Social Media & Brand Identity',
    desc: 'Distinctive logos, brand systems, Reels editing, and paid Meta & Google Ads designed to turn attention into loyal buyers.',
    href: '/logo-branding',
    ctaLabel: 'Explore Studio',
    span: 'lg:col-span-4',
    tileCls: 'bg-[#075985] border-[#075985] text-white',
    iconCls: 'bg-[#CEFB3D] text-heading',
    light: true,
  },
];

const foundationNotes = [
  { icon: Zap, label: '7–14 day live deployment' },
  { icon: ShieldCheck, label: 'Enterprise-grade code & security' },
  { icon: Workflow, label: 'Websites, apps & AI under one roof' },
];

export default function ServicesPreview() {
  return (
    <section id="services" className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-5">
          <div className="max-w-2xl text-center md:text-left mx-auto md:mx-0">
            <h2 className="font-sugo text-[clamp(2.25rem,5vw,3.75rem)] font-black uppercase text-heading mb-3 leading-[0.96] [text-wrap:balance]">
              We Build, Automate &amp; Scale{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">your business</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium leading-relaxed">
              From Bangladesh’s sharpest websites, web apps, and mobile platforms to 24/7 AI agents, WhatsApp automation, and brand identity — every discipline works together seamlessly.
            </p>
          </div>
          <Link
            to="/services"
            className="mx-auto md:mx-0 inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-sm hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <span>See All Services</span>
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
                  to={service.href}
                  className={`mt-5 inline-flex items-center gap-1.5 text-sm font-bold ${
                    service.light ? 'text-[#CEFB3D] hover:text-white' : 'text-heading hover:text-[#0284C7]'
                  } transition-colors min-h-[40px]`}
                >
                  <span>{service.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Clean Single-Row Foundation Guarantees + Direct Pillar Links */}
        <div className="mt-8 flex flex-col gap-4 pt-6 border-t border-slate-200/70">
          <div className="flex flex-wrap items-center justify-center md:justify-between gap-4 text-xs sm:text-sm font-bold text-heading">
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
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1.5 text-xs font-bold text-slate-600">
            <span className="text-heading">Dedicated divisions:</span>
            <Link to="/ai-automation" className="text-[#0284C7] hover:underline">AI Automation</Link>
            <span aria-hidden="true">·</span>
            <Link to="/voice-agents" className="text-[#0284C7] hover:underline">Voice Agents</Link>
            <span aria-hidden="true">·</span>
            <Link to="/web-development" className="hover:text-[#0284C7] transition-colors">Web Development</Link>
            <span aria-hidden="true">·</span>
            <Link to="/social-media" className="hover:text-[#0284C7] transition-colors">Social Media</Link>
            <span aria-hidden="true">·</span>
            <Link to="/logo-branding" className="hover:text-[#0284C7] transition-colors">Logo &amp; Branding</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
