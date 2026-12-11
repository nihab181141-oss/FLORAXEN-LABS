import { useState } from 'react';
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
  Sparkles,
  Type,
} from 'lucide-react';
import Seo, { SITE_URL } from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import CurrencySwitcher, { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';
import ServiceSectionFaq from '@/components/service-pages/ServiceSectionFaq';
import LogoInquiryForm from '@/components/forms/LogoInquiryForm';
import { useCurrency } from '@/context/CurrencyContext';
import { logoDesignTiers } from '@/data/pricingData';
import { buildMailtoUrl, buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';
import brandIdentityHeroImg from '@/assets/images/service_brand_identity_1796965461983.jpg';

const DELIVERABLE_GROUPS = [
  {
    icon: PenTool,
    title: 'Core Brand Marks',
    description: 'Bespoke marks engineered from scratch for instant recognition at any scale.',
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
    description: 'Clear, documented design tokens your team and web developers can apply immediately.',
    items: [
      'Brand typography pairing & hierarchy',
      'Primary & accent brand color palette',
      'Verified HEX, RGB & CMYK color codes',
      'Clearspace & minimum size guidelines',
    ],
  },
  {
    icon: FileCode2,
    title: 'Production Files & Brand Rollout',
    description: 'Every vector and raster asset validated for digital, print, and agency handoff.',
    items: [
      'Editable vector SVG source files',
      'Transparent PNG, high-res JPG & PDF files',
      'Comprehensive Brand Guideline PDF',
      'Social media kits & stationery suite (tier-dependent)',
    ],
  },
];

const CRAFT_STEPS = [
  {
    step: '01',
    title: 'Discovery & Positioning',
    desc: 'We audit your business description, target audience, brand personality, and competitor landscape before sketching a single line.',
  },
  {
    step: '02',
    title: 'Original Concept Exploration',
    desc: 'Receive 2 to 4 bespoke creative directions tailored to your industry — zero recycled stock templates or clip-art marks.',
  },
  {
    step: '03',
    title: 'Structured Refinement',
    desc: 'Iterate with dedicated revision rounds to dial in geometry, kerning, proportions, and palette balance.',
  },
  {
    step: '04',
    title: 'Complete Handoff Kit',
    desc: 'Download organized folders containing Editable SVG, PNG, JPG, PDF, and Brand Guideline PDF ready for web and print.',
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
  const { currency } = useCurrency();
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

      {/* 1. UNIQUE HERO SECTION */}
      <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex justify-center lg:justify-start mb-4">
            <Breadcrumbs items={[{ label: 'Logo & Branding' }]} light />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 text-center lg:text-left">
              <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-extrabold uppercase tracking-[0.14em] text-[#CEFB3D] mb-4">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                International Brand Identity Craft
              </p>

              <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-black uppercase leading-[0.9] tracking-tight text-white mb-4 [text-wrap:balance]">
                Logo Design &amp;{' '}
                <span className="font-kage lowercase italic text-[#CEFB3D]">brand identity</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-sky-50/95 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-6">
                Original brand architecture designed for clarity, authority, and longevity across websites, mobile interfaces, print collateral, and social channels — backed by structured files in every format.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-6">
                <a
                  href="#inquiry-form"
                  className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading px-6 py-3.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[46px]"
                >
                  <span>Start Brand Brief</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={buildWhatsAppUrl('Hello Floraxen Labs, I want to discuss a Logo Design & Brand Identity project.')}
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
                  src={brandIdentityHeroImg}
                  alt="Floraxen Labs bespoke brand identity guidelines, custom monogram mark, and color swatch showcase"
                  className="w-full h-64 sm:h-80 object-cover rounded-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SERVICE OVERVIEW & DETAILED DELIVERABLES */}
      <section className="py-12 sm:py-16 bg-[#FFFFFF] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              Complete Brand System Architecture
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              Built to Perform Across{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">every medium</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Every asset is engineered mathematically on clean vector grids so your logo remains crisp from a 16px browser favicon to full-size signage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {DELIVERABLE_GROUPS.map((group) => {
              const Icon = group.icon;
              return (
                <div
                  key={group.title}
                  className="bento-tile bg-[#F4F9FD] p-6 rounded-3xl border border-slate-200/90 flex flex-col"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-krisha text-xl tracking-wide text-heading mb-1.5">{group.title}</h3>
                  <p className="text-xs sm:text-sm text-body leading-relaxed mb-4">{group.description}</p>
                  <ul className="space-y-2 mt-auto pt-3 border-t border-slate-200/70">
                    {group.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-heading font-medium">
                        <Check className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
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

      {/* 3. THREE-TIER PRICING WITH SYNCED MULTI-CURRENCY */}
      <section id="pricing" className="py-12 sm:py-16 bg-[#F4F9FD] border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              Fixed Market Pricing · Transparent Scope
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              Three Brand Identity{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">packages</span>
            </h2>
            <p className="text-sm sm:text-base text-body mb-5">
              One-time project pricing with exact deliverables, revision limits, and validated production formats.
            </p>
            <CurrencySwitcher />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 mt-8">
            {logoDesignTiers.map((tier) => (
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
                  <div className="flex items-baseline gap-2">
                    <span className="font-sugo text-4xl sm:text-5xl font-black tabular-nums">
                      <AnimatedPrice currencyKey={`logo-${tier.id}-${currency}`} value={tier.price[currency]} />
                    </span>
                    <span className={`text-xs font-bold uppercase ${tier.recommended ? 'text-sky-100' : 'text-body'}`}>
                      {tier.billingCycle}
                    </span>
                  </div>
                  <div className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold ${tier.recommended ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`}>
                    <span>{tier.deliveryTime}</span>
                    <span>·</span>
                    <span>{tier.revisions}</span>
                  </div>
                </div>

                <ul className="space-y-2.5 mb-6 flex-1">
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

                {tier.fileFormats && (
                  <div className="mb-5">
                    <p className={`text-[11px] font-extrabold uppercase tracking-wider mb-1.5 ${tier.recommended ? 'text-sky-100' : 'text-body'}`}>
                      Included File Formats
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {tier.fileFormats.map((fmt) => (
                        <span
                          key={fmt}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            tier.recommended
                              ? 'bg-white/15 text-white border border-white/20'
                              : 'bg-[#F4F9FD] text-heading border border-slate-200'
                          }`}
                        >
                          {fmt}
                        </span>
                      ))}
                    </div>
                  </div>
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
        </div>
      </section>

      {/* 4. CRAFT PROCESS SECTION */}
      <section className="py-12 sm:py-16 bg-[#FFFFFF] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-1.5">
                How We Design
              </p>
              <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92]">
                From Brief to{' '}
                <span className="font-kage lowercase italic text-[#0284C7]">vector perfection</span>
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-heading bg-[#ECFCCB] border border-lime-300 px-4 py-2 rounded-full">
              <ShieldCheck className="w-4 h-4 text-[#075985]" aria-hidden="true" />
              <span>100% Original Vector Artwork — Commercial Ownership Included</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {CRAFT_STEPS.map((step) => (
              <div
                key={step.step}
                className="bento-tile bg-white rounded-3xl border border-slate-200/90 p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-sugo text-4xl font-black text-[#0284C7]/25 leading-none block mb-3">
                    {step.step}
                  </span>
                  <h3 className="font-krisha text-xl tracking-wide text-heading mb-2">{step.title}</h3>
                  <p className="text-sm text-body leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. DEDICATED LOGO & BRAND IDENTITY INQUIRY FORM */}
      <section id="inquiry-form" className="py-12 sm:py-16 bg-[#F4F9FD] scroll-mt-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              Project Discovery Brief
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              Submit Your{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">brand brief</span>
            </h2>
            <p className="text-sm sm:text-base text-body">
              Share your brand direction, preferred deliverables, and timeline. Submissions route directly to our design studio via email and WhatsApp.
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

      {/* 7. CONVERSION CTA */}
      <section className="py-12 sm:py-16 bg-[#F4F9FD] border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#075985] text-white p-7 sm:p-10 text-center shadow-xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#CEFB3D] mb-3">
              <Award className="w-4 h-4" aria-hidden="true" />
              Brand + Web Bundle Ready
            </div>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase leading-[0.92] mb-3">
              Need Strategy Before{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">committing?</span>
            </h2>
            <p className="text-sm sm:text-base text-sky-100 max-w-xl mx-auto mb-7">
              Book a free discovery call or chat directly with our studio on WhatsApp or email to plan your logo and rollout timeline.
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
                href={buildWhatsAppUrl('Hi Floraxen Labs, I have a question about your Logo Design & Brand Identity packages.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white px-5 py-3.5 rounded-full text-sm font-bold transition-all min-h-[46px]"
              >
                <MessageCircle className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
                <span>WhatsApp Studio</span>
              </a>
              <a
                href={buildMailtoUrl('Logo Design & Brand Identity Inquiry')}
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
