import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Check, MessageSquare, Star, TrendingUp } from 'lucide-react';

export default function Hero() {
  const renderCards = () => (
    <>
      {/* Card 1: Warm Cream + Deep Black Ink Chat Card */}
      <div className="shrink-0 w-[252px] sm:w-[276px] rounded-3xl bg-[#FFFFFF] border border-slate-200/80 text-heading p-5 text-left shadow-[0_14px_34px_rgba(30,73,99,0.12)] -rotate-1 hover:rotate-0 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-600 font-bold mb-3">
            <span>Omnichannel Inbox</span>
            <MessageSquare className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
          </div>
          <div className="space-y-2 mb-3.5">
            <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-3 py-2 text-xs font-medium text-heading">
              Can we book Thursday at 2 PM?
            </div>
            <div className="bg-[#0284C7] text-white rounded-2xl rounded-tr-sm px-3 py-2 text-xs font-medium">
              Slot confirmed. Invite sent!
            </div>
          </div>
        </div>
        <div className="flex items-baseline justify-between border-t border-slate-200/80 pt-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Speed</span>
          <span className="font-sugo tabular-nums text-3xl font-black text-heading leading-none">
            1.2s Reply
          </span>
        </div>
      </div>

      {/* Card 2: Serene Coastal Sky Card */}
      <div className="shrink-0 w-[252px] sm:w-[276px] rounded-3xl bg-gradient-to-br from-[#0284C7] to-[#38BDF8] border border-white/25 text-white p-5 text-left shadow-[0_14px_34px_rgba(30,73,99,0.16)] rotate-1 hover:rotate-0 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-sky-100 font-bold mb-2">
            <span>Lead Qualification</span>
            <TrendingUp className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
          </div>
          <div className="font-sugo tabular-nums text-5xl font-black text-[#CEFB3D] leading-[0.9] mb-2">
            +140%
          </div>
          <p className="text-xs text-white/90 mb-4 leading-snug font-medium">
            Higher lead-to-call conversion via instant AI qualification.
          </p>
        </div>
        <div className="grid grid-cols-4 gap-1.5 items-end h-8" aria-hidden="true">
          <span className="bg-white/25 rounded-full h-4" />
          <span className="bg-white/45 rounded-full h-5" />
          <span className="bg-white/70 rounded-full h-6" />
          <span className="bg-[#CEFB3D] rounded-full h-8" />
        </div>
      </div>

      {/* Card 3: Trustworthy Deep Coastal Slate Card */}
      <div className="shrink-0 w-[260px] sm:w-[284px] rounded-3xl bg-[#075985] border border-white/20 text-white p-5 text-left shadow-[0_16px_36px_rgba(30,73,99,0.22)] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-sky-100/80 font-bold mb-2.5">
            <span>Automated Booking</span>
            <CalendarCheck className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
          </div>
          <div className="font-krisha text-2xl text-white leading-tight mb-1 tracking-wide">
            ALWAYS-ON OPERATIONS
          </div>
          <p className="text-xs text-sky-100/85 mb-4 leading-relaxed">
            Combines AI workflows with dependable web systems.
          </p>
        </div>
        <div className="bg-white/10 rounded-2xl p-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-sky-100">Coverage</span>
          <span className="font-sugo tabular-nums text-2xl font-black text-[#CEFB3D] leading-none">24/7 LIVE</span>
        </div>
      </div>

      {/* Card 4: Cozy Soft Sage + Deep Ink Card */}
      <div className="shrink-0 w-[252px] sm:w-[276px] rounded-3xl bg-[#CEFB3D] border border-lime-400 text-heading p-5 text-left shadow-[0_14px_34px_rgba(30,73,99,0.12)] -rotate-1 hover:rotate-0 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between">
        <div>
          <p className="text-xs font-bold text-heading/75 mb-1.5">Monthly Tasks Run</p>
          <div className="font-sugo tabular-nums text-5xl font-black text-heading leading-[0.88] mb-2">
            520K+
          </div>
          <p className="text-xs font-semibold text-heading/80 leading-snug mb-3">
            Automated CRM updates, follow-ups, and scheduling.
          </p>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#075985]/15 overflow-hidden">
          <div className="h-full w-4/5 rounded-full bg-[#075985]" />
        </div>
      </div>

      {/* Card 5: Morning Mist + Deep Ink Checklist Card */}
      <div className="shrink-0 w-[252px] sm:w-[276px] rounded-3xl bg-[#E0F2FE] border border-sky-200 text-heading p-5 text-left shadow-[0_14px_34px_rgba(30,73,99,0.12)] rotate-1 hover:rotate-0 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between">
        <div>
          <p className="text-xs font-bold text-slate-600 mb-3">Pipeline Synced</p>
          <div className="space-y-2 mb-3">
            {['CRM Contact Saved', 'Calendar Invite Sent', 'Team Alert Triggered'].map((item) => (
              <div key={item} className="flex items-center gap-2 text-xs font-bold text-heading">
                <span className="w-5 h-5 rounded-full bg-[#0284C7] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" aria-hidden="true" />
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-baseline justify-between border-t border-sky-200 pt-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Accuracy</span>
          <span className="font-sugo tabular-nums text-3xl font-black text-heading leading-none">100% Synced</span>
        </div>
      </div>
    </>
  );

  return (
    <section className="relative pt-24 pb-10 sm:pt-28 sm:pb-12 lg:pt-32 lg:pb-14 overflow-hidden sky-hero text-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center">

        <h1 className="font-sugo text-[3.1rem] sm:text-7xl lg:text-[6.2rem] font-black uppercase text-[#FFFFFF] leading-[0.88] tracking-tight mb-4 max-w-5xl mx-auto [text-wrap:balance]">
          Building the Future with{' '}
          <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
            AI &amp; Strategy
          </span>
        </h1>

        <p className="text-sm sm:text-base lg:text-lg text-[#FFFFFF]/92 font-medium max-w-xl mx-auto mb-6 leading-relaxed">
          Autonomous AI agents, omnichannel workflows, and fast custom websites engineered to capture leads and run operations around the clock.
        </p>

        {/* Centered Dual Rounded Pill Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-6 lg:mb-8">
          <a
            href="#demo"
            className="inline-flex items-center justify-center bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-[0_8px_22px_rgba(30,73,99,0.16)] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 min-h-[44px]"
          >
            View Live Demo
          </a>
          <Link
            to="/book"
            className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-[0_8px_22px_rgba(30,73,99,0.18)] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <span>Get Started</span>
            <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
        </div>

        {/* Fast Infinite Seamless Marquee Showcase */}
        <div className="w-full max-w-7xl mx-auto overflow-hidden py-5 [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
          <div className="flex w-max animate-marquee-fast hover:[animation-play-state:paused]">
            <div className="flex shrink-0 items-stretch gap-4 pr-4">
              {renderCards()}
            </div>
            <div className="flex shrink-0 items-stretch gap-4 pr-4" aria-hidden="true">
              {renderCards()}
            </div>
          </div>
        </div>

        {/* Calm Warm Rating Line */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs sm:text-sm font-bold text-heading">
          <span>Rated 4.9/5 across 50+ delivered client systems</span>
          <div className="flex items-center gap-0.5 text-amber-600" aria-label="4.9 out of 5 stars">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
