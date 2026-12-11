import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  AppWindow,
  ArrowRight,
  BedDouble,
  Check,
  Cpu,
  Globe,
  Layers,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Wrench,
} from 'lucide-react';
import Seo, { SITE_URL } from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import CurrencySwitcher, { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';
import ServiceSectionFaq from '@/components/service-pages/ServiceSectionFaq';
import WebDevInquiryForm from '@/components/forms/WebDevInquiryForm';
import { useCurrency, type Currency } from '@/context/CurrencyContext';
import { usePricing } from '@/context/PricingContext';
import type { SimpleService } from '@/data/pricingData';
import { buildMailtoUrl, buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';
import { cn } from '@/lib/utils';

const CURRENCIES: Currency[] = ['BDT', 'USD', 'EUR'];

const HERO_HIGHLIGHTS = [
  { value: '9', label: 'Web Build Categories', bg: 'bg-white text-heading' },
  { value: 'SEO', label: 'Schema & Speed Built-In', bg: 'bg-[#CEFB3D] text-heading' },
  { value: 'Mobile', label: 'Responsive By Default', bg: 'bg-[#E0F2FE] text-heading' },
  { value: 'Custom', label: 'CRMs & Web Apps', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

const categoryIcons: Record<string, typeof Globe> = {
  'landing-pages': Layers,
  'business-websites': Globe,
  'e-commerce': ShoppingBag,
  'hotel-booking-systems': BedDouble,
  'website-redesign': RefreshCw,
  'website-fixes': Wrench,
  'custom-crm': Cpu,
  'web-applications': AppWindow,
  maintenance: ShieldCheck,
};

const categorySurfaces = [
  'bg-white border-sky-100 text-heading',
  'bg-sky-50/90 border-sky-200 text-heading',
  'bg-[#ECFCCB] border-lime-300/70 text-heading',
  'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
  'bg-white border-slate-200 text-heading',
  'bg-[#075985] border-sky-800/40 text-white',
];

const WEB_CARD_TINTS = [
  'bg-white border-sky-100',
  'bg-sky-50/90 border-sky-200',
  'bg-[#ECFCCB] border-lime-300/70',
  'bg-white border-slate-200',
];

const DEFAULT_WEB_CARD_ORDER: Record<string, number> = {
  'landing-page': 0,
  'website-redesign': 1,
  'website-fix': 2,
  'custom-crm': 3,
};

const SERVICE_ID_TO_CATEGORY: Record<string, string> = {
  'landing-page': 'Landing Pages',
  'website-redesign': 'Website Redesign',
  'website-fix': 'Website Fixes',
  'custom-crm': 'Custom CRM',
};

const WEB_FAQS = [
  {
    q: 'Why do E-commerce, Hotel Booking Systems, and Web Applications show Custom Scoped Quote?',
    a: 'We preserve transparent fixed pricing for Landing Pages, Business Websites, Website Redesigns, Website Fixes, Custom CRMs, and Digital Doctor Profiles. Complex stores, room-inventory calendars, and custom SaaS/web apps depend heavily on payment gateways, integrations, and roles, so we scope exact pricing after reviewing your requirements rather than guessing.',
  },
  {
    q: 'Are your websites mobile-responsive and SEO-ready out of the box?',
    a: 'Yes. Every Floraxen Labs build includes responsive mobile/tablet/desktop layouts, semantic HTML structure, clean canonical metadata, Open Graph cards, sitemap compatibility, and fast Core Web Vitals performance.',
  },
  {
    q: 'Can you fix or redesign an existing website without rebuilding from scratch?',
    a: 'Yes. Use our Website Fix / Technical Consultation package for bugs, speed, forms, or DNS issues, or our Website Redesign range to modernize UX while preserving your existing content and URLs.',
  },
  {
    q: 'Do you connect WhatsApp, forms, and AI assistants directly into the site?',
    a: 'Yes. Every project includes structured inquiry forms, optional WhatsApp hooks, and smooth integration readiness for our AI Chatbots and CRM Automation workflows.',
  },
  {
    q: 'What is included in the Doctor Portfolio / Digital Doctor Profile launch offer?',
    a: 'Doctors and clinicians receive a dedicated online identity including biography, degrees, chambers, interactive directions, appointment booking, WhatsApp/email links, SEO structure, and ongoing platform maintenance.',
  },
];

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Custom Web Development & Engineering Services',
  serviceType: 'Web Development, Custom CRM & Web Applications',
  description:
    'Landing pages, multi-page business websites, e-commerce storefronts, hotel booking systems, website redesigns, website fixes, custom CRMs, web applications, and maintenance.',
  url: `${SITE_URL}/web-development`,
  provider: { '@id': `${SITE_URL}/#organization` },
  areaServed: 'Worldwide',
};

export default function WebDevelopment() {
  const { currency, setCurrency } = useCurrency();
  const {
    businessWebsiteTiers,
    websiteServices,
    aiSoftwareServices,
    doctorPortfolio,
    webDevelopmentCategories,
  } = usePricing();

  const defaultTier = businessWebsiteTiers.find((t) => t.recommended) || businessWebsiteTiers[1] || businessWebsiteTiers[0];
  const [selectedPackage, setSelectedPackage] = useState<string>(
    defaultTier ? `Business Website — ${defaultTier.name} (${defaultTier.pages})` : 'Custom E-commerce / Booking / Web App Quote'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('Business Websites');

  const landingSvc = websiteServices.find((s) => s.id === 'landing-page') || websiteServices[1];
  const redesignSvc = websiteServices.find((s) => s.id === 'website-redesign') || websiteServices[2];
  const fixSvc = websiteServices.find((s) => s.id === 'website-fix') || websiteServices[0];
  const crmSvc = aiSoftwareServices.find((s) => s.id === 'custom-crm') || aiSoftwareServices[0];

  const categoryToPackage: Record<string, string> = {
    'Landing Pages': landingSvc?.name || 'Landing Page / 1-Page Website',
    'Business Websites': defaultTier
      ? `Business Website — ${defaultTier.name} (${defaultTier.pages})`
      : 'Business Website',
    'E-commerce': 'Custom E-commerce / Booking / Web App Quote',
    'Hotel Booking Systems': 'Custom E-commerce / Booking / Web App Quote',
    'Website Redesign': redesignSvc?.name || 'Website Redesign',
    'Website Fixes': fixSvc?.name || 'Website Fix / Technical Consultation',
    'Custom CRM': crmSvc?.name || 'Custom CRM',
    'Web Applications': 'Custom E-commerce / Booking / Web App Quote',
    Maintenance: 'Custom E-commerce / Booking / Web App Quote',
  };

  const webPlacedServices: SimpleService[] = [
    ...websiteServices.filter(
      (s) => (s.placement || (s.id === 'automation-existing-website' ? 'ai-automation' : 'web-development')) === 'web-development'
    ),
    ...aiSoftwareServices.filter(
      (s) => (s.placement || (s.id === 'custom-crm' ? 'web-development' : 'ai-automation')) === 'web-development'
    ),
  ].sort(
    (a, b) => (DEFAULT_WEB_CARD_ORDER[a.id] ?? 100) - (DEFAULT_WEB_CARD_ORDER[b.id] ?? 100)
  );

  const scrollToForm = (pkgName: string, categoryName?: string) => {
    setSelectedPackage(pkgName);
    if (categoryName) {
      setSelectedCategory(categoryName);
    }
    const el = document.getElementById('inquiry-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <Seo
        title="Web Development & Digital Platforms | Floraxen Labs"
        description="Custom websites, landing pages, e-commerce, hotel booking portals, custom CRMs, website fixes, and web applications in BDT, USD, and EUR."
        path="/web-development"
        keywords="web development agency, business website Bangladesh, ecommerce development, hotel booking system, custom CRM, website redesign, Floraxen Labs"
        jsonLd={serviceSchema}
      />

      {/* 1. COMPACT SIGNATURE HERO (NO IMAGES) */}
      <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <Breadcrumbs items={[{ label: 'Web Development' }]} light className="mb-5" />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase leading-[0.98] sm:leading-[0.94] tracking-tight mb-4 [text-wrap:balance] text-white max-w-4xl mx-auto">
              Web Development &amp;{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                digital systems
              </span>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium leading-relaxed max-w-2xl mx-auto mb-7">
              Fast, mobile-responsive websites, landing pages, e-commerce storefronts, booking portals, custom CRMs, and technical fixes engineered for real conversion.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-3.5 mb-9">
              <a
                href="#inquiry-form"
                className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all min-h-[44px]"
              >
                <span>Start Website Brief</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </a>
              <a
                href={buildWhatsAppUrl('Hello Floraxen Labs, I would like to discuss a Web Development project.')}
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

      {/* 2. PRESERVED WEB DEVELOPMENT PRICING RIGHT AT TOP */}
      <section id="pricing" className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2.5">
              Special Launch Pricing · Transparent Web Packages
            </p>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-3.5 leading-[0.98] sm:leading-[0.95] [text-wrap:balance]">
              Modern Websites,{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">priced fairly</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium mb-6 leading-relaxed">
              All original Business Website, Landing Page, Redesign, Fix, Custom CRM, and Doctor Profile rates synced live.
            </p>
            <div className="flex flex-col items-center gap-2.5">
              <CurrencySwitcher />
              <span className="text-[11px] font-bold tracking-wide text-slate-500">
                Switch or compare BDT, USD &amp; EUR website pricing live
              </span>
            </div>
          </div>

          {/* 3-Tier Business Website Plans (White / Cobalt / Acid-Lime triad) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 max-w-6xl mx-auto mb-10 items-stretch">
            {businessWebsiteTiers.map((tier, idx) => {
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
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                    <h3 className={cn('font-krisha text-2xl sm:text-3xl tracking-wide leading-[1.1] break-words min-w-0', popular ? 'text-white' : 'text-heading')}>
                      Business Website · {tier.name}
                    </h3>
                    {popular && (
                      <span className="text-xs font-extrabold text-[#CEFB3D] shrink-0">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className={cn('text-sm font-bold mb-5', popular ? 'text-sky-100' : 'text-[#0284C7]')}>
                    {tier.pages}
                  </p>

                  <div className="mb-6 pb-5 border-b border-current/15">
                    <div className="font-sugo text-4xl sm:text-5xl xl:text-[3.5rem] font-black tabular-nums leading-[0.98] break-words">
                      <AnimatedPrice
                        currencyKey={`wd-tier-${tier.id}-${currency}`}
                        value={
                          <span className={popular ? 'text-[#CEFB3D]' : 'text-heading'}>
                            {tier.price[currency]}
                          </span>
                        }
                      />
                    </div>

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

                  <ul className="space-y-2.5 mb-6 flex-1 text-sm font-semibold leading-snug">
                    <li className="flex items-start gap-2">
                      <Check className={cn('w-4 h-4 shrink-0 mt-0.5', popular ? 'text-[#CEFB3D]' : 'text-heading')} aria-hidden="true" />
                      <span>Custom responsive layout ({tier.pages})</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className={cn('w-4 h-4 shrink-0 mt-0.5', popular ? 'text-[#CEFB3D]' : 'text-heading')} aria-hidden="true" />
                      <span>SEO metadata, schema &amp; fast performance</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className={cn('w-4 h-4 shrink-0 mt-0.5', popular ? 'text-[#CEFB3D]' : 'text-heading')} aria-hidden="true" />
                      <span>Inquiry forms &amp; WhatsApp lead connection</span>
                    </li>
                  </ul>

                  <button
                    type="button"
                    onClick={() =>
                      scrollToForm(`Business Website — ${tier.name} (${tier.pages})`, 'Business Websites')
                    }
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

          {/* Individual Fixed-Scope Web & CRM Services */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 max-w-6xl mx-auto mb-10">
            {webPlacedServices.map((item, idx) => {
              const cat = SERVICE_ID_TO_CATEGORY[item.id] || 'Web Applications';
              const tint = WEB_CARD_TINTS[idx % WEB_CARD_TINTS.length];
              return (
                <div
                  key={item.id}
                  className={cn('bento-tile min-w-0 p-6 sm:p-7 flex flex-col shadow-sm text-heading', tint)}
                >
                  <h3 className="font-krisha text-xl tracking-wide text-heading leading-[1.12] mb-2 break-words">{item.name}</h3>
                  <p className="text-sm text-body leading-relaxed mb-5 flex-1">{item.tagline}</p>
                  <div className="pt-5 border-t border-sky-200/70">
                    <div className="font-sugo text-2xl sm:text-3xl font-black text-heading tabular-nums leading-[1.02] mb-1.5 break-words">
                      <AnimatedPrice currencyKey={`wd-indiv-${item.id}-${currency}`} value={item.price[currency]} />
                    </div>
                    {item.qualifier && <p className="text-xs text-body mb-4 leading-relaxed">{item.qualifier}</p>}
                    <button
                      type="button"
                      onClick={() => scrollToForm(item.name, cat)}
                      className="mt-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-sky-100 hover:bg-[#0284C7] text-heading hover:text-white text-xs sm:text-sm font-extrabold transition-all cursor-pointer text-center leading-snug min-h-[40px]"
                    >
                      <span>Select Plan</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Preserved Doctor Portfolio Spotlight */}
          <div className="max-w-6xl mx-auto bg-sky-50/90 rounded-3xl border border-sky-200 p-6 sm:p-9 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-7 lg:gap-9 items-start">
              <div className="lg:col-span-2 min-w-0">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <Stethoscope className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-700">
                    {doctorPortfolio.offerLabel[currency]}
                  </span>
                </div>
                <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide text-heading leading-[1.1] mb-2 break-words">
                  {doctorPortfolio.name}
                </h3>
                <p className="text-[#0284C7] font-medium text-sm mb-5 leading-relaxed">{doctorPortfolio.tagline}</p>

                <div className="flex flex-wrap items-baseline gap-2.5 mb-2">
                  <AnimatedPrice
                    currencyKey={`wd-doc-std-${currency}`}
                    value={
                      <span className="text-body line-through text-base tabular-nums">
                        {doctorPortfolio.standard[currency]}
                      </span>
                    }
                  />
                  <AnimatedPrice
                    currencyKey={`wd-doc-offer-${currency}`}
                    value={
                      <span className="font-sugo text-4xl font-black text-heading tabular-nums leading-[0.98]">
                        {doctorPortfolio.offer[currency]}
                      </span>
                    }
                  />
                  <span className="text-xs text-body">{doctorPortfolio.offerQualifier}</span>
                </div>
                <p className="text-xs text-body mb-6 leading-relaxed">
                  Standard rate {doctorPortfolio.standard[currency]} — plus{' '}
                  <AnimatedPrice
                    currencyKey={`wd-doc-monthly-${currency}`}
                    value={<span className="font-semibold text-heading">{doctorPortfolio.monthly[currency]}</span>}
                  />{' '}
                  ongoing care.
                </p>

                <button
                  type="button"
                  onClick={() => scrollToForm(doctorPortfolio.name, 'Business Websites')}
                  className="inline-flex items-center justify-center gap-2 bg-[#0284C7] hover:bg-[#075985] text-white px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold shadow-sm transition-all cursor-pointer text-center leading-snug min-h-[44px]"
                >
                  <span>Select Doctor Profile</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>

              <div className="lg:col-span-3 bg-white rounded-3xl p-6 border border-sky-100 min-w-0">
                <p className="font-krisha text-lg tracking-wide text-heading mb-4">What&apos;s Included</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
                  {doctorPortfolio.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs sm:text-sm text-body leading-snug">
                      <Check className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COMPLETE 9-CATEGORY WEB CAPABILITIES BENTO */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              9 Specialized Web Build Categories
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3.5 [text-wrap:balance]">
              Every Web Solution{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">under one roof</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Explore all nine build scopes — fixed existing rates are preserved alongside honest Custom Scoped Quotes for stores, booking portals, and custom web apps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {webDevelopmentCategories.map((cat, idx) => {
              const Icon = categoryIcons[cat.id] ?? Globe;
              const targetPkg = categoryToPackage[cat.name] ?? 'Custom E-commerce / Booking / Web App Quote';
              const surface = categorySurfaces[idx % categorySurfaces.length];
              const isDark = surface.includes('text-white');

              return (
                <div
                  key={cat.id}
                  className={cn('bento-tile min-w-0 p-6 sm:p-7 flex flex-col shadow-sm', surface)}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div
                      className={cn(
                        'w-12 h-12 rounded-2xl flex items-center justify-center shrink-0',
                        isDark ? 'bg-white/15 text-[#CEFB3D]' : 'bg-sky-100 text-[#0284C7]'
                      )}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <span
                      className={cn(
                        'text-[11px] font-extrabold uppercase tracking-[0.14em]',
                        isDark ? 'text-[#CEFB3D]' : 'text-[#0284C7]'
                      )}
                    >
                      {cat.linkedPrice ? 'Published Rate' : 'Custom Quote'}
                    </span>
                  </div>

                  <h3 className="font-krisha text-xl sm:text-2xl tracking-wide leading-[1.12] mb-2 break-words">{cat.name}</h3>
                  <p className={cn('text-sm leading-relaxed mb-5', isDark ? 'text-sky-100/90' : 'text-body')}>
                    {cat.summary}
                  </p>

                  <ul className="space-y-2 mb-6 flex-1">
                    {cat.deliverables.map((d) => (
                      <li key={d} className={cn('flex items-start gap-2 text-xs font-medium leading-snug', isDark ? 'text-white/95' : 'text-body')}>
                        <Check className={cn('w-3.5 h-3.5 mt-0.5 shrink-0', isDark ? 'text-[#CEFB3D]' : 'text-[#0284C7]')} aria-hidden="true" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-5 border-t border-current/15">
                    {cat.linkedPrice ? (
                      <div className="font-sugo text-2xl sm:text-3xl font-black tabular-nums leading-[1.02] mb-1.5 break-words">
                        <AnimatedPrice currencyKey={`wd-cat-${cat.id}-${currency}`} value={cat.linkedPrice[currency]} />
                      </div>
                    ) : (
                      <div className={cn('font-krisha text-lg mb-1.5 leading-snug', isDark ? 'text-[#CEFB3D]' : 'text-[#0284C7]')}>
                        Custom Scoped Quote
                      </div>
                    )}
                    <p className={cn('text-xs mb-4 leading-relaxed', isDark ? 'text-sky-100/85' : 'text-body')}>{cat.pricingNote}</p>
                    <button
                      type="button"
                      onClick={() => scrollToForm(targetPkg, cat.name)}
                      className={cn(
                        'inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold transition-all cursor-pointer text-center leading-snug min-h-[40px]',
                        isDark
                          ? 'bg-[#CEFB3D] text-heading hover:bg-[#BEF264]'
                          : 'bg-sky-100/90 text-heading hover:bg-[#0284C7] hover:text-white'
                      )}
                    >
                      <span>Inquire About {cat.name}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. DEDICATED WEB DEVELOPMENT INQUIRY FORM */}
      <section id="inquiry-form" className="py-14 sm:py-20 bg-[#FFFFFF] scroll-mt-24 border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              Project Architecture Brief
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3.5">
              Scope Your{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">web project</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Share your website category, page count, required integrations, and reference links. We will send an accurate build plan via email and WhatsApp.
            </p>
          </div>

          <WebDevInquiryForm
            selectedPackageProp={selectedPackage}
            selectedCategoryProp={selectedCategory}
          />
        </div>
      </section>

      {/* 5. FAQ */}
      <ServiceSectionFaq
        titlePrefix="Web Development"
        titleHighlight="questions"
        items={WEB_FAQS}
        surface="bg-[#F4F9FD]"
      />

      {/* 6. SIGNATURE CONVERSION CTA */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] p-8 sm:p-14 text-center text-white shadow-[0_18px_42px_rgba(30,73,99,0.18)]">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-3">
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Modern Web Engineering + AI Ready</span>
            </div>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase tracking-tight mb-4 max-w-4xl mx-auto [text-wrap:balance] leading-[0.98] sm:leading-[0.95]">
              Talk Architecture With{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">floraxen labs</span>
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-sky-50/90 mb-7 max-w-2xl mx-auto leading-relaxed">
              Book a free discovery call, message us on WhatsApp, or email our engineering team to review your website roadmap.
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
                href={buildWhatsAppUrl('Hi Floraxen Labs, I want to discuss a Web Development project.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>WhatsApp Studio</span>
              </a>
              <a
                href={buildMailtoUrl('Web Development Project Inquiry')}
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
