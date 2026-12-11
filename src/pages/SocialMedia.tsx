import { useState } from 'react';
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
  Sparkles,
  Users,
} from 'lucide-react';
import Seo, { SITE_URL } from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import CurrencySwitcher, { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';
import ServiceSectionFaq from '@/components/service-pages/ServiceSectionFaq';
import SocialMediaInquiryForm from '@/components/forms/SocialMediaInquiryForm';
import { useCurrency } from '@/context/CurrencyContext';
import { SOCIAL_MEDIA_CAPABILITIES, socialMediaTiers } from '@/data/pricingData';
import { buildMailtoUrl, buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';
import socialMediaHeroImg from '@/assets/images/service_social_media_1796965462561.jpg';

const CAPABILITY_PILLARS = [
  {
    icon: CalendarDays,
    title: 'Strategy & Content Planning',
    description:
      'Channel-specific content pillars, competitor analysis, and structured monthly calendars built around real buying questions.',
    points: ['Social media strategy', 'Monthly content planning', 'Competitor creative review', 'Editorial scheduling'],
  },
  {
    icon: Film,
    title: 'Graphic Design & Reels Editing',
    description:
      'Scroll-stopping carousel graphics, brand-consistent templates, and vertical short-form Reels/TikTok cuts with clear visual hooks.',
    points: ['Custom static & carousel graphics', 'Reels & short-form video editing', 'Conversion caption writing', 'Platform-native aspect formatting'],
  },
  {
    icon: Users,
    title: 'Multi-Platform Community Care',
    description:
      'Consistent brand voice across Facebook, Instagram, TikTok, and LinkedIn with responsive inbox/comment triage.',
    points: ['Facebook & Instagram marketing', 'TikTok & LinkedIn publishing', 'Active comment & DM replies', 'Lead routing coordination'],
  },
  {
    icon: Megaphone,
    title: 'Meta & Google Ads Execution',
    description:
      'Structured paid acquisition setup, audience testing, creative iteration, and transparent performance reporting.',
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

export default function SocialMedia() {
  const { currency } = useCurrency();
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

      {/* 1. UNIQUE HERO */}
      <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex justify-center lg:justify-start mb-4">
            <Breadcrumbs items={[{ label: 'Social Media' }]} light />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 text-center lg:text-left">
              <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-extrabold uppercase tracking-[0.14em] text-[#CEFB3D] mb-4">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Creative + Paid Growth Retainers
              </p>

              <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-black uppercase leading-[0.9] tracking-tight text-white mb-4 [text-wrap:balance]">
                Social Media Management &amp;{' '}
                <span className="font-kage lowercase italic text-[#CEFB3D]">marketing</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-sky-50/95 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-6">
                Build sustained brand demand across Facebook, Instagram, TikTok, and LinkedIn with strategic content calendars, custom design, Reels editing, community care, and disciplined Meta &amp; Google Ads optimization.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-6">
                <a
                  href="#inquiry-form"
                  className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading px-6 py-3.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[46px]"
                >
                  <span>Request Social Plan</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={buildWhatsAppUrl('Hello Floraxen Labs, I would like to discuss a monthly Social Media Management & Marketing plan.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white px-5 py-3.5 rounded-full text-sm font-bold transition-all whitespace-nowrap min-h-[46px]"
                >
                  <MessageCircle className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
                  <span>Discuss on WhatsApp</span>
                </a>
              </div>

              <div className="flex flex-col sm:flex-row items-center lg:items-start gap-3">
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-sky-100/90 mt-2">
                  Select Pricing Currency:
                </span>
                <CurrencySwitcher className="mx-0" />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden border border-white/25 bg-white/10 p-2 shadow-2xl">
                <img
                  src={socialMediaHeroImg}
                  alt="Floraxen Labs social media content calendar, Reels production frame, and campaign performance reporting"
                  className="w-full h-64 sm:h-80 object-cover rounded-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CAPABILITIES OVERVIEW */}
      <section className="py-12 sm:py-16 bg-[#FFFFFF] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              Full-Cycle Social Engine
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              Everything Required to Stay{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">top of mind</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              From editorial planning and creative studio output to community management and paid campaign tuning — all under one accountable team.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8">
            {CAPABILITY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bento-tile bg-[#F4F9FD] rounded-3xl border border-slate-200/90 p-6 flex flex-col"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-krisha text-xl tracking-wide text-heading mb-1.5">{pillar.title}</h3>
                  <p className="text-xs sm:text-sm text-body leading-relaxed mb-4">{pillar.description}</p>
                  <ul className="space-y-2 mt-auto pt-3 border-t border-slate-200/70">
                    {pillar.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-xs sm:text-sm font-medium text-heading">
                        <Check className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl bg-white border border-slate-200/90 p-6 text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-3">
              16 Covered Marketing &amp; Management Capabilities
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SOCIAL_MEDIA_CAPABILITIES.map((cap) => (
                <span
                  key={cap}
                  className="px-3.5 py-1.5 rounded-full bg-[#F4F9FD] border border-sky-200/80 text-xs font-bold text-heading"
                >
                  {cap}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. MONTHLY THREE-TIER PRICING + COMPLIANCE TRANSPARENCY */}
      <section id="pricing" className="py-12 sm:py-16 bg-[#F4F9FD] border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              Monthly Retainer Plans · Cancel Anytime Before Next Cycle
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              Predictable Monthly{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">social growth</span>
            </h2>
            <p className="text-sm sm:text-base text-body mb-5">
              Clear monthly post/Reel deliverables, supported platform caps, and structured revision rounds.
            </p>
            <CurrencySwitcher />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 mt-8">
            {socialMediaTiers.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-3xl p-6 sm:p-7 border flex flex-col bento-tile ${
                  tier.recommended
                    ? 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white shadow-xl'
                    : 'bg-white border-slate-200/90 text-heading shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-krisha text-2xl tracking-wide">{tier.name}</h3>
                  {tier.recommended && (
                    <span className="px-3 py-1 rounded-full bg-[#CEFB3D] text-heading text-[11px] font-extrabold uppercase tracking-wider">
                      Recommended
                    </span>
                  )}
                </div>

                <p className={`text-sm leading-relaxed mb-4 ${tier.recommended ? 'text-sky-50' : 'text-body'}`}>
                  {tier.subtitle}
                </p>

                <div
                  className={`pb-5 mb-5 border-b ${
                    tier.recommended ? 'border-white/20' : 'border-slate-200/80'
                  }`}
                >
                  <div className="font-sugo text-4xl sm:text-5xl font-black tabular-nums">
                    <AnimatedPrice currencyKey={`social-${tier.id}-${currency}`} value={tier.price[currency]} />
                  </div>
                  <p className={`mt-2 text-xs font-semibold ${tier.recommended ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`}>
                    {tier.revisions}
                  </p>
                </div>

                <ul className="space-y-2.5 mb-5 flex-1">
                  {tier.deliverables.map((feat) => (
                    <li
                      key={feat}
                      className={`flex items-start gap-2.5 text-sm ${
                        tier.recommended ? 'text-white' : 'text-body'
                      }`}
                    >
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          tier.recommended ? 'text-[#CEFB3D]' : 'text-[#0284C7]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {tier.excludedNote && (
                  <p
                    className={`text-xs rounded-2xl p-3 mb-5 leading-relaxed ${
                      tier.recommended
                        ? 'bg-white/10 text-sky-50 border border-white/20'
                        : 'bg-[#F4F9FD] text-body border border-slate-200/80'
                    }`}
                  >
                    <strong>Note:</strong> {tier.excludedNote}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => handleSelectPackage(tier.name)}
                  className={`mt-auto w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full text-sm font-extrabold transition-all cursor-pointer min-h-[46px] ${
                    tier.recommended
                      ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-heading'
                      : 'bg-[#E0F2FE] hover:bg-[#0284C7] text-heading hover:text-white'
                  }`}
                >
                  <span>Select {tier.name}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {/* Explicit Ad Spend & Honest Marketing Compliance Notice */}
          <div className="mt-8 rounded-3xl bg-[#ECFCCB] border border-lime-300/90 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-11 h-11 rounded-2xl bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="text-xs sm:text-sm text-heading leading-relaxed">
              <strong className="block text-sm sm:text-base mb-0.5">
                Transparent Retainer Policy: Ad Spend &amp; Results
              </strong>
              Monthly management fees strictly cover creative production, scheduling, community management, and campaign optimization.{' '}
              <strong>Paid advertising media spend is excluded</strong> and billed directly by Meta, Google, or TikTok to your ad account. We deliver measurable output and transparent reporting without fabricated follower or lead guarantees.
            </div>
          </div>
        </div>
      </section>

      {/* 4. DEDICATED SOCIAL MEDIA INQUIRY FORM */}
      <section id="inquiry-form" className="py-12 sm:py-16 bg-[#FFFFFF] scroll-mt-24 border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              Campaign Onboarding Form
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              Tell Us About Your{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">channels</span>
            </h2>
            <p className="text-sm sm:text-base text-body">
              Select your target platforms, content &amp; ads requirements, and preferred monthly tier. We will respond with a tailored plan on WhatsApp and email.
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

      {/* 6. CONVERSION CTA */}
      <section className="py-12 sm:py-16 bg-[#FFFFFF] border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#075985] text-white p-7 sm:p-10 text-center shadow-xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#CEFB3D] mb-3">
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
              Ready to Scale Consistent Content &amp; Ads?
            </div>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase leading-[0.92] mb-3">
              Pair Content With{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">ai follow-up</span>
            </h2>
            <p className="text-sm sm:text-base text-sky-100 max-w-xl mx-auto mb-7">
              Schedule a free strategy consultation or contact Floraxen Labs on WhatsApp or email to align social campaigns with instant DM &amp; lead capture.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading px-6 py-3.5 rounded-full text-sm font-extrabold transition-all min-h-[46px]"
              >
                <span>Book Free Consultation</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href={buildWhatsAppUrl('Hi Floraxen Labs, I want to discuss Social Media Management & Marketing.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white px-5 py-3.5 rounded-full text-sm font-bold transition-all min-h-[46px]"
              >
                <MessageCircle className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
                <span>WhatsApp Studio</span>
              </a>
              <a
                href={buildMailtoUrl('Social Media Management Inquiry')}
                className="inline-flex items-center gap-2 bg-white text-heading hover:bg-sky-50 px-5 py-3.5 rounded-full text-sm font-bold transition-all min-h-[46px]"
              >
                <Mail className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                <span>{CONTACT_INFO.email}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
