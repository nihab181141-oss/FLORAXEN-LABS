import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AppWindow,
  ArrowRight,
  BedDouble,
  Bot,
  Check,
  Cpu,
  Globe,
  Layers,
  Mic,
  RefreshCw,
  Share2,
  ShoppingBag,
  Smartphone,
} from 'lucide-react';

const flagshipServices = [
  {
    num: '01',
    icon: Globe,
    title: 'Custom Websites & Web Apps',
    desc: 'Flagship business sites, SaaS platforms, and booking portals engineered for speed, SEO dominance, and real sales.',
    href: '/web-development',
    ctaLabel: 'Explore Web Development',
    tileCls: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-[#0284C7]/30 text-white',
    iconCls: 'bg-[#CEFB3D] text-heading',
    light: true,
  },
  {
    num: '02',
    icon: Smartphone,
    title: 'Mobile Apps & E-Commerce',
    desc: 'Custom iOS, Android, and high-converting online stores with payment gateways and smooth checkout flows.',
    href: '/web-development/inquire',
    ctaLabel: 'Start App or Store',
    tileCls: 'bg-[#CEFB3D] border-lime-400 text-heading',
    iconCls: 'bg-[#075985] text-[#CEFB3D]',
    light: false,
  },
  {
    num: '03',
    icon: Bot,
    title: 'AI Automation & Chatbots',
    desc: '24/7 AI agents across WhatsApp, Instagram, Messenger, and CRMs — instant replies, lead qualification, and workflows.',
    href: '/ai-automation',
    ctaLabel: 'Explore AI Automation',
    tileCls: 'bg-white border-slate-200/90 text-heading',
    iconCls: 'bg-[#E0F2FE] text-[#0284C7]',
    light: false,
  },
  {
    num: '04',
    icon: Mic,
    title: 'AI Voice Agents',
    desc: 'Natural phone receptionists that answer calls, book appointments, handle support, and qualify leads nonstop.',
    href: '/voice-agents',
    ctaLabel: 'Explore Voice Agents',
    tileCls: 'bg-[#E0F2FE] border-sky-200 text-heading',
    iconCls: 'bg-[#0284C7] text-white',
    light: false,
  },
  {
    num: '05',
    icon: Share2,
    title: 'Social Media & Paid Ads',
    desc: 'Scroll-stopping content, Reels editing, community care, and Meta & Google Ads driving buyers straight to you.',
    href: '/social-media',
    ctaLabel: 'Explore Social Media',
    tileCls: 'bg-white border-slate-200/90 text-heading',
    iconCls: 'bg-[#E0F2FE] text-[#0284C7]',
    light: false,
  },
  {
    num: '06',
    icon: Layers,
    title: 'Logo Design & Branding',
    desc: 'Distinctive logos, editable SVG kits, and brand guidelines built to command trust across web, apps, and print.',
    href: '/logo-branding',
    ctaLabel: 'Explore Branding',
    tileCls: 'bg-[#075985] border-[#075985] text-white',
    iconCls: 'bg-[#CEFB3D] text-heading',
    light: true,
  },
];

const webBuildTypes = [
  { icon: Globe, title: 'Business & Corporate', note: 'Multi-page flagship builds' },
  { icon: ShoppingBag, title: 'E-Commerce Stores', note: 'Checkout & payment ready' },
  { icon: BedDouble, title: 'Hotel, Clinic & Booking', note: 'Live slots & confirmations' },
  { icon: Cpu, title: 'Custom CRMs & Portals', note: 'Sales, staff & analytics' },
  { icon: Layers, title: 'Landing Pages', note: 'Built for paid ad ROI' },
  { icon: AppWindow, title: 'SaaS & Web Apps', note: 'Scalable custom software' },
  { icon: Smartphone, title: 'iOS & Android Apps', note: 'Smooth app-grade UX' },
  { icon: RefreshCw, title: 'Redesign & Speed Fixes', note: 'SEO & Core Web Vitals' },
];

const standards = [
  { metric: '#1 Standard', label: 'Bangladesh Web & AI Studio' },
  { metric: '< 1.2s Load', label: 'Speed & Core Web Vitals' },
  { metric: '7–14 Days', label: 'Rapid Live Deployment' },
  { metric: '100% Mobile', label: '320px To 4K Responsive' },
];

export default function ServicesPreview() {
  return (
    <section
      id="services"
      className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80 relative"
    >
      <span id="web-development" className="absolute -top-24" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Unified Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 sm:mb-12 gap-6">
          <div className="max-w-2xl text-center lg:text-left mx-auto lg:mx-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2.5">
              Full-Service Digital Studio · Bangladesh&apos;s #1 Agency
            </p>
            <h2 className="font-sugo text-[clamp(2.25rem,5vw,3.75rem)] font-black uppercase text-heading mb-3 leading-[0.96] [text-wrap:balance]">
              Everything We Build, Automate &amp; Scale{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">for your business</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium leading-relaxed">
              From Bangladesh&apos;s best custom websites, web &amp; mobile apps, e-commerce stores, and CRMs to 24/7 AI automation, voice agents, social media marketing, and brand identity — all engineered under one roof.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3 shrink-0">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-sm hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[44px]"
            >
              <span>Start Your Project</span>
              <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white hover:bg-[#E0F2FE] border border-slate-200 text-heading text-sm font-bold transition-colors whitespace-nowrap min-h-[44px]"
            >
              See All Services
            </Link>
          </div>
        </div>

        {/* Merged Asymmetric Centerpiece: Device Mockup + 6 Core Service Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* Left Flagship Multi-Device Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.28 }}
            className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#075985] via-[#0369A1] to-[#0284C7] p-6 sm:p-8 text-white flex flex-col justify-between shadow-[0_18px_42px_rgba(3,105,161,0.18)] overflow-hidden"
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#CEFB3D] mb-2">
                Built For Any Business
              </p>
              <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide leading-[1.1] text-white mb-2.5">
                Any Website. Any App. Any AI System.
              </h3>
              <p className="text-sm text-sky-50/90 leading-relaxed mb-6">
                Zero fragile templates. Every project ships with custom code, crisp mobile responsiveness, SEO architecture, and integrated AI &amp; WhatsApp readiness.
              </p>

              {/* CSS-Crafted Desktop Browser + Mobile App Preview */}
              <div className="relative pb-6 sm:pb-8">
                <div className="rounded-2xl bg-white text-heading shadow-xl overflow-hidden border border-white/40">
                  <div className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 border-b border-slate-200/80">
                    <span className="w-2 h-2 rounded-full bg-slate-300" aria-hidden="true" />
                    <span className="w-2 h-2 rounded-full bg-slate-300" aria-hidden="true" />
                    <span className="w-2 h-2 rounded-full bg-slate-300" aria-hidden="true" />
                    <span className="ml-2 h-3.5 flex-1 max-w-[140px] rounded bg-white border border-slate-200 text-[9px] text-slate-400 px-1.5 flex items-center truncate">
                      yourbrand.com
                    </span>
                  </div>
                  <div className="p-3.5 sm:p-4 space-y-2.5">
                    <div className="rounded-xl bg-[#075985] p-3 text-white">
                      <div className="text-[10px] font-bold text-[#CEFB3D] mb-0.5">Flagship Web Platform</div>
                      <div className="font-sugo text-lg font-black uppercase leading-tight">
                        Fast, Modern &amp; Ready To Scale
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-[#F4F9FD] border border-sky-100 p-2.5">
                        <div className="font-sugo tabular-nums text-lg font-black text-[#0284C7] leading-none">
                          99/100
                        </div>
                        <div className="text-[10px] font-bold text-slate-600 mt-0.5">Performance</div>
                      </div>
                      <div className="rounded-xl bg-[#CEFB3D]/35 border border-lime-300/70 p-2.5">
                        <div className="font-sugo tabular-nums text-lg font-black text-heading leading-none">
                          SEO #1
                        </div>
                        <div className="text-[10px] font-bold text-heading/80 mt-0.5">Architecture</div>
                      </div>
                    </div>
                    <div className="space-y-1.5 pt-0.5">
                      {['Responsive UI & Fast Checkout', 'WhatsApp, AI & CRM Sync'].map((item) => (
                        <div key={item} className="flex items-center gap-1.5 text-[11px] font-bold text-heading">
                          <Check className="w-3.5 h-3.5 text-[#0284C7] shrink-0" aria-hidden="true" />
                          <span className="truncate">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Overlapping Compact Mobile App Preview */}
                <div className="absolute right-2 -bottom-1 sm:right-3 w-[118px] sm:w-[134px] rounded-2xl bg-[#050C17] p-1.5 shadow-2xl border border-sky-300/35">
                  <div className="rounded-[12px] bg-white p-2.5 text-heading">
                    <div className="w-8 h-1 rounded-full bg-slate-200 mx-auto mb-2" aria-hidden="true" />
                    <div className="text-[9px] font-extrabold text-[#0284C7] leading-tight">Mobile App</div>
                    <div className="font-sugo text-sm font-black leading-tight mt-0.5 mb-2">
                      Order &amp; Book Live
                    </div>
                    <div className="h-5 rounded-full bg-[#CEFB3D] text-[9px] font-extrabold flex items-center justify-center">
                      iOS &amp; Android Ready
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/15">
              <span className="text-xs font-bold text-sky-100">Verified client builds</span>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#CEFB3D] hover:text-white transition-colors min-h-[40px]"
              >
                <span>Browse Live Projects</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          {/* Right 6-Card Core Service Pillars Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 min-[480px]:grid-cols-2 gap-4 sm:gap-5">
            {flagshipServices.map((service, idx) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.22, delay: idx * 0.025 }}
                  className={`bento-tile group p-5 sm:p-6 flex flex-col justify-between ${service.tileCls}`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center justify-between mb-3.5">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${service.iconCls}`}>
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span
                        className={`font-sugo tabular-nums text-2xl font-black leading-none ${
                          service.light ? 'text-white/40' : 'text-heading/20'
                        }`}
                      >
                        {service.num}
                      </span>
                    </div>
                    <h3
                      className={`font-krisha text-xl sm:text-[1.45rem] tracking-wide leading-[1.15] mb-1.5 break-words ${
                        service.light ? 'text-white' : 'text-heading'
                      }`}
                    >
                      {service.title}
                    </h3>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        service.light ? 'text-sky-50/90' : 'text-body font-medium'
                      }`}
                    >
                      {service.desc}
                    </p>
                  </div>

                  <Link
                    to={service.href}
                    className={`mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold ${
                      service.light ? 'text-[#CEFB3D] hover:text-white' : 'text-[#0284C7] hover:text-[#075985]'
                    } transition-colors min-h-[38px]`}
                  >
                    <span>{service.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Compact Web & App Build Specialties Strip (No Card Bloat) */}
        <div className="mt-7 sm:mt-8 rounded-3xl bg-white border border-slate-200/85 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-200/75">
            <h3 className="font-krisha text-lg sm:text-xl tracking-wide text-heading">
              Web, App &amp; Software Builds We Deliver
            </h3>
            <Link
              to="/web-development"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-[#0284C7] hover:text-[#075985] transition-colors whitespace-nowrap"
            >
              <span>View Web Packages</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3.5 sm:gap-y-4">
            {webBuildTypes.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-heading leading-snug break-words">
                      {item.title}
                    </div>
                    <div className="text-[11px] sm:text-xs text-slate-600 leading-snug">{item.note}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Unified 4-Column Quality Standards Row */}
        <div className="mt-5 sm:mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {standards.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl bg-white border border-slate-200/80 px-4 py-3.5 sm:px-5 sm:py-4 text-center sm:text-left"
            >
              <div className="font-sugo tabular-nums text-2xl sm:text-3xl font-black text-[#0284C7] leading-none mb-1">
                {item.metric}
              </div>
              <div className="text-xs font-bold text-heading/80 leading-snug">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Quiet Single-Row Division Links */}
        <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1.5 text-xs font-bold text-slate-600">
          <span className="text-heading">Dedicated divisions:</span>
          <Link to="/web-development" className="text-[#0284C7] hover:underline">Web Development</Link>
          <span aria-hidden="true">·</span>
          <Link to="/ai-automation" className="text-[#0284C7] hover:underline">AI Automation</Link>
          <span aria-hidden="true">·</span>
          <Link to="/voice-agents" className="text-[#0284C7] hover:underline">Voice Agents</Link>
          <span aria-hidden="true">·</span>
          <Link to="/social-media" className="hover:text-[#0284C7] transition-colors">Social Media</Link>
          <span aria-hidden="true">·</span>
          <Link to="/logo-branding" className="hover:text-[#0284C7] transition-colors">Logo &amp; Branding</Link>
        </div>
      </div>
    </section>
  );
}
