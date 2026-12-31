import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AppWindow,
  ArrowRight,
  BedDouble,
  Check,
  Cpu,
  Globe,
  Layers,
  RefreshCw,
  ShoppingBag,
  Smartphone,
} from 'lucide-react';

const capabilities = [
  {
    icon: Globe,
    title: 'Business & Corporate Websites',
    desc: 'Flagship multi-page sites built to earn instant trust and win higher-value clients.',
    href: '/web-development',
    accent: 'bg-[#E0F2FE] text-[#0284C7]',
  },
  {
    icon: ShoppingBag,
    title: 'E-Commerce & Online Stores',
    desc: 'Fast storefronts with checkout, inventory sync, and local or global payment gateways.',
    href: '/web-development',
    accent: 'bg-[#CEFB3D] text-heading',
  },
  {
    icon: AppWindow,
    title: 'Custom Web Apps & SaaS',
    desc: 'Tailored portals, booking engines, and full-stack software built for any business model.',
    href: '/web-development',
    accent: 'bg-[#075985] text-[#CEFB3D]',
  },
  {
    icon: Smartphone,
    title: 'Mobile Apps (iOS & Android)',
    desc: 'Responsive, app-grade experiences engineered so customers engage and order anywhere.',
    href: '/web-development/inquire',
    accent: 'bg-[#E0F2FE] text-[#0284C7]',
  },
  {
    icon: BedDouble,
    title: 'Hotel, Clinic & Booking Portals',
    desc: 'Real-time schedules, room availability, doctor chambers, and automated confirmations.',
    href: '/web-development',
    accent: 'bg-[#CEFB3D] text-heading',
  },
  {
    icon: Cpu,
    title: 'Custom CRMs & Admin Panels',
    desc: 'Role-based dashboards for leads, staff, invoicing, reporting, and daily operations.',
    href: '/web-development',
    accent: 'bg-[#075985] text-[#CEFB3D]',
  },
  {
    icon: Layers,
    title: 'High-Converting Landing Pages',
    desc: 'Focused campaign and product launch pages designed to maximize ad ROI.',
    href: '/web-development',
    accent: 'bg-[#E0F2FE] text-[#0284C7]',
  },
  {
    icon: RefreshCw,
    title: 'Redesign, SEO & Speed Fixes',
    desc: 'Upgrade outdated websites with sharp UX, clean Google schema, and rapid load times.',
    href: '/web-development',
    accent: 'bg-[#CEFB3D] text-heading',
  },
];

const standards = [
  { metric: '#1 Standard', label: 'Bangladesh Web Engineering' },
  { metric: '< 1.2s Load', label: 'Speed & Core Web Vitals' },
  { metric: '100% Mobile', label: '320px To 4K Responsive' },
  { metric: 'SEO Ready', label: 'Google Schema Built-In' },
];

export default function WebAndAppShowcase() {
  return (
    <section
      id="web-development"
      className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 sm:mb-12 gap-6">
          <div className="max-w-2xl text-center lg:text-left mx-auto lg:mx-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2.5">
              Website &amp; App Development Studio
            </p>
            <h2 className="font-sugo text-[clamp(2.25rem,5vw,3.75rem)] font-black uppercase text-heading mb-3 leading-[0.96] [text-wrap:balance]">
              Best Website &amp; App Developers{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">in bangladesh</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium leading-relaxed">
              We are full-stack web and app engineers as well as AI specialists. Whether your business needs a flagship website, an online store, a custom web platform, or a mobile app, we design and build it to outperform every competitor.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3 shrink-0">
            <Link
              to="/web-development/inquire"
              className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-sm hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[44px]"
            >
              <span>Start Your Website</span>
              <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
            <Link
              to="/web-development"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#F4F9FD] hover:bg-[#E0F2FE] border border-slate-200 text-heading text-sm font-bold transition-colors whitespace-nowrap min-h-[44px]"
            >
              <span>View Web Packages</span>
            </Link>
          </div>
        </div>

        {/* Asymmetric Centerpiece: Device Mockup Showcase + 8-Item Capabilities Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
          {/* Left Flagship Multi-Device Showcase Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#075985] via-[#0369A1] to-[#0284C7] p-6 sm:p-8 text-white flex flex-col justify-between shadow-[0_18px_42px_rgba(3,105,161,0.18)] overflow-hidden relative"
          >
            <div className="relative z-10">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#CEFB3D] mb-2">
                Built For Any Business
              </p>
              <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide leading-[1.1] text-white mb-2.5">
                Any Website. Any App. Custom Built.
              </h3>
              <p className="text-sm text-sky-50/90 leading-relaxed mb-6">
                No fragile templates. Every project ships with clean code, crisp mobile responsiveness, SEO architecture, and optional AI + WhatsApp integration.
              </p>

              {/* CSS-Crafted Desktop Browser + Mobile App Preview */}
              <div className="relative pb-6 sm:pb-8">
                {/* Desktop Browser Frame */}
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
                      {['Responsive UI & Fast Checkout', 'WhatsApp, Forms & CRM Sync'].map((item) => (
                        <div key={item} className="flex items-center gap-1.5 text-[11px] font-bold text-heading">
                          <Check className="w-3.5 h-3.5 text-[#0284C7] shrink-0" aria-hidden="true" />
                          <span className="truncate">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Overlapping Compact Mobile App Preview */}
                <div className="absolute right-2 -bottom-1 sm:right-3 w-[116px] sm:w-[132px] rounded-2xl bg-[#050C17] p-1.5 shadow-2xl border border-sky-300/35">
                  <div className="rounded-[12px] bg-white p-2.5 text-heading">
                    <div className="w-8 h-1 rounded-full bg-slate-200 mx-auto mb-2" aria-hidden="true" />
                    <div className="text-[9px] font-extrabold text-[#0284C7] leading-tight">Mobile App</div>
                    <div className="font-sugo text-sm font-black leading-tight mt-0.5 mb-2">
                      Order &amp; Book Live
                    </div>
                    <div className="h-5 rounded-full bg-[#CEFB3D] text-[9px] font-extrabold flex items-center justify-center">
                      Ready on iOS &amp; Android
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/15">
              <span className="text-xs font-bold text-sky-100">See real client builds</span>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#CEFB3D] hover:text-white transition-colors min-h-[40px]"
              >
                <span>Browse Live Projects</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          {/* Right 8-Item Capabilities Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 min-[380px]:grid-cols-2 gap-3.5 sm:gap-4">
            {capabilities.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <motion.div
                  key={cap.title}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.22, delay: idx * 0.025 }}
                  className="min-w-0 rounded-2xl bg-[#F4F9FD] hover:bg-white border border-slate-200/85 hover:border-sky-400/75 p-4 sm:p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(2,132,199,0.09)] group"
                >
                  <div>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3.5 shrink-0 ${cap.accent}`}>
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-krisha text-lg sm:text-xl tracking-wide leading-[1.15] text-heading mb-1.5 break-words">
                      {cap.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-body leading-relaxed">
                      {cap.desc}
                    </p>
                  </div>
                  <Link
                    to={cap.href}
                    className="mt-3.5 inline-flex items-center gap-1 text-xs font-extrabold text-[#0284C7] hover:text-[#075985] transition-colors min-h-[36px]"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Clean 4-Column Quality Standards Row */}
        <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {standards.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl bg-[#F4F9FD] border border-slate-200/80 px-4 py-4 sm:px-5 sm:py-5 text-center sm:text-left"
            >
              <div className="font-sugo tabular-nums text-2xl sm:text-3xl font-black text-[#0284C7] leading-none mb-1">
                {item.metric}
              </div>
              <div className="text-xs font-bold text-heading/80 leading-snug">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
