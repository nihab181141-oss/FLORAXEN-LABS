import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Check, Globe, MessageSquare, Smartphone, Star, TrendingUp } from 'lucide-react';

const DWELL_MS = 2800;

interface HeroCardSpec {
  id: string;
  label: string;
  render: () => React.ReactNode;
}

const heroCards: HeroCardSpec[] = [
  {
    id: 'websites',
    label: 'Custom Websites',
    render: () => (
      <div className="h-full min-h-[246px] sm:min-h-[264px] w-full rounded-3xl bg-[#FFFFFF] border border-slate-200/90 text-heading p-5 sm:p-6 text-left shadow-[0_18px_42px_rgba(3,105,161,0.16)] flex flex-col justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 font-bold mb-3">
            <span className="truncate">Custom Website Studio</span>
            <Globe className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
          </div>
          <div className="rounded-2xl bg-[#F4F9FD] border border-sky-100 p-3 space-y-1.5">
            <div className="flex items-center gap-1" aria-hidden="true">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            </div>
            <div className="font-krisha text-xl text-heading leading-tight">
              BUSINESS, E-COMMERCE &amp; SAAS
            </div>
            <p className="text-xs text-slate-600 font-medium leading-snug">
              Hand-crafted, SEO-first websites built to rank and convert.
            </p>
          </div>
        </div>
        <div className="flex items-baseline justify-between gap-2 border-t border-slate-200/80 pt-3 shrink-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Speed</span>
          <span className="font-sugo tabular-nums text-3xl sm:text-4xl font-black text-heading leading-none whitespace-nowrap">
            99+ Score
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'apps',
    label: 'Web & Mobile Apps',
    render: () => (
      <div className="h-full min-h-[246px] sm:min-h-[264px] w-full rounded-3xl bg-gradient-to-br from-[#0284C7] to-[#38BDF8] border border-white/30 text-white p-5 sm:p-6 text-left shadow-[0_18px_42px_rgba(3,105,161,0.22)] flex flex-col justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs text-sky-100 font-bold mb-2">
            <span className="truncate">Web &amp; Mobile Apps</span>
            <Smartphone className="w-4 h-4 text-[#CEFB3D] shrink-0" aria-hidden="true" />
          </div>
          <div className="font-sugo text-4xl sm:text-5xl font-black text-[#CEFB3D] leading-[0.95] mb-2 uppercase">
            Any App. Any Scale.
          </div>
          <p className="text-xs sm:text-sm text-white/95 leading-snug font-medium">
            Custom iOS, Android, booking portals, and full-stack business software.
          </p>
        </div>
        <div className="bg-white/15 rounded-2xl px-3.5 py-2 flex items-center justify-between gap-2 shrink-0">
          <span className="text-xs font-semibold text-white">Platforms</span>
          <span className="font-sugo text-xl sm:text-2xl font-black text-[#CEFB3D] leading-none whitespace-nowrap">
            WEB · iOS · ANDROID
          </span>
        </div>
      </div>
    ),
  },
  {
    id: 'ecommerce',
    label: 'High-Converting Stores',
    render: () => (
      <div className="h-full min-h-[246px] sm:min-h-[264px] w-full rounded-3xl bg-[#075985] border border-white/20 text-white p-5 sm:p-6 text-left shadow-[0_20px_46px_rgba(3,105,161,0.28)] flex flex-col justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs text-sky-100/85 font-bold mb-2">
            <span className="truncate">E-Commerce &amp; Growth</span>
            <TrendingUp className="w-4 h-4 text-[#CEFB3D] shrink-0" aria-hidden="true" />
          </div>
          <div className="font-sugo tabular-nums text-5xl sm:text-6xl font-black text-[#CEFB3D] leading-[0.94] mb-2">
            +140%
          </div>
          <p className="text-xs sm:text-sm text-sky-100/90 leading-snug">
            Higher conversion from faster storefronts, checkout flows, and instant AI follow-up.
          </p>
        </div>
        <div className="grid grid-cols-4 gap-2.5 items-end h-7 sm:h-8 shrink-0" aria-hidden="true">
          <span className="bg-white/25 rounded-full h-3" />
          <span className="bg-white/45 rounded-full h-4.5" />
          <span className="bg-white/70 rounded-full h-6" />
          <span className="bg-[#CEFB3D] rounded-full h-7 sm:h-8" />
        </div>
      </div>
    ),
  },
  {
    id: 'inbox',
    label: 'AI Agents & Inbox',
    render: () => (
      <div className="h-full min-h-[246px] sm:min-h-[264px] w-full rounded-3xl bg-[#CEFB3D] border border-lime-400 text-heading p-5 sm:p-6 text-left shadow-[0_18px_42px_rgba(3,105,161,0.16)] flex flex-col justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs text-heading/75 font-bold mb-2">
            <span className="truncate">24/7 AI Automation</span>
            <MessageSquare className="w-4 h-4 text-[#075985] shrink-0" aria-hidden="true" />
          </div>
          <div className="font-sugo tabular-nums text-5xl sm:text-6xl font-black text-heading leading-[0.94] mb-2">
            1.2s Reply
          </div>
          <p className="text-xs sm:text-sm font-semibold text-heading/85 leading-snug">
            WhatsApp, Instagram, Messenger &amp; web chat handled automatically.
          </p>
        </div>
        <div className="h-2.5 sm:h-3 w-full rounded-full bg-[#075985]/15 overflow-hidden shrink-0">
          <div className="h-full w-4/5 rounded-full bg-[#075985]" />
        </div>
      </div>
    ),
  },
  {
    id: 'crm',
    label: 'Custom CRMs & Booking',
    render: () => (
      <div className="h-full min-h-[246px] sm:min-h-[264px] w-full rounded-3xl bg-[#E0F2FE] border border-sky-200 text-heading p-5 sm:p-6 text-left shadow-[0_18px_42px_rgba(3,105,161,0.16)] flex flex-col justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 font-bold mb-3">
            <span className="truncate">Custom CRMs &amp; Systems</span>
            <CalendarCheck className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            {['Admin & Client Portals', 'Bookings & Invoices Synced', 'Automated Lead Pipelines'].map((item) => (
              <div key={item} className="flex items-center gap-2 text-xs sm:text-sm font-bold text-heading leading-tight">
                <span className="w-5 h-5 rounded-full bg-[#0284C7] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" aria-hidden="true" />
                </span>
                <span className="min-w-0 truncate">{item}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-baseline justify-between gap-2 border-t border-sky-200 pt-3 shrink-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Uptime</span>
          <span className="font-sugo tabular-nums text-3xl sm:text-4xl font-black text-heading leading-none whitespace-nowrap">
            24/7 Live
          </span>
        </div>
      </div>
    ),
  },
];

const CARD_COUNT = heroCards.length;

function getCircularOffset(index: number, active: number, total: number): number {
  const half = Math.floor(total / 2);
  return ((index - active + total + half) % total) - half;
}

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prevActiveRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    prevActiveRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (isPaused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CARD_COUNT);
    }, DWELL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleSelect = (targetIdx: number) => {
    if (targetIdx === activeIndex) return;
    setActiveIndex(targetIdx);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartXRef.current = null;
    setIsPaused(false);
    if (startX === null || endX === null) return;
    const delta = endX - startX;
    if (Math.abs(delta) > 36) {
      setActiveIndex((prev) =>
        delta < 0 ? (prev + 1) % CARD_COUNT : (prev - 1 + CARD_COUNT) % CARD_COUNT
      );
    }
  };

  return (
    <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-14 lg:pt-32 lg:pb-16 overflow-hidden sky-hero text-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center">

        <h1 className="font-sugo text-[clamp(2.25rem,6.1vw,5.25rem)] font-black uppercase text-[#FFFFFF] leading-[0.96] sm:leading-[0.92] tracking-tight mb-4 sm:mb-5 max-w-5xl mx-auto [text-wrap:balance]">
          Best Web, App, AI &amp; Digital Agency{' '}
          <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
            in bangladesh
          </span>
        </h1>

        <p className="text-sm sm:text-base lg:text-lg text-[#FFFFFF]/92 font-medium max-w-3xl mx-auto mb-6 sm:mb-7 leading-relaxed">
          Your #1 full-service studio for custom websites, web &amp; mobile apps, e-commerce &amp; CRMs, AI automation &amp; chatbots, AI voice agents, social media marketing &amp; ads, logo design &amp; brand identity, and strategy consulting — all engineered to grow any business.
        </p>

        {/* Centered Dual Rounded Pill Actions */}
        <div className="grid grid-cols-1 min-[390px]:grid-cols-2 gap-2.5 sm:gap-3.5 w-full max-w-[400px] sm:max-w-[448px] mx-auto mb-7 sm:mb-9">
          <Link
            to="/projects"
            className="inline-flex items-center justify-center w-full h-[46px] sm:h-[48px] px-4 sm:px-5 rounded-full bg-[#FFFFFF] hover:bg-white text-heading text-[12.5px] sm:text-sm font-bold shadow-[0_8px_22px_rgba(30,73,99,0.16)] hover:-translate-y-0.5 transition-all whitespace-nowrap"
          >
            See Live Work
          </Link>
          <Link
            to="/book"
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 w-full h-[46px] sm:h-[48px] pl-4 pr-1.5 sm:pl-5 sm:pr-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-[12.5px] sm:text-sm font-extrabold shadow-[0_8px_22px_rgba(30,73,99,0.18)] hover:-translate-y-0.5 transition-all whitespace-nowrap"
          >
            <span>Start Your Project</span>
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            </span>
          </Link>
        </div>

        {/* Motion-Choreographed Dwell & Glide Showcase Stage (Center Focus + Left/Right Neighbor Peek) */}
        <div
          className="w-full max-w-5xl mx-auto overflow-hidden py-4 sm:py-6 [mask-image:linear-gradient(to_right,transparent_0%,black_5%,black_95%,transparent_100%)] sm:[mask-image:linear-gradient(to_right,transparent_0%,black_10%,black_90%,transparent_100%)]"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          role="region"
          aria-roledescription="carousel"
          aria-label="Core web development, app, and AI capabilities showcase"
        >
          <div className="relative h-[276px] sm:h-[290px] md:h-[300px] flex items-center justify-center [--card-step:288px] sm:[--card-step:346px] md:[--card-step:394px]">
            {heroCards.map((card, idx) => {
              const offset = getCircularOffset(idx, activeIndex, CARD_COUNT);
              const prevOffset = getCircularOffset(idx, prevActiveRef.current, CARD_COUNT);
              const isEdgeWrap = Math.abs(offset - prevOffset) > 2;
              const isCenter = offset === 0;
              const isNeighbor = Math.abs(offset) === 1;

              const scale = isCenter ? 1 : isNeighbor ? 0.89 : 0.78;
              const opacity = isCenter ? 1 : isNeighbor ? 0.78 : 0;
              const translateY = isCenter ? 0 : isNeighbor ? 10 : 18;
              const rotateDeg = isCenter ? 0 : offset * 2.2;
              const zIndex = isCenter ? 30 : isNeighbor ? 20 : 10;

              return (
                <div
                  key={card.id}
                  onClick={() => handleSelect(idx)}
                  aria-hidden={!isCenter && !isNeighbor}
                  style={{
                    transform: `translate3d(calc(${offset} * var(--card-step)), ${translateY}px, 0) scale(${scale}) rotate(${rotateDeg}deg)`,
                    opacity,
                    zIndex,
                    transition: isEdgeWrap
                      ? 'none'
                      : 'transform 780ms cubic-bezier(0.22, 1, 0.36, 1), opacity 620ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className={`absolute w-[272px] sm:w-[322px] md:w-[360px] min-h-[246px] sm:min-h-[264px] will-change-transform ${
                    isCenter
                      ? 'cursor-default'
                      : isNeighbor
                        ? 'cursor-pointer hover:opacity-95'
                        : 'pointer-events-none'
                  }`}
                >
                  {card.render()}
                </div>
              );
            })}
          </div>
        </div>

        {/* Minimal Choreographed Step Indicators */}
        <div className="flex items-center justify-center gap-2 pt-2 pb-2" role="tablist" aria-label="Choose featured card">
          {heroCards.map((card, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show ${card.label}`}
                onClick={() => handleSelect(idx)}
                className={`h-2 rounded-full transition-all duration-500 cursor-pointer ${
                  active
                    ? 'w-7 bg-[#CEFB3D] shadow-sm'
                    : 'w-2 bg-[#075985]/30 hover:bg-[#075985]/55'
                }`}
              />
            );
          })}
        </div>

        {/* Rating Summary */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1.5 text-xs sm:text-sm font-bold text-heading">
          <span>Trusted #1 choice · Rated 4.9/5 across 50+ websites, apps &amp; AI systems</span>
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
