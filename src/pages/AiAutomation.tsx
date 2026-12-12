import { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  Check,
  Database,
  Mail,
  MessageCircle,
  Send,
  Sparkles,
  Workflow,
} from 'lucide-react';
import Seo, { SITE_URL } from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import CurrencySwitcher, { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';
import FeatureComparison from '@/components/pricing/FeatureComparison';
import WorkflowDemo from '@/components/home/WorkflowDemo';
import ServiceSectionFaq from '@/components/service-pages/ServiceSectionFaq';
import AiAutomationInquiryForm from '@/components/forms/AiAutomationInquiryForm';
import { useCurrency, type Currency } from '@/context/CurrencyContext';
import { usePricing } from '@/context/PricingContext';
import { SUPPORTED_CHANNELS, type SimpleService } from '@/data/pricingData';
import { buildMailtoUrl, buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';
import { cn } from '@/lib/utils';

const CURRENCIES: Currency[] = ['BDT', 'USD', 'EUR'];

const HERO_HIGHLIGHTS = [
  { value: '< 2s', label: 'Instant AI Reply Speed', bg: 'bg-white text-heading' },
  { value: '8+', label: 'Integrated Channels', bg: 'bg-[#CEFB3D] text-heading' },
  { value: '7–14d', label: 'Live System Rollout', bg: 'bg-[#E0F2FE] text-heading' },
  { value: '24/7', label: 'CRM & Lead Sync', bg: 'bg-[#075985] text-white border border-sky-300/25' },
];

const AUTOMATION_CATEGORIES = [
  {
    icon: MessageCircle,
    title: 'WhatsApp, Instagram & Messenger Bots',
    desc: 'Instant 24/7 replies, FAQ handling, product lookups, and comment-to-DM funnels trained on your knowledge.',
    cardSurface: 'bg-white border-sky-100 text-heading',
    iconClass: 'bg-sky-100 text-[#0284C7]',
  },
  {
    icon: CalendarCheck,
    title: 'Lead Qualification & Appointment Sync',
    desc: 'Capture intent, budgets, and timelines automatically and route qualified buyers straight onto Google Calendar.',
    cardSurface: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
    iconClass: 'bg-white/20 text-[#CEFB3D]',
  },
  {
    icon: Database,
    title: 'CRM & Pipeline Synchronization',
    desc: 'Eliminate manual copy-pasting. Every chat, form, or social DM updates deals, tags, and team alerts automatically.',
    cardSurface: 'bg-[#ECFCCB] border-lime-300/80 text-heading',
    iconClass: 'bg-[#CEFB3D] text-heading',
  },
  {
    icon: Bot,
    title: 'Custom AI Assistants & AI Employees',
    desc: 'Internal knowledge agents, research workflows, and end-to-end Full Business Automation systems tailored to your SOPs.',
    cardSurface: 'bg-sky-50 border-sky-200 text-heading',
    iconClass: 'bg-[#0284C7] text-white',
  },
  {
    icon: Send,
    title: 'Multi-Platform Sales Outreach',
    desc: 'AI-personalized lead follow-up sequences across WhatsApp, email, and LinkedIn built to keep deals moving.',
    cardSurface: 'bg-[#075985] border-sky-800/40 text-white',
    iconClass: 'bg-[#CEFB3D] text-heading',
  },
  {
    icon: Workflow,
    title: 'Existing Website Automation',
    desc: 'Add smart chat concierges, webhook pipelines, and instant CRM/WhatsApp handoffs to a website you already own.',
    cardSurface: 'bg-white border-slate-200 text-heading',
    iconClass: 'bg-sky-100 text-[#0284C7]',
  },
];

const AI_FAQS = [
  {
    q: 'How do the Omnichannel Setup Fee and monthly plans work together?',
    a: 'Omnichannel automation starts with a one-time setup fee scoped to your business and selected channels, paired with your ongoing monthly Starter — Essential, Growth — Pro, or Scale — Elite optimization & monitoring tier.',
  },
  {
    q: 'Can you integrate WhatsApp, Instagram, Facebook, Email, and our CRM together?',
    a: 'Yes. We unify WhatsApp, Instagram, Facebook Messenger, LinkedIn, X/Twitter, Email, and website lead channels into a shared pipeline so inquiries never fall through the cracks.',
  },
  {
    q: 'Do we need to rebuild our existing website to add AI Automation?',
    a: 'No. With our "Automation for Existing Website" package, we layer AI chat, smart forms, CRM syncing, and automated follow-ups directly onto your current site.',
  },
  {
    q: 'How long does it take to deploy an AI Automation system?',
    a: 'Focused chatbots and single-channel automations typically launch within 7 to 14 days. Multi-channel CRM architectures and Full Business Automation rollouts are phased over clear milestones.',
  },
  {
    q: 'Is BDT pricing available for the AI Chatbot package?',
    a: 'While USD ($399 – $1,299+) and EUR (€349 – €1,099+) ranges are published directly, local BDT pricing for standalone AI Chatbots is provided via Custom Quote on request according to your volume and channels.',
  },
];

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'AI Automation & Omnichannel Workflow Engineering',
  serviceType: 'AI Automation, Chatbots & Custom AI Assistants',
  description:
    'Omnichannel WhatsApp, Instagram, Facebook, Email & CRM AI automation, AI chatbots, sales automation, and custom AI assistants by Floraxen Labs.',
  url: `${SITE_URL}/ai-automation`,
  provider: { '@id': `${SITE_URL}/#organization` },
  areaServed: 'Worldwide',
};

function splitPricePeriod(rawPrice: string) {
  const idx = rawPrice.indexOf('/');
  if (idx < 0) return { price: rawPrice, period: '' };
  return { price: rawPrice.slice(0, idx).trim(), period: rawPrice.slice(idx + 1).trim() };
}

const AI_CARD_TINTS = [
  'bg-white border-sky-100 text-heading',
  'bg-sky-50/90 border-sky-200 text-heading',
  'bg-[#ECFCCB] border-lime-300/70 text-heading',
  'bg-white border-slate-200 text-heading',
];

export default function AiAutomation() {
  const { currency, setCurrency } = useCurrency();
  const {
    omnichannelSetup,
    omnichannelTiers,
    salesAutomation,
    fullBusinessAutomation,
    aiSoftwareServices,
    websiteServices,
  } = usePricing();
  const [selectedPackage, setSelectedPackage] = useState<string>('Omnichannel Growth — Pro');

  const handleSelectPackage = (pkgName: string) => {
    setSelectedPackage(pkgName);
    const el = document.getElementById('inquiry-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const aiPlacedWebsiteServices = websiteServices.filter(
    (s) => (s.placement || (s.id === 'automation-existing-website' ? 'ai-automation' : 'web-development')) === 'ai-automation'
  );
  const aiPlacedSoftwareServices = aiSoftwareServices.filter(
    (s) => (s.placement || (s.id === 'custom-crm' ? 'web-development' : 'ai-automation')) === 'ai-automation'
  );

  const kickerFor = (svc: SimpleService) => {
    if (svc.id === 'sales-automation') return '3-Month Engagement';
    if (svc.id === 'automation-existing-website') return 'No Rebuild Needed';
    if (svc.id === 'custom-ai-assistant') return 'Workflow AI';
    if (svc.id === 'ai-chatbot') return 'Conversational AI';
    return svc.qualifier || 'Custom AI System';
  };

  const specializedCards = [
    salesAutomation,
    ...aiPlacedWebsiteServices,
    ...aiPlacedSoftwareServices,
  ].map((service, idx) => ({
    service,
    formOption: service.name,
    kicker: kickerFor(service),
    tint: AI_CARD_TINTS[idx % AI_CARD_TINTS.length],
  }));

  return (
    <>
      <Seo
        title="AI Automation & AI Agents | Floraxen Labs"
        description="Automate WhatsApp, Instagram, Facebook, email, CRM pipelines, and customer support 24/7 with Floraxen Labs. Transparent pricing in BDT, USD, and EUR."
        path="/ai-automation"
        keywords="AI automation agency, WhatsApp automation, Instagram DM bot, AI chatbot pricing, sales automation, custom AI assistant, Floraxen Labs"
        jsonLd={serviceSchema}
      />

      {/* 1. COMPACT SIGNATURE HERO (NO IMAGES) */}
      <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <Breadcrumbs items={[{ label: 'AI Automation' }]} light className="mb-5" />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase leading-[0.98] sm:leading-[0.94] tracking-tight mb-4 [text-wrap:balance] text-white max-w-4xl mx-auto">
              AI Automation That Can{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                automate anything
              </span>
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium leading-relaxed max-w-2xl mx-auto mb-7">
              AI automation is our flagship business. Whether you want 24/7 WhatsApp &amp; social DMs, custom AI employees, CRM pipelines, or a bespoke workflow built from scratch — if your team does it repeatedly, we can automate it.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-3.5 mb-9">
              <a
                href="#inquiry-form"
                className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all min-h-[44px]"
              >
                <span>Scope Your Automation</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </a>
              <a
                href={buildWhatsAppUrl('Hello Floraxen Labs, I want to automate workflows for my business.')}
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

      {/* 2. PRESERVED AI AUTOMATION PRICING RIGHT AT TOP */}
      <section id="pricing" className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2.5">
              Exclusive Early Client Program · Transparent AI Rates
            </p>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-3.5 leading-[0.98] sm:leading-[0.95] [text-wrap:balance]">
              One Automation System.{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">multiple channels</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium mb-6 leading-relaxed">
              All Floraxen Labs AI automation setup fees, monthly omnichannel retainers, and custom builds synced across BDT, USD, and EUR.
            </p>
            <div className="flex flex-col items-center gap-2.5">
              <CurrencySwitcher />
              <span className="text-[11px] font-bold tracking-wide text-slate-500">
                Switch or compare BDT, USD &amp; EUR introductory rates live — zero hidden fees
              </span>
            </div>
          </div>

          {/* Setup Fee Banner */}
          <div className="max-w-5xl mx-auto bg-[#ECFCCB] border border-lime-300/80 rounded-3xl p-6 sm:p-7 mb-9 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left min-w-0">
              <p className="font-krisha text-xl sm:text-2xl tracking-wide text-heading leading-snug mb-1">{omnichannelSetup.name}</p>
              <p className="text-sm text-heading/80 leading-relaxed">{omnichannelSetup.qualifier}</p>
            </div>
            <div className="font-sugo text-2xl sm:text-3xl font-black text-[#075985] tabular-nums shrink-0 break-words">
              <AnimatedPrice currencyKey={`ai-omni-setup-${currency}`} value={omnichannelSetup.price[currency]} />
            </div>
          </div>

          {/* 3-Tier Omnichannel Plans (White / Cobalt / Acid-Lime triad matching Home/Pricing) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 max-w-6xl mx-auto mb-7 items-stretch">
            {omnichannelTiers.map((tier, idx) => {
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
                    {tier.positioning}
                  </p>

                  <div className="mb-6 pb-5 border-b border-current/15">
                    <div className="flex items-baseline flex-wrap gap-x-1">
                      <AnimatedPrice
                        currencyKey={`ai-tier-${tier.id}-${currency}`}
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

                  <p className={cn('text-xs sm:text-sm leading-relaxed mb-6 flex-1 font-medium', popular ? 'text-sky-50' : 'text-heading/85')}>
                    <span className="font-extrabold">Channels: </span>
                    {tier.channelExamples}
                  </p>

                  <button
                    type="button"
                    onClick={() => handleSelectPackage(`Omnichannel ${tier.name}`)}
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

          <FeatureComparison />

          {/* Specialized Systems Grid + Full Business Automation Hero Card */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-7 max-w-6xl mx-auto">
            {specializedCards.map(({ service, formOption, kicker, tint }) => (
              <div
                key={service.id}
                className={cn('bento-tile min-w-0 p-6 sm:p-7 flex flex-col shadow-sm', tint)}
              >
                <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2.5">
                  {kicker}
                </p>
                <h3 className="font-krisha text-xl sm:text-2xl tracking-wide text-heading leading-[1.12] mb-2 break-words">{service.name}</h3>
                <p className="text-sm text-body leading-relaxed mb-5 flex-1">{service.tagline}</p>
                <div className="pt-5 border-t border-sky-200/70">
                  <div className="font-sugo text-2xl sm:text-3xl font-black text-heading tabular-nums leading-[1.02] mb-1.5 break-words">
                    <AnimatedPrice currencyKey={`ai-spec-${service.id}-${currency}`} value={service.price[currency]} />
                  </div>
                  {service.qualifier && <p className="text-xs text-body mb-4 leading-relaxed">{service.qualifier}</p>}
                  <button
                    type="button"
                    onClick={() => handleSelectPackage(formOption)}
                    className="mt-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-sky-100 hover:bg-[#0284C7] text-heading hover:text-white text-xs sm:text-sm font-extrabold transition-all cursor-pointer text-center leading-snug min-h-[40px]"
                  >
                    <span>Select Plan</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Full Business Automation Card */}
          <div className="max-w-6xl mx-auto bg-[#075985] text-white rounded-3xl p-6 sm:p-9 border border-sky-400/25 shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl min-w-0">
              <div className="inline-flex items-center gap-2 text-[#CEFB3D] text-xs font-extrabold uppercase tracking-[0.14em] mb-2.5">
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Highest-Value Transformation</span>
              </div>
              <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide leading-[1.1] mb-2.5 break-words">
                {fullBusinessAutomation.name}
              </h3>
              <p className="text-sm text-sky-100 leading-relaxed">
                {fullBusinessAutomation.tagline} Custom scoped to replace manual bottlenecks with dedicated AI digital employees across sales, intake, and operations.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4 shrink-0">
              <div className="font-sugo text-3xl sm:text-4xl font-black tabular-nums leading-[1.02] text-[#CEFB3D] break-words">
                <AnimatedPrice currencyKey={`ai-fba-${currency}`} value={fullBusinessAutomation.price[currency]} />
              </div>
              <button
                type="button"
                onClick={() => handleSelectPackage(fullBusinessAutomation.name)}
                className="inline-flex items-center justify-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading px-6 py-3 rounded-full text-sm font-extrabold transition-all cursor-pointer text-center leading-snug min-h-[44px]"
              >
                <span>Inquire Full Automation</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. USE CASES & SUPPORTED CHANNELS */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              Practical Business Automation
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3.5 [text-wrap:balance]">
              What We Automate{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">every day</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Six core automation pillars engineered to capture every buyer inquiry, remove repetitive admin steps, and keep your team focused.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mb-8">
            {AUTOMATION_CATEGORIES.map((item) => {
              const Icon = item.icon;
              const isDark = item.cardSurface.includes('text-white');
              return (
                <div key={item.title} className={cn('bento-tile min-w-0 p-6 sm:p-7 flex items-start gap-4 shadow-sm', item.cardSurface)}>
                  <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center shrink-0', item.iconClass)}>
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-krisha text-xl tracking-wide leading-[1.12] mb-2 break-words">{item.title}</h3>
                    <p className={cn('text-sm leading-relaxed', isDark ? 'text-sky-100/90' : 'text-body')}>
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl bg-white border border-slate-200/90 p-6 text-center space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7]">
              Custom Workflow Automation — Anything You Need
            </p>
            <p className="text-sm text-body max-w-3xl mx-auto leading-relaxed">
              Need invoice sync, automated reporting, inventory triggers, internal approvals, or multi-API webhooks? Tell us your exact process — we engineer custom AI automation around any stack.
            </p>
            <p className="text-xs sm:text-sm font-semibold text-heading leading-relaxed max-w-3xl mx-auto pt-1">
              {SUPPORTED_CHANNELS.join('  ·  ')}
            </p>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE WORKFLOW DEMO */}
      <WorkflowDemo />

      {/* 5. DEDICATED AI AUTOMATION INQUIRY FORM */}
      <section id="inquiry-form" className="py-14 sm:py-20 bg-[#F4F9FD] scroll-mt-24 border-y border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              Technical Scope Request
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3.5">
              Design Your{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">automation stack</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Tell us which channels and repetitive workflows you want automated. Our engineering team will map out your integrations cleanly.
            </p>
          </div>

          <AiAutomationInquiryForm selectedPackageProp={selectedPackage} />
        </div>
      </section>

      {/* 6. FAQ */}
      <ServiceSectionFaq
        titlePrefix="AI Automation"
        titleHighlight="questions"
        items={AI_FAQS}
        surface="bg-[#FFFFFF]"
      />

      {/* 7. SIGNATURE CONVERSION CTA */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] p-8 sm:p-14 text-center text-white shadow-[0_18px_42px_rgba(30,73,99,0.18)]">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-3">
              24/7 Omnichannel AI Workflows
            </p>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase tracking-tight mb-4 max-w-4xl mx-auto [text-wrap:balance] leading-[0.98] sm:leading-[0.95]">
              Want a Custom Workflow{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">walkthrough?</span>
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-sky-50/90 mb-7 max-w-2xl mx-auto leading-relaxed">
              Book a free 1-on-1 strategy session or connect directly with our engineering team on WhatsApp or email.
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
                href={buildWhatsAppUrl('Hi Floraxen Labs, I want to discuss AI Automation for my business.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>WhatsApp Studio</span>
              </a>
              <a
                href={buildMailtoUrl('AI Automation Consultation Inquiry')}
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
