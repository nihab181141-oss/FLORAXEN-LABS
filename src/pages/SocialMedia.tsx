import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CalendarDays,
  Check,
  Film,
  Mail,
  Megaphone,
  MessageCircle,
  Users,
} from 'lucide-react';
import Seo, { SITE_URL } from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import CurrencySwitcher, { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';
import ServiceSectionFaq from '@/components/service-pages/ServiceSectionFaq';
import SocialMediaInquiryForm from '@/components/forms/SocialMediaInquiryForm';
import { useCurrency, type Currency } from '@/context/CurrencyContext';
import { usePricing } from '@/context/PricingContext';
import { SOCIAL_MEDIA_CAPABILITIES } from '@/data/pricingData';
import { buildMailtoUrl, buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';
import { cn } from '@/lib/utils';

const CURRENCIES: Currency[] = ['BDT', 'USD', 'EUR'];

const HERO_HIGHLIGHTS = [
  { value: '2–4', label: 'Platforms Managed', bg: 'bg-white text-heading' },
  { value: 'Reels', label: 'Design + Video Cuts', bg: 'bg-[#CEFB3D] text-heading' },
  { value: 'Meta + Ads', label: 'Google & Social Ads', bg: 'bg-[#E0F2FE] text-heading' },
  { value: 'Monthly', label: 'Transparent Reports', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

const CAPABILITY_PILLARS = [
  {
    icon: CalendarDays,
    title: 'Strategy & Content Planning',
    description:
      'Channel-specific content pillars, competitor analysis, and structured monthly calendars built around buyer questions.',
    cardSurface: 'bg-white border-sky-100 text-heading',
    iconClass: 'bg-sky-100 text-[#0284C7]',
    points: ['Social media strategy', 'Monthly content planning', 'Competitor creative review', 'Editorial scheduling'],
  },
  {
    icon: Film,
    title: 'Graphic Design & Reels Editing',
    description:
      'Scroll-stopping carousel graphics, brand-consistent templates, and vertical short-form Reels/TikTok cuts with clear hooks.',
    cardSurface: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
    iconClass: 'bg-white/20 text-[#CEFB3D]',
    points: ['Custom static & carousel graphics', 'Reels & short-form video editing', 'Conversion caption writing', 'Platform-native aspect formatting'],
  },
  {
    icon: Users,
    title: 'Multi-Platform Community Care',
    description:
      'Consistent brand voice across Facebook, Instagram, TikTok, and LinkedIn with responsive comment and inbox triage.',
    cardSurface: 'bg-[#ECFCCB] border-lime-300/80 text-heading',
    iconClass: 'bg-[#CEFB3D] text-heading',
    points: ['Facebook & Instagram marketing', 'TikTok & LinkedIn publishing', 'Active comment & DM replies', 'Lead routing coordination'],
  },
  {
    icon: Megaphone,
    title: 'Meta & Google Ads Execution',
    description:
      'Structured paid acquisition setup, audience testing, creative iteration, and honest monthly performance reporting.',
    cardSurface: 'bg-[#075985] border-sky-800/40 text-white',
    iconClass: 'bg-[#CEFB3D] text-heading',
    points: ['Facebook & Instagram ads management', 'Google Ads campaign management', 'Creative & audience optimization', 'Monthly KPI performance reporting'],
  },
];

const SOCIAL_FAQS = [
  {
    q: 'Is paid advertising spend included in the monthly management fee?',
    a: 'No. Our monthly retainer covers content planning, creative design, video editing, community care, and campaign management. Any advertising spend paid directly to Meta (Facebook/Instagram), Google Ads, or TikTok is funded separately via your ad account.',
  },
  {
    q: 'Do you guarantee a specific number of followers or leads?',
    a: 'We do not promise arbitrary vanity numbers or unrealistic guaranteed ROAS figures because platform algorithms, product pricing, and ad budgets vary across markets. Instead, we guarantee disciplined creative output, clean ad setup, structured testing, and honest monthly reporting.',
  },
  {
    q: 'How do monthly content approvals and revisions work?',
    a: 'We share each batch of graphics, Reels, and captions in advance. Social Starter includes 2 revision rounds per monthly batch, Social Growth includes 3 revision rounds, and Social Premium provides priority iterative revisions within scope.',
  },
  {
    q: 'Can you connect Social Media Marketing with WhatsApp or DM AI automation?',
    a: 'Yes. Many Floraxen Labs clients pair Social Growth or Social Premium with our Omnichannel AI Automation workflows so inbound Facebook/Instagram ad comments and DMs receive instant automated replies and lead qualification.',
  },
  {
    q: 'Who provides raw photos or product videos for Reels?',
    a: 'You can share product photos, raw clips, or brand assets from your business; we handle all editing, motion graphics, subtitles, hooks, and branded static/carousel designs. We can also craft sleek motion graphics when raw footage is limited.',
  },
];

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Social Media Management & Marketing Services',
  serviceType: 'Social Media Management, Creative Production & Paid Ads Management',
  description:
    'Monthly social media management, content strategy, graphic design, Reels editing, community management, Meta Ads, Google Ads, and performance reporting by Floraxen Labs.',
  url: `${SITE_URL}/social-media`,
  provider: { '@id': `${SITE_URL}/#organization` },
  areaServed: 'Worldwide',
};

function splitPricePeriod(rawPrice: string) {
  const idx = rawPrice.indexOf('/');
  if (idx < 0) return { price: rawPrice, period: '' };
  return { price: rawPrice.slice(0, idx).trim(), period: rawPrice.slice(idx + 1).trim() };
}

export default function SocialMedia() {
  const { currency, setCurrency } = useCurrency();
  const { socialMediaTiers } = usePricing();
  const [selectedPackage, setSelectedPackage] = useState<string>('Social Growth');

  const handleSelectPackage = (pkgName: string) => {
    setSelectedPackage(pkgName);
    const el = document.getElementById('inquiry-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <Seo
        title="Social Media Management & Marketing | Floraxen Labs"
        description="Consistent social media management, Reels & creative production, community care, and Meta/Google Ads management in BDT, USD, and EUR."
        path="/social-media"
        keywords="social media management agency, Facebook marketing, Instagram Reels production, Meta Ads management, Google Ads management, Floraxen Labs"
        jsonLd={serviceSchema}
      />

      {/* 1. COMPACT SIGNATURE HERO (NO IMAGES) */}
      <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <Breadcrumbs items={[{ label: 'Social Media' }]} light className="mb-5" />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase leading-[0.98] sm:leading-[0.94] tracking-tight mb-4 [text-wrap:balance] text-white max-w-4xl mx-auto">
              Social Media Management &amp;{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                marketing
              </span>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium leading-relaxed max-w-2xl mx-auto mb-7">
              Consistent creative production, Reels editing, community care, and disciplined Meta &amp; Google Ads execution across Facebook, Instagram, TikTok, and LinkedIn.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-3.5 mb-9">
              <a
                href="#inquiry-form"
                className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all min-h-[44px]"
              >
                <span>Request Social Plan</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </a>
              <a
                href={buildWhatsAppUrl('Hello Floraxen Labs, I would like to discuss a monthly Social Media Management & Marketing plan.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>Discuss on WhatsApp</span>
              </a>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
            {HERO_HIGHLIGHTS.map((item) => (
              <div key={item.label} className={`min-w-0 rounded-3xl p-4 sm:p-5 text-center shadow-sm ${item.bg}`}>
                <div className="font-sugo text-xl sm:text-2xl lg:text-3xl font-black tabular-nums leading-[1.02] break-words mb-1.5">
                  {item.value}
                </div>
                <div className="text-[11px] sm:text-xs font-bold opacity-85 leading-snug">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. PRICING IMMEDIATELY AT TOP */}
      <section id="pricing" className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2.5">
              Monthly Retainer Plans · Transparent Deliverables
            </p>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-3.5 leading-[0.98] sm:leading-[0.95] [text-wrap:balance]">
              Predictable Monthly{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">social growth</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium mb-6 leading-relaxed">
              Clear monthly post &amp; Reel outputs, supported platform counts, and structured revision rounds.
            </p>
            <div className="flex flex-col items-center gap-2.5">
              <CurrencySwitcher />
              <span className="text-[11px] font-bold tracking-wide text-slate-500">
                Switch between BDT, USD &amp; EUR monthly management retainers
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 max-w-6xl mx-auto items-stretch">
            {socialMediaTiers.map((tier, idx) => {
              const popular = Boolean(tier.recommended);
              const isLime = idx === 2;
              const { price, period } = splitPricePeriod(tier.price[currency]);

              return (
                <motion.div
                  key={tier.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  className={cn(
                    'bento-tile min-w-0 p-6 sm:p-7 flex flex-col',
                    popular
                      ? 'bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] text-white border-[#0284C7]/40 shadow-[0_14px_34px_rgba(30,73,99,0.18)]'
                      : isLime
                        ? 'bg-[#CEFB3D] border-lime-400 text-heading'
                        : 'bg-white border-slate-200/90 text-heading'
                  )}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                    <h3 className={cn('font-krisha text-2xl sm:text-3xl tracking-wide leading-[1.1] break-words min-w-0', popular ? 'text-white' : 'text-heading')}>
                      {tier.name}
                    </h3>
                    {popular && (
                      <span className="text-xs font-extrabold text-[#CEFB3D] shrink-0">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className={cn('text-sm mb-5 leading-relaxed', popular ? 'text-sky-100/90' : 'text-body font-medium')}>
                    {tier.subtitle}
                  </p>

                  <div className="mb-6 pb-5 border-b border-current/15">
                    <div className="flex items-baseline flex-wrap gap-x-1">
                      <AnimatedPrice
                        currencyKey={`social-price-${tier.id}-${currency}`}
                        value={
                          <span
                            className={cn(
                              'font-sugo tabular-nums text-4xl sm:text-5xl xl:text-[3.5rem] font-black leading-[0.98] break-words',
                              popular ? 'text-[#CEFB3D]' : 'text-heading'
                            )}
                          >
                            {price}
                          </span>
                        }
                      />
                      {period && (
                        <span className={cn('text-sm font-bold', popular ? 'text-sky-100/90' : 'text-body')}>
                          /{period}
                        </span>
                      )}
                    </div>

                    <p className={cn('mt-2.5 text-xs font-bold leading-relaxed', popular ? 'text-sky-100' : 'text-heading/80')}>
                      {tier.revisions}
                    </p>

                    <div
                      className="mt-3.5 flex flex-wrap items-center gap-1.5"
                      aria-label={`${tier.name} prices in BDT, USD, and EUR`}
                    >
                      {CURRENCIES.map((code) => {
                        const { price: shortAmount } = splitPricePeriod(tier.price[code]);
                        const isActive = currency === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setCurrency(code)}
                            className={cn(
                              'px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums transition-all duration-200 cursor-pointer',
                              popular
                                ? isActive
                                  ? 'bg-[#CEFB3D] text-[#000000] shadow-sm'
                                  : 'bg-white/15 text-sky-100 hover:bg-white/25'
                                : isLime
                                  ? isActive
                                    ? 'bg-[#075985] text-[#CEFB3D] shadow-sm'
                                    : 'bg-[#075985]/10 text-[#000000]/80 hover:bg-[#075985]/20'
                                  : isActive
                                    ? 'bg-[#0284C7] text-white shadow-sm'
                                    : 'bg-sky-50 text-slate-700 hover:bg-sky-100'
                            )}
                          >
                            {code} {shortAmount}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <ul className="space-y-2.5 mb-6 flex-1">
                    {tier.deliverables.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 leading-snug">
                        <Check
                          className={cn('w-4 h-4 mt-0.5 shrink-0', popular ? 'text-[#CEFB3D]' : 'text-heading')}
                          aria-hidden="true"
                        />
                        <span className={cn('text-sm font-semibold', popular ? 'text-white' : 'text-heading')}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {tier.excludedNote && (
                    <p
                      className={cn(
                        'text-xs mb-6 pt-3.5 border-t border-current/15 leading-relaxed',
                        popular ? 'text-sky-100/90' : 'text-heading/80'
                      )}
                    >
                      <strong>Note:</strong> {tier.excludedNote}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSelectPackage(tier.name)}
                    className={cn(
                      'mt-auto inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-full text-sm font-extrabold transition-all cursor-pointer text-center leading-snug min-h-[44px]',
                      popular
                        ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-heading'
                        : isLime
                          ? 'bg-[#075985] hover:bg-[#0284C7] text-[#CEFB3D]'
                          : 'bg-[#0284C7] hover:bg-[#075985] text-white'
                    )}
                  >
                    <span>Select {tier.name}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Transparent Ad Spend & Honest Marketing Compliance Notice */}
          <div className="max-w-6xl mx-auto mt-8 rounded-3xl bg-[#F4F9FD] border border-sky-200/80 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="text-xs sm:text-sm text-body leading-relaxed">
              <strong className="text-heading block text-sm sm:text-base mb-0.5">
                Transparent Retainer Scope: Advertising Spend &amp; Reporting
              </strong>
              Monthly management fees strictly cover creative production, scheduling, community management, and campaign optimization.{' '}
              <strong className="text-heading">Advertising spend is strictly excluded</strong> and paid directly to Meta, Google, or TikTok from your own billing account. We focus on honest reporting and consistent execution rather than unrealistic guaranteed follower or revenue promises.
            </div>
          </div>
        </div>
      </section>

      {/* 3. FULL-CYCLE CAPABILITIES BENTO */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              Full-Cycle Social Engine
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3.5 [text-wrap:balance]">
              Everything Required to Stay{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">top of mind</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              From editorial planning and creative output to community management and paid campaign optimization — unified under one accountable studio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-8">
            {CAPABILITY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isDark = pillar.cardSurface.includes('text-white');
              return (
                <div
                  key={pillar.title}
                  className={cn('bento-tile min-w-0 p-6 sm:p-7 flex flex-col shadow-sm', pillar.cardSurface)}
                >
                  <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center mb-5', pillar.iconClass)}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-krisha text-xl sm:text-2xl tracking-wide leading-[1.12] mb-2 break-words">{pillar.title}</h3>
                  <p className={cn('text-xs sm:text-sm leading-relaxed mb-5', isDark ? 'text-sky-100/90' : 'text-body')}>
                    {pillar.description}
                  </p>
                  <ul className="space-y-2.5 mt-auto pt-4 border-t border-current/15">
                    {pillar.points.map((pt) => (
                      <li key={pt} className={cn('flex items-start gap-2 text-xs sm:text-sm font-semibold leading-snug', isDark ? 'text-white' : 'text-heading')}>
                        <Check className={cn('w-4 h-4 shrink-0 mt-0.5', isDark ? 'text-[#CEFB3D]' : 'text-[#0284C7]')} aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl bg-white border border-slate-200/90 p-6 text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2">
              Covered Marketing &amp; Management Capabilities
            </p>
            <p className="text-xs sm:text-sm font-semibold text-heading leading-relaxed max-w-4xl mx-auto">
              {SOCIAL_MEDIA_CAPABILITIES.join('  ·  ')}
            </p>
          </div>
        </div>
      </section>

      {/* 4. DEDICATED SOCIAL MEDIA INQUIRY FORM */}
      <section id="inquiry-form" className="py-14 sm:py-20 bg-[#FFFFFF] scroll-mt-24 border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              Campaign Onboarding Brief
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3.5">
              Tell Us About Your{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">channels</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Select your target platforms, content &amp; ads needs, and preferred monthly tier. We will respond directly via email and WhatsApp.
            </p>
          </div>

          <SocialMediaInquiryForm selectedPackageProp={selectedPackage} />
        </div>
      </section>

      {/* 5. FAQ */}
      <ServiceSectionFaq
        titlePrefix="Social Media"
        titleHighlight="questions"
        items={SOCIAL_FAQS}
        surface="bg-[#F4F9FD]"
      />

      {/* 6. SIGNATURE CONVERSION CTA */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] p-8 sm:p-14 text-center text-white shadow-[0_18px_42px_rgba(30,73,99,0.18)]">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-3">
              <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Creative Output + Disciplined Ad Execution</span>
            </div>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase tracking-tight mb-4 max-w-4xl mx-auto [text-wrap:balance] leading-[0.98] sm:leading-[0.95]">
              Pair Content With{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">ai follow-up</span>
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-sky-50/90 mb-7 max-w-2xl mx-auto leading-relaxed">
              Schedule a free consultation or reach Floraxen Labs on WhatsApp or email to align social campaigns with instant DM &amp; lead capture.
            </p>
            <div className="flex flex-wrap justify-center items-center gap-3.5">
              <Link
                to="/book"
                className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all min-h-[44px]"
              >
                <span>Book Free Consultation</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
              <a
                href={buildWhatsAppUrl('Hi Floraxen Labs, I want to discuss Social Media Management & Marketing.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>WhatsApp Studio</span>
              </a>
              <a
                href={buildMailtoUrl('Social Media Management Inquiry')}
                className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white px-5 py-3 rounded-full text-sm font-bold transition-all break-all min-h-[44px]"
              >
                <Mail className="w-4 h-4 text-[#CEFB3D] shrink-0" aria-hidden="true" />
                <span>{CONTACT_INFO.email}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
