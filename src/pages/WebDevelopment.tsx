import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AppWindow,
  ArrowRight,
  BedDouble,
  Check,
  Code2,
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
import { useCurrency } from '@/context/CurrencyContext';
import {
  aiSoftwareServices,
  businessWebsiteTiers,
  doctorPortfolio,
  webDevelopmentCategories,
  websiteServices,
} from '@/data/pricingData';
import { buildMailtoUrl, buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';
import webDevHeroImg from '@/assets/images/service_web_engineering_1796965465324.jpg';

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

const CATEGORY_TO_PACKAGE: Record<string, string> = {
  'Landing Pages': websiteServices[1].name,
  'Business Websites': `Business Website — ${businessWebsiteTiers[1].name} (${businessWebsiteTiers[1].pages})`,
  'E-commerce': 'Custom E-commerce / Booking / Web App Quote',
  'Hotel Booking Systems': 'Custom E-commerce / Booking / Web App Quote',
  'Website Redesign': websiteServices[2].name,
  'Website Fixes': websiteServices[0].name,
  'Custom CRM': aiSoftwareServices[0].name,
  'Web Applications': 'Custom E-commerce / Booking / Web App Quote',
  Maintenance: 'Custom E-commerce / Booking / Web App Quote',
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
  const { currency } = useCurrency();
  const [selectedPackage, setSelectedPackage] = useState<string>(
    `Business Website — ${businessWebsiteTiers[1].name} (${businessWebsiteTiers[1].pages})`
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('Business Websites');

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

      {/* 1. UNIQUE HERO */}
      <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex justify-center lg:justify-start mb-4">
            <Breadcrumbs items={[{ label: 'Web Development' }]} light />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 text-center lg:text-left">
              <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-extrabold uppercase tracking-[0.14em] text-[#CEFB3D] mb-4">
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                Conversion-First Web Engineering
              </p>

              <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-black uppercase leading-[0.9] tracking-tight text-white mb-4 [text-wrap:balance]">
                Web Development &amp;{' '}
                <span className="font-kage lowercase italic text-[#CEFB3D]">digital systems</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-sky-50/95 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-6">
                Fast, responsive, SEO-ready websites, conversion landing pages, e-commerce stores, booking engines, custom CRMs, and reliable web applications engineered for measurable business growth.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-6">
                <a
                  href="#inquiry-form"
                  className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading px-6 py-3.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[46px]"
                >
                  <span>Start Website Brief</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={buildWhatsAppUrl('Hello Floraxen Labs, I would like to discuss a Web Development project.')}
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
                  src={webDevHeroImg}
                  alt="Floraxen Labs modern multi-device web development showcase across desktop SaaS portal, e-commerce, and mobile UI"
                  className="w-full h-64 sm:h-80 object-cover rounded-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COMPLETE 9-CATEGORY WEB DEVELOPMENT CAPABILITIES */}
      <section className="py-12 sm:py-16 bg-[#FFFFFF] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              9 Specialized Build Categories
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              Every Web Solution{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">under one roof</span>
            </h2>
            <p className="text-sm sm:text-base text-body">
              Explore all nine web engineering categories below — fixed existing pricing is preserved alongside honest Custom Scoped Quotes for complex builds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {webDevelopmentCategories.map((cat) => {
              const Icon = categoryIcons[cat.id] ?? Globe;
              const targetPkg = CATEGORY_TO_PACKAGE[cat.name] ?? 'Custom E-commerce / Booking / Web App Quote';
              return (
                <div
                  key={cat.id}
                  className="bento-tile bg-[#F4F9FD] rounded-3xl border border-slate-200/90 p-6 flex flex-col"
                >
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#075985] bg-[#ECFCCB] border border-lime-300 px-3 py-1 rounded-full">
                      {cat.linkedPrice ? 'Published Rate' : 'Custom Quote'}
                    </span>
                  </div>

                  <h3 className="font-krisha text-xl sm:text-2xl tracking-wide text-heading mb-1.5">{cat.name}</h3>
                  <p className="text-sm text-body leading-relaxed mb-4">{cat.summary}</p>

                  <ul className="space-y-1.5 mb-5 flex-1">
                    {cat.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2 text-xs sm:text-sm font-medium text-heading">
                        <Check className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-4 border-t border-slate-200/80">
                    {cat.linkedPrice ? (
                      <div className="font-sugo text-2xl sm:text-3xl font-black text-heading tabular-nums mb-1">
                        <AnimatedPrice currencyKey={`wd-cat-${cat.id}-${currency}`} value={cat.linkedPrice[currency]} />
                      </div>
                    ) : (
                      <div className="font-krisha text-lg text-[#0284C7] mb-1">Custom Scoped Quote</div>
                    )}
                    <p className="text-xs text-body mb-3">{cat.pricingNote}</p>
                    <button
                      type="button"
                      onClick={() => scrollToForm(targetPkg, cat.name)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#0284C7] border border-sky-200 text-heading hover:text-white text-xs sm:text-sm font-extrabold transition-all cursor-pointer min-h-[40px]"
                    >
                      <span>Inquire About {cat.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. PRESERVED WEB DEVELOPMENT PRICING PLANS */}
      <section id="pricing" className="py-12 sm:py-16 bg-[#F4F9FD] border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              Preserved Fixed Launch Tiers
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              Business Website{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">packages</span>
            </h2>
            <p className="text-sm sm:text-base text-body mb-5">
              All original Starter, Professional, Expansion, Redesign, Fix, Custom CRM, and Doctor Profile rates synced to your selected currency.
            </p>
            <CurrencySwitcher />
          </div>

          {/* 3-Tier Business Website Plans */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-6xl mx-auto mt-8 mb-10">
            {businessWebsiteTiers.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-3xl p-6 sm:p-7 border flex flex-col bento-tile ${
                  tier.recommended
                    ? 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white shadow-xl'
                    : 'bg-white border-slate-200/90 text-heading shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="font-krisha text-2xl tracking-wide">{tier.name}</h3>
                  {tier.recommended && (
                    <span className="px-3 py-1 rounded-full bg-[#CEFB3D] text-heading text-[11px] font-extrabold uppercase tracking-wider">
                      Popular
                    </span>
                  )}
                </div>
                <p className={`text-sm font-semibold mb-4 ${tier.recommended ? 'text-sky-100' : 'text-[#0284C7]'}`}>
                  {tier.pages}
                </p>
                <div
                  className={`font-sugo text-4xl sm:text-5xl font-black tabular-nums mb-5 pb-5 border-b break-words ${
                    tier.recommended ? 'border-white/20' : 'border-slate-200/80'
                  }`}
                >
                  <AnimatedPrice currencyKey={`wd-tier-${tier.id}-${currency}`} value={tier.price[currency]} />
                </div>

                <ul className="space-y-2 mb-6 flex-1 text-sm">
                  <li className={`flex items-start gap-2 ${tier.recommended ? 'text-white' : 'text-body'}`}>
                    <Check className={`w-4 h-4 shrink-0 mt-0.5 ${tier.recommended ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`} aria-hidden="true" />
                    <span>Custom responsive layout ({tier.pages})</span>
                  </li>
                  <li className={`flex items-start gap-2 ${tier.recommended ? 'text-white' : 'text-body'}`}>
                    <Check className={`w-4 h-4 shrink-0 mt-0.5 ${tier.recommended ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`} aria-hidden="true" />
                    <span>SEO metadata, schema &amp; fast performance</span>
                  </li>
                  <li className={`flex items-start gap-2 ${tier.recommended ? 'text-white' : 'text-body'}`}>
                    <Check className={`w-4 h-4 shrink-0 mt-0.5 ${tier.recommended ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`} aria-hidden="true" />
                    <span>Inquiry forms &amp; WhatsApp lead connection</span>
                  </li>
                </ul>

                <button
                  type="button"
                  onClick={() =>
                    scrollToForm(`Business Website — ${tier.name} (${tier.pages})`, 'Business Websites')
                  }
                  className={`mt-auto w-full py-3 px-5 rounded-full text-center text-sm font-extrabold transition-all cursor-pointer min-h-[46px] ${
                    tier.recommended
                      ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-heading'
                      : 'bg-[#E0F2FE] hover:bg-[#0284C7] text-heading hover:text-white'
                  }`}
                >
                  Select {tier.name}
                </button>
              </div>
            ))}
          </div>

          {/* Individual Fixed-Scope Web Services */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-10">
            {[
              { item: websiteServices[1], cat: 'Landing Pages' },
              { item: websiteServices[2], cat: 'Website Redesign' },
              { item: websiteServices[0], cat: 'Website Fixes' },
              { item: aiSoftwareServices[0], cat: 'Custom CRM' },
            ].map(({ item, cat }) => (
              <div
                key={item.id}
                className="bento-tile bg-white rounded-3xl border border-slate-200/90 p-6 flex flex-col"
              >
                <h3 className="font-krisha text-xl tracking-wide text-heading mb-1.5">{item.name}</h3>
                <p className="text-sm text-body leading-relaxed mb-4 flex-1">{item.tagline}</p>
                <div className="pt-4 border-t border-slate-200/80">
                  <div className="font-sugo text-2xl sm:text-3xl font-black text-heading tabular-nums mb-1 break-words">
                    <AnimatedPrice currencyKey={`wd-indiv-${item.id}-${currency}`} value={item.price[currency]} />
                  </div>
                  {item.qualifier && <p className="text-xs text-body mb-3">{item.qualifier}</p>}
                  <button
                    type="button"
                    onClick={() => scrollToForm(item.name, cat)}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sky-100 hover:bg-[#0284C7] text-heading hover:text-white text-xs font-extrabold transition-all cursor-pointer min-h-[38px]"
                  >
                    <span>Select Plan</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Preserved Doctor Portfolio / Digital Doctor Profile Spotlight */}
          <div className="bg-white rounded-3xl border border-sky-200 p-6 sm:p-8 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center">
                    <Stethoscope className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-700">
                    {doctorPortfolio.offerLabel[currency]}
                  </span>
                </div>
                <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide text-heading mb-1.5">
                  {doctorPortfolio.name}
                </h3>
                <p className="text-[#0284C7] font-medium text-sm mb-4">{doctorPortfolio.tagline}</p>

                <div className="flex items-end gap-2.5 mb-1">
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
                      <span className="font-sugo text-4xl font-black text-heading tabular-nums">
                        {doctorPortfolio.offer[currency]}
                      </span>
                    }
                  />
                  <span className="text-xs text-body mb-1">{doctorPortfolio.offerQualifier}</span>
                </div>
                <p className="text-xs text-body mb-5">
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
                  className="inline-flex items-center justify-center gap-2 bg-[#0284C7] hover:bg-[#075985] text-white px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold shadow-sm transition-all cursor-pointer min-h-[44px]"
                >
                  <span>Select Doctor Profile</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="lg:col-span-3 bg-[#F4F9FD] rounded-3xl p-5 border border-sky-100">
                <p className="font-krisha text-lg tracking-wide text-heading mb-3">What&apos;s Included</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
                  {doctorPortfolio.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs sm:text-sm text-body">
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

      {/* 4. DEDICATED WEB DEVELOPMENT INQUIRY FORM */}
      <section id="inquiry-form" className="py-12 sm:py-16 bg-[#FFFFFF] scroll-mt-24 border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              Project Architecture Brief
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              Scope Your{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">web project</span>
            </h2>
            <p className="text-sm sm:text-base text-body">
              Share your selected website category, page count, required integrations, and reference links. We will send an accurate build plan via email and WhatsApp.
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

      {/* 6. CONVERSION CTA */}
      <section className="py-12 sm:py-16 bg-[#FFFFFF] border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#075985] text-white p-7 sm:p-10 text-center shadow-xl">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#CEFB3D] mb-3">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              Ready to Launch Fast?
            </div>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase leading-[0.92] mb-3">
              Talk Architecture With{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">floraxen labs</span>
            </h2>
            <p className="text-sm sm:text-base text-sky-100 max-w-xl mx-auto mb-7">
              Book a free discovery call, message us directly on WhatsApp, or email our engineering team to review your website roadmap.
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
                href={buildWhatsAppUrl('Hi Floraxen Labs, I want to discuss a Web Development project.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white px-5 py-3.5 rounded-full text-sm font-bold transition-all min-h-[46px]"
              >
                <MessageCircle className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
                <span>WhatsApp Studio</span>
              </a>
              <a
                href={buildMailtoUrl('Web Development Project Inquiry')}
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
