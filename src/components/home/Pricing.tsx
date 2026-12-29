import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Check,
  Globe,
  Megaphone,
  Palette,
  Sparkles,
  Workflow,
  Zap,
} from 'lucide-react';

const DWELL_MS = 2700;

interface PricingCardSpec {
  id: string;
  category: string;
  title: string;
  summary: string;
  highlights: string[];
  to: string;
  ctaLabel: string;
  icon: typeof Bot;
  surface: string;
  accent: string;
  muted: string;
  iconBox: string;
  btnCls: string;
  checkCls: string;
}

const PRICING_CARDS: PricingCardSpec[] = [
  {
    id: 'starter',
    category: 'AI Automation',
    title: 'Starter — Essential',
    summary: 'Dependable multi-channel AI replies built to stop missed leads fast.',
    highlights: [
      'Core AI response automation',
      'WhatsApp, IG, FB or Email',
      'Fast 7-day setup & launch',
    ],
    to: '/pricing',
    ctaLabel: 'See Pricing',
    icon: Zap,
    surface: 'bg-white border border-slate-200/90 text-heading',
    accent: 'text-[#0284C7]',
    muted: 'text-body',
    iconBox: 'bg-[#E0F2FE] text-[#0284C7]',
    btnCls: 'bg-[#0284C7] hover:bg-[#075985] text-white',
    checkCls: 'text-[#0284C7]',
  },
  {
    id: 'growth',
    category: 'Most Popular',
    title: 'Growth — Pro',
    summary: 'Turn every WhatsApp message, DM, and email into booked calls automatically.',
    highlights: [
      'Multi-channel AI workflows',
      'Lead scoring & CRM syncing',
      'Priority support & tuning',
    ],
    to: '/pricing',
    ctaLabel: 'See Pricing',
    icon: Bot,
    surface:
      'bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] border border-sky-300/30 text-white',
    accent: 'text-[#CEFB3D]',
    muted: 'text-sky-100/90',
    iconBox: 'bg-[#CEFB3D] text-heading',
    btnCls: 'bg-[#CEFB3D] hover:bg-[#BEF264] text-heading',
    checkCls: 'text-[#CEFB3D]',
  },
  {
    id: 'scale',
    category: 'AI Automation',
    title: 'Scale — Elite',
    summary: 'High-volume omnichannel coverage engineered for ambitious growing teams.',
    highlights: [
      'WhatsApp, IG, FB, LinkedIn & X',
      'Highest workflow capacity',
      'Dedicated optimization care',
    ],
    to: '/pricing',
    ctaLabel: 'See Pricing',
    icon: Workflow,
    surface: 'bg-[#CEFB3D] border border-lime-400 text-heading',
    accent: 'text-[#075985]',
    muted: 'text-heading/80',
    iconBox: 'bg-[#075985] text-[#CEFB3D]',
    btnCls: 'bg-[#075985] hover:bg-[#0284C7] text-[#CEFB3D]',
    checkCls: 'text-[#075985]',
  },
  {
    id: 'full-ai',
    category: 'Custom Systems',
    title: 'Full Business Automation',
    summary: 'End-to-end AI employees replacing repetitive sales, support, and ops work.',
    highlights: [
      'Bespoke multi-agent architecture',
      'Voice, chat, CRM & API sync',
      'Tailored strictly to your SOPs',
    ],
    to: '/ai-automation',
    ctaLabel: 'Explore Plan',
    icon: Sparkles,
    surface: 'bg-[#075985] border border-sky-400/25 text-white',
    accent: 'text-[#CEFB3D]',
    muted: 'text-sky-100/90',
    iconBox: 'bg-white/15 text-[#CEFB3D]',
    btnCls: 'bg-[#CEFB3D] hover:bg-[#BEF264] text-heading',
    checkCls: 'text-[#CEFB3D]',
  },
  {
    id: 'web',
    category: 'Web Studio',
    title: 'Web Development',
    summary: 'Fast, responsive business websites, e-commerce stores, and custom portals.',
    highlights: [
      'Landing pages & company sites',
      'E-commerce & booking systems',
      'Custom CRMs & web apps',
    ],
    to: '/web-development',
    ctaLabel: 'Explore Web',
    icon: Globe,
    surface: 'bg-[#E0F2FE] border border-sky-200 text-heading',
    accent: 'text-[#0284C7]',
    muted: 'text-body',
    iconBox: 'bg-[#0284C7] text-white',
    btnCls: 'bg-[#0284C7] hover:bg-[#075985] text-white',
    checkCls: 'text-[#0284C7]',
  },
  {
    id: 'social',
    category: 'Growth Studio',
    title: 'Social Media & Ads',
    summary: 'Monthly content, Reels editing, community care, and paid campaign growth.',
    highlights: [
      'Facebook, IG, TikTok & LinkedIn',
      'Reels & creative production',
      'Meta & Google Ads management',
    ],
    to: '/social-media',
    ctaLabel: 'Explore Social',
    icon: Megaphone,
    surface: 'bg-white border border-slate-200/90 text-heading',
    accent: 'text-[#0284C7]',
    muted: 'text-body',
    iconBox: 'bg-[#CEFB3D] text-heading',
    btnCls: 'bg-[#0284C7] hover:bg-[#075985] text-white',
    checkCls: 'text-[#0284C7]',
  },
  {
    id: 'branding',
    category: 'Brand Studio',
    title: 'Logo & Brand Identity',
    summary: 'Cohesive logos, editable SVG kits, and brand guidelines built to stand out.',
    highlights: [
      'Light, dark & mono lockups',
      'Editable SVG, PNG & PDF kit',
      'Complete brand style guide',
    ],
    to: '/logo-branding',
    ctaLabel: 'Explore Brand',
    icon: Palette,
    surface: 'bg-gradient-to-br from-[#0EA5E9] to-[#0284C7] border border-sky-300/30 text-white',
    accent: 'text-[#CEFB3D]',
    muted: 'text-sky-50/90',
    iconBox: 'bg-[#CEFB3D] text-heading',
    btnCls: 'bg-white hover:bg-sky-50 text-heading',
    checkCls: 'text-[#CEFB3D]',
  },
];

const CARD_COUNT = PRICING_CARDS.length;

function getCircularOffset(index: number, active: number, total: number): number {
  const half = Math.floor(total / 2);
  return ((index - active + total + half) % total) - half;
}

export default function Pricing() {
  const [activeIndex, setActiveIndex] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const prevActiveRef = useRef(1);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    prevActiveRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CARD_COUNT);
    }, DWELL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused]);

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
    <section id="pricing" className="py-12 sm:py-16 bg-white overflow-hidden scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2">
          Packages Across Every Division
        </p>
        <h2 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-black uppercase text-heading mb-2.5 leading-[0.96]">
          Plans &amp;{' '}
          <span className="font-kage lowercase italic text-[#0284C7]">pricing</span>
        </h2>
        <p className="text-sm sm:text-base text-body font-medium max-w-xl mx-auto mb-6 leading-relaxed">
          Swipe or watch every package glide through — open our pricing page for full BDT, USD &amp; EUR details.
        </p>

        {/* Dwell & Glide Rotating Card Stage (Matching Hero Carousel Feel) */}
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
          aria-label="Service plans showcase"
        >
          <div className="relative h-[292px] sm:h-[304px] flex items-center justify-center [--card-step:288px] sm:[--card-step:346px] md:[--card-step:392px]">
            {PRICING_CARDS.map((card, idx) => {
              const Icon = card.icon;
              const offset = getCircularOffset(idx, activeIndex, CARD_COUNT);
              const prevOffset = getCircularOffset(idx, prevActiveRef.current, CARD_COUNT);
              const isEdgeWrap = Math.abs(offset - prevOffset) > 2;
              const isCenter = offset === 0;
              const isNeighbor = Math.abs(offset) === 1;

              const scale = isCenter ? 1 : isNeighbor ? 0.89 : 0.78;
              const opacity = isCenter ? 1 : isNeighbor ? 0.78 : 0;
              const translateY = isCenter ? 0 : isNeighbor ? 10 : 18;
              const rotateDeg = isCenter ? 0 : offset * 2.1;
              const zIndex = isCenter ? 30 : isNeighbor ? 20 : 10;

              return (
                <div
                  key={card.id}
                  onClick={() => !isCenter && setActiveIndex(idx)}
                  aria-hidden={!isCenter && !isNeighbor}
                  style={{
                    transform: `translate3d(calc(${offset} * var(--card-step)), ${translateY}px, 0) scale(${scale}) rotate(${rotateDeg}deg)`,
                    opacity,
                    zIndex,
                    transition: isEdgeWrap
                      ? 'none'
                      : 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className={`absolute w-[274px] sm:w-[324px] md:w-[358px] min-h-[268px] sm:min-h-[278px] will-change-transform ${
                    isCenter
                      ? 'cursor-default'
                      : isNeighbor
                        ? 'cursor-pointer hover:opacity-95'
                        : 'pointer-events-none'
                  }`}
                >
                  <div
                    className={`h-full w-full rounded-3xl p-6 text-left shadow-[0_18px_40px_rgba(3,105,161,0.12)] flex flex-col justify-between gap-4 ${card.surface}`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className={`text-[11px] font-extrabold uppercase tracking-[0.12em] truncate ${card.accent}`}>
                          {card.category}
                        </span>
                        <span className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${card.iconBox}`}>
                          <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                        </span>
                      </div>
                      <h3 className="font-krisha text-2xl sm:text-[1.75rem] tracking-wide leading-tight mb-1.5">
                        {card.title}
                      </h3>
                      <p className={`text-xs sm:text-sm font-medium leading-snug mb-3.5 ${card.muted}`}>
                        {card.summary}
                      </p>

                      <ul className="space-y-1.5">
                        {card.highlights.map((item) => (
                          <li key={item} className="flex items-center gap-2 text-xs font-bold leading-snug">
                            <Check className={`w-3.5 h-3.5 shrink-0 ${card.checkCls}`} aria-hidden="true" />
                            <span className="truncate">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      to={card.to}
                      tabIndex={isCenter ? undefined : -1}
                      className={`inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-extrabold transition-all min-h-[42px] ${card.btnCls}`}
                    >
                      <span>{card.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Indicators */}
        <div
          className="flex items-center justify-center gap-2 pt-2 pb-5"
          role="tablist"
          aria-label="Choose featured package"
        >
          {PRICING_CARDS.map((card, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show ${card.title}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-500 cursor-pointer ${
                  active
                    ? 'w-7 bg-[#0284C7] shadow-xs'
                    : 'w-2 bg-slate-300 hover:bg-[#0284C7]/55'
                }`}
              />
            );
          })}
        </div>

        <Link
          to="/pricing"
          className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-xs hover:-translate-y-0.5 transition-all min-h-[44px]"
        >
          <span>See All Services &amp; Pricing</span>
          <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </Link>
      </div>
    </section>
  );
}
