import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Check,
  FileCode2,
  Layers,
  Mail,
  MessageCircle,
  Palette,
  PenTool,
  ShieldCheck,
} from 'lucide-react';
import Seo, { SITE_URL } from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import CurrencySwitcher, { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';
import ServiceSectionFaq from '@/components/service-pages/ServiceSectionFaq';
import LogoInquiryForm from '@/components/forms/LogoInquiryForm';
import { useCurrency, type Currency } from '@/context/CurrencyContext';
import { usePricing } from '@/context/PricingContext';
import { buildMailtoUrl, buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';
import { cn } from '@/lib/utils';

const CURRENCIES: Currency[] = ['BDT', 'USD', 'EUR'];

const HERO_HIGHLIGHTS = [
  { value: '100%', label: 'Original Vector Craft', bg: 'bg-white text-heading' },
  { value: 'SVG + PDF', label: 'Editable Master Files', bg: 'bg-[#CEFB3D] text-heading' },
  { value: '2–6', label: 'Structured Revisions', bg: 'bg-[#E0F2FE] text-heading' },
  { value: 'Full', label: 'Commercial Ownership', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

const DELIVERABLE_GROUPS = [
  {
    icon: PenTool,
    title: 'Core Brand Marks',
    description: 'Bespoke marks engineered from scratch for instant recognition at any scale.',
    cardSurface: 'bg-white border-sky-100 text-heading',
    iconClass: 'bg-sky-100 text-[#0284C7]',
    items: [
      'Primary logo lockup',
      'Secondary logo variation',
      'Standalone icon / symbol mark',
      'Distinctive custom wordmark',
    ],
  },
  {
    icon: Layers,
    title: 'Responsive Lockups & Polarity',
    description: 'Guaranteed legibility across headers, mobile apps, packaging, and dark UI.',
    cardSurface: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
    iconClass: 'bg-white/20 text-[#CEFB3D]',
    items: [
      'Horizontal and vertical variations',
      'Light and dark background versions',
      'Pure monochrome (black & white) versions',
      'Favicon & social avatar micro-marks',
    ],
  },
  {
    icon: Palette,
    title: 'Color & Typography System',
    description: 'Documented design tokens your team and developers can apply immediately.',
    cardSurface: 'bg-[#ECFCCB] border-lime-300/80 text-heading',
    iconClass: 'bg-[#CEFB3D] text-heading',
    items: [
      'Brand typography pairing & hierarchy',
      'Primary & accent brand color palette',
      'Verified HEX, RGB & CMYK color codes',
      'Clearspace & minimum size guidelines',
    ],
  },
  {
    icon: FileCode2,
    title: 'Production Files & Rollout',
    description: 'Validated vector and raster assets prepared for digital, print, and agency handoff.',
    cardSurface: 'bg-[#075985] border-sky-800/40 text-white',
    iconClass: 'bg-[#CEFB3D] text-heading',
    items: [
      'Editable vector SVG source files',
      'Transparent PNG, high-res JPG & PDF files',
      'Comprehensive Brand Guideline PDF',
      'Social media assets & stationery suite',
    ],
  },
];

const CRAFT_STEPS = [
  {
    step: '01',
    title: 'Discovery & Positioning',
    desc: 'We audit your business description, target audience, brand personality, and competitor landscape before sketching.',
    tone: 'bg-white border-slate-200/90 text-heading',
  },
  {
    step: '02',
    title: 'Original Concept Exploration',
    desc: 'Review 2 to 4 bespoke creative directions tailored to your market — zero stock templates or clip-art marks.',
    tone: 'bg-[#F4F9FD] border-sky-200/80 text-heading',
  },
  {
    step: '03',
    title: 'Structured Refinement',
    desc: 'Iterate through dedicated revision rounds to dial in geometry, kerning, proportions, and palette balance.',
    tone: 'bg-[#ECFCCB] border-lime-300/80 text-heading',
  },
  {
    step: '04',
    title: 'Complete Handoff Kit',
    desc: 'Receive organized master folders containing Editable SVG, PNG, JPG, PDF, and Brand Guideline PDF.',
    tone: 'bg-white border-slate-200/90 text-heading',
  },
];

const LOGO_FAQS = [
  {
    q: 'What production file formats will I receive?',
    a: 'All tiers include Editable SVG vector source files, Transparent PNGs, High-Resolution JPGs, and Vector PDF files. Professional Brand and Complete Brand Identity also include a structured Brand Guideline PDF.',
  },
  {
    q: 'How do revision rounds work?',
    a: 'Essential Logo includes 2 structured revision rounds, Professional Brand includes 4 structured revision rounds, and Complete Brand Identity includes 6 structured revision rounds. Each round consolidates feedback cleanly so your timeline stays predictable.',
  },
  {
    q: 'Who owns full commercial rights to the final logo?',
    a: 'Upon final project completion and settlement, 100% commercial ownership and usage rights for the finalized logo and brand identity files transfer directly to your business.',
  },
  {
    q: 'Do you design both light/dark and monochrome versions?',
    a: 'Yes. Every single package ships with primary horizontal/vertical lockups, light and dark background variants, and pure monochrome versions for stamps, invoices, and minimalist placements.',
  },
  {
    q: 'Can you match the brand identity with a new website later?',
    a: 'Yes. Because we deliver structured HEX/RGB palettes, typography pairings, and clean SVG marks, our Web Development team can seamlessly carry your brand system into a custom website.',
  },
];

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Logo Design & Brand Identity Services',
  serviceType: 'Brand Identity & Custom Logo Design',
  description:
    'Custom logo design, primary/secondary variations, monochrome marks, editable SVG files, brand color palettes, typography systems, and Brand Guideline PDFs.',
  url: `${SITE_URL}/logo-branding`,
  provider: { '@id': `${SITE_URL}/#organization` },
  areaServed: 'Worldwide',
};

export default function LogoBranding() {
  const { currency, setCurrency } = useCurrency();
  const { logoDesignTiers } = usePricing();
  const [selectedPackage, setSelectedPackage] = useState<string>('Professional Brand');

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
        title="Logo Design & Brand Identity | Floraxen Labs"
        description="Custom logo design and full brand identity systems by Floraxen Labs. Packages in BDT, USD, and EUR with editable SVG, PNG, JPG, PDF, and brand guidelines."
        path="/logo-branding"
        keywords="logo design Bangladesh, custom brand identity, agency logo design, editable SVG brand kit, Floraxen Labs branding"
        jsonLd={serviceSchema}
      />

      {/* 1. COMPACT SIGNATURE HERO (NO IMAGES) */}
      <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <Breadcrumbs items={[{ label: 'Logo & Branding' }]} light className="mb-5" />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase leading-[0.98] sm:leading-[0.94] tracking-tight mb-4 [text-wrap:balance] text-white max-w-4xl mx-auto">
              Logo Design &amp;{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                brand identity
              </span>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium leading-relaxed max-w-2xl mx-auto mb-7">
              Distinctive brand architecture crafted for clarity, trust, and consistency across websites, social channels, and print — backed by editable SVG master files and brand guidelines.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-3.5 mb-9">
              <a
                href="#inquiry-form"
                className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all min-h-[44px]"
              >
                <span>Start Brand Brief</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </a>
              <a
                href={buildWhatsAppUrl('Hello Floraxen Labs, I want to discuss a Logo Design & Brand Identity project.')}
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
              Fixed Market Pricing · Transparent Scope
            </p>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-3.5 leading-[0.98] sm:leading-[0.95] [text-wrap:balance]">
              Simple, Transparent{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">brand packages</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium mb-6 leading-relaxed">
              One-time project pricing with exact deliverables, revision counts, and production vector files.
            </p>
            <div className="flex flex-col items-center gap-2.5">
              <CurrencySwitcher />
              <span className="text-[11px] font-bold tracking-wide text-slate-500">
                Switch between BDT, USD &amp; EUR fixed rates — zero hidden charges
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 max-w-6xl mx-auto items-stretch">
            {logoDesignTiers.map((tier, idx) => {
              const popular = Boolean(tier.recommended);
              const isLime = idx === 2;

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
                    <div className="flex items-baseline flex-wrap gap-x-2">
                      <AnimatedPrice
                        currencyKey={`logo-price-${tier.id}-${currency}`}
                        value={
                          <span
                            className={cn(
                              'font-sugo tabular-nums text-4xl sm:text-5xl xl:text-[3.5rem] font-black leading-[0.98] break-words',
                              popular ? 'text-[#CEFB3D]' : 'text-heading'
                            )}
                          >
                            {tier.price[currency]}
                          </span>
                        }
                      />
                      <span className={cn('text-xs font-extrabold uppercase', popular ? 'text-sky-100/90' : 'text-body')}>
                        {tier.billingCycle}
                      </span>
                    </div>

                    <p className={cn('mt-2.5 text-xs font-bold leading-relaxed', popular ? 'text-sky-100' : 'text-heading/80')}>
                      {tier.deliveryTime} · {tier.revisions}
                    </p>

                    <div
                      className="mt-3.5 flex flex-wrap items-center gap-1.5"
                      aria-label={`${tier.name} prices in BDT, USD, and EUR`}
                    >
                      {CURRENCIES.map((code) => {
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
                            {code} {tier.price[code]}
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

                  {tier.fileFormats && (
                    <p
                      className={cn(
                        'text-xs font-bold mb-6 pt-3.5 border-t border-current/15 leading-relaxed',
                        popular ? 'text-sky-100/90' : 'text-heading/80'
                      )}
                    >
                      Formats: {tier.fileFormats.join(' · ')}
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
        </div>
      </section>

      {/* 3. COMPLETE DELIVERABLE ARCHITECTURE */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              Complete Brand System Deliverables
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3.5 [text-wrap:balance]">
              Built to Perform Across{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">every medium</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Every asset is engineered cleanly on vector geometry so your identity stays sharp from browser favicons to print signage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {DELIVERABLE_GROUPS.map((group) => {
              const Icon = group.icon;
              const isDark = group.cardSurface.includes('text-white');
              return (
                <div
                  key={group.title}
                  className={cn('bento-tile min-w-0 p-6 sm:p-7 flex flex-col shadow-sm', group.cardSurface)}
                >
                  <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center mb-5', group.iconClass)}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-krisha text-xl sm:text-2xl tracking-wide leading-[1.12] mb-2 break-words">{group.title}</h3>
                  <p className={cn('text-xs sm:text-sm leading-relaxed mb-5', isDark ? 'text-sky-100/90' : 'text-body')}>
                    {group.description}
                  </p>
                  <ul className="space-y-2.5 mt-auto pt-4 border-t border-current/15">
                    {group.items.map((item) => (
                      <li key={item} className={cn('flex items-start gap-2 text-xs sm:text-sm font-semibold leading-snug', isDark ? 'text-white' : 'text-heading')}>
                        <Check className={cn('w-4 h-4 shrink-0 mt-0.5', isDark ? 'text-[#CEFB3D]' : 'text-[#0284C7]')} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CRAFT PROCESS SECTION */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
                How We Design
              </p>
              <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] [text-wrap:balance]">
                From Brief to{' '}
                <span className="font-kage lowercase italic text-[#0284C7]">vector perfection</span>
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-heading">
              <ShieldCheck className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
              <span>100% Original Vector Artwork · Full Commercial Rights Included</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {CRAFT_STEPS.map((step) => (
              <div
                key={step.step}
                className={cn('bento-tile min-w-0 p-6 sm:p-7 flex flex-col justify-between', step.tone)}
              >
                <div>
                  <span className="font-sugo text-4xl font-black text-[#0284C7] leading-none block mb-4 tabular-nums">
                    {step.step}
                  </span>
                  <h3 className="font-krisha text-2xl tracking-wide text-heading leading-[1.1] mb-2 break-words">{step.title}</h3>
                  <p className="text-sm text-body leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. DEDICATED BRAND BRIEF INQUIRY FORM */}
      <section id="inquiry-form" className="py-14 sm:py-20 bg-[#F4F9FD] scroll-mt-24 border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              Project Discovery Brief
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3.5">
              Submit Your{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">brand brief</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Share your brand direction, preferred deliverables, and timeline. Submissions route directly to our studio via email and WhatsApp.
            </p>
          </div>

          <LogoInquiryForm selectedPackageProp={selectedPackage} />
        </div>
      </section>

      {/* 6. FAQ */}
      <ServiceSectionFaq
        titlePrefix="Brand Identity"
        titleHighlight="questions"
        items={LOGO_FAQS}
        surface="bg-[#FFFFFF]"
      />

      {/* 7. SIGNATURE CONVERSION CTA */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] p-8 sm:p-14 text-center text-white shadow-[0_18px_42px_rgba(30,73,99,0.18)]">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-3">
              <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Brand Identity + Web Ready</span>
            </div>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase tracking-tight mb-4 max-w-4xl mx-auto [text-wrap:balance] leading-[0.98] sm:leading-[0.95]">
              Need Strategy Before{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">committing?</span>
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-sky-50/90 mb-7 max-w-2xl mx-auto leading-relaxed">
              Book a free discovery call or reach Floraxen Labs directly on WhatsApp or email to plan your logo and brand rollout.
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
                href={buildWhatsAppUrl('Hi Floraxen Labs, I have a question about your Logo Design & Brand Identity packages.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>WhatsApp Studio</span>
              </a>
              <a
                href={buildMailtoUrl('Logo Design & Brand Identity Inquiry')}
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
