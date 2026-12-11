import { useState } from 'react';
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
  Zap,
} from 'lucide-react';
import Seo, { SITE_URL } from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import CurrencySwitcher, { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';
import FeatureComparison from '@/components/pricing/FeatureComparison';
import WorkflowDemo from '@/components/home/WorkflowDemo';
import ServiceSectionFaq from '@/components/service-pages/ServiceSectionFaq';
import AiAutomationInquiryForm from '@/components/forms/AiAutomationInquiryForm';
import { useCurrency } from '@/context/CurrencyContext';
import {
  SUPPORTED_CHANNELS,
  aiSoftwareServices,
  fullBusinessAutomation,
  omnichannelSetup,
  omnichannelTiers,
  salesAutomation,
  websiteServices,
} from '@/data/pricingData';
import { buildMailtoUrl, buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';
import aiAutomationHeroImg from '@/assets/images/service_ai_automation_1796965463477.jpg';

const AUTOMATION_CATEGORIES = [
  {
    icon: MessageCircle,
    title: 'WhatsApp, Instagram & Messenger Bots',
    desc: 'Instant 24/7 replies, FAQ handling, product/service lookups, and comment-to-DM funnels trained on your business knowledge.',
  },
  {
    icon: CalendarCheck,
    title: 'Lead Qualification & Appointment Sync',
    desc: 'Capture budgets, intent, and preferences automatically and route qualified buyers straight onto Google Calendar or Cal.com.',
  },
  {
    icon: Database,
    title: 'CRM & Pipeline Synchronization',
    desc: 'Eliminate manual copy-pasting. Every chat, web form, or social DM automatically creates tidy deals, tags, and team notifications.',
  },
  {
    icon: Bot,
    title: 'Custom AI Assistants & AI Employees',
    desc: 'Internal knowledge agents, research workflows, and end-to-end Full Business Automation systems built around your exact SOPs.',
  },
  {
    icon: Send,
    title: 'Multi-Platform Sales Outreach',
    desc: 'AI-personalized lead follow-up sequences across WhatsApp, email, and LinkedIn designed to keep deals moving consistently.',
  },
  {
    icon: Workflow,
    title: 'Existing Website Automation',
    desc: 'Add smart chat concierges, webhook pipelines, and instant WhatsApp/CRM handoffs to any website you already run.',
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

export default function AiAutomation() {
  const { currency } = useCurrency();
  const [selectedPackage, setSelectedPackage] = useState<string>('Omnichannel Growth — Pro');

  const handleSelectPackage = (pkgName: string) => {
    setSelectedPackage(pkgName);
    const el = document.getElementById('inquiry-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const specializedCards = [
    {
      service: salesAutomation,
      formOption: salesAutomation.name,
      badge: '3-Month Engagement',
    },
    {
      service: websiteServices[3], // Automation for Existing Website
      formOption: websiteServices[3].name,
      badge: 'No Rebuild Needed',
    },
    {
      service: aiSoftwareServices[1], // Custom AI Assistant
      formOption: aiSoftwareServices[1].name,
      badge: 'Workflow AI',
    },
    {
      service: aiSoftwareServices[2], // AI Chatbot
      formOption: aiSoftwareServices[2].name,
      badge: 'Conversational AI',
    },
  ];

  return (
    <>
      <Seo
        title="AI Automation & AI Agents | Floraxen Labs"
        description="Automate WhatsApp, Instagram, Facebook, email, CRM pipelines, and customer support 24/7 with Floraxen Labs. Transparent pricing in BDT, USD, and EUR."
        path="/ai-automation"
        keywords="AI automation agency, WhatsApp automation, Instagram DM bot, AI chatbot pricing, sales automation, custom AI assistant, Floraxen Labs"
        jsonLd={serviceSchema}
      />

      {/* 1. UNIQUE HERO */}
      <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex justify-center lg:justify-start mb-4">
            <Breadcrumbs items={[{ label: 'AI Automation' }]} light />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 text-center lg:text-left">
              <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-extrabold uppercase tracking-[0.14em] text-[#CEFB3D] mb-4">
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                24/7 Omnichannel AI Systems
              </p>

              <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-black uppercase leading-[0.9] tracking-tight text-white mb-4 [text-wrap:balance]">
                AI Automation &amp;{' '}
                <span className="font-kage lowercase italic text-[#CEFB3D]">digital workflows</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-sky-50/95 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-6">
                Eliminate slow manual follow-ups. We connect WhatsApp, Instagram, Facebook Messenger, email, calendars, and your CRM into one reliable automation architecture working around the clock.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-6">
                <a
                  href="#inquiry-form"
                  className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading px-6 py-3.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[46px]"
                >
                  <span>Scope Your Automation</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={buildWhatsAppUrl('Hello Floraxen Labs, I want to automate workflows for my business.')}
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
                  src={aiAutomationHeroImg}
                  alt="Floraxen Labs AI automation architecture linking omnichannel messaging, CRM sync, and appointment scheduling"
                  className="w-full h-64 sm:h-80 object-cover rounded-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. USE CASES & SUPPORTED CHANNELS */}
      <section className="py-12 sm:py-16 bg-[#F4F9FD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              Practical Business Automation
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              What We Automate{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">every day</span>
            </h2>
            <p className="text-sm sm:text-base text-body">
              Six core automation pillars engineered to capture every buyer inquiry, remove repetitive admin steps, and keep your team focused.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mb-8">
            {AUTOMATION_CATEGORIES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bento-tile bg-white p-6 rounded-3xl border border-slate-200/90">
                  <div className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-krisha text-xl tracking-wide text-heading mb-1.5">{item.title}</h3>
                  <p className="text-sm text-body leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-3">
              Supported Messaging &amp; Pipeline Integrations
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUPPORTED_CHANNELS.map((ch) => (
                <span
                  key={ch}
                  className="px-3.5 py-1.5 rounded-full bg-[#F4F9FD] border border-sky-200/80 text-xs font-bold text-heading"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE WORKFLOW DEMO (REUSED EXISTING COMPONENT) */}
      <WorkflowDemo />

      {/* 4. PRESERVED AI AUTOMATION PRICING SECTION */}
      <section id="pricing" className="py-12 sm:py-16 bg-[#F4F9FD] border-y border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              Transparent Automation Investment
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              One Automation System.{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">multiple channels</span>
            </h2>
            <p className="text-sm sm:text-base text-body mb-5">
              All existing Floraxen Labs AI automation rates preserved verbatim across BDT, USD, and EUR.
            </p>
            <CurrencySwitcher />
          </div>

          {/* Setup Fee Banner */}
          <div className="max-w-4xl mx-auto bg-[#ECFCCB] border border-lime-300/80 rounded-3xl p-5 sm:p-6 mt-8 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <p className="font-krisha text-xl tracking-wide text-heading">{omnichannelSetup.name}</p>
              <p className="text-sm text-heading/80">{omnichannelSetup.qualifier}</p>
            </div>
            <div className="font-sugo text-2xl sm:text-3xl font-black text-[#075985] tabular-nums">
              <AnimatedPrice currencyKey={`ai-omni-setup-${currency}`} value={omnichannelSetup.price[currency]} />
            </div>
          </div>

          {/* 3-Tier Omnichannel Plans */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-6xl mx-auto mb-6">
            {omnichannelTiers.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-3xl p-6 border flex flex-col bento-tile ${
                  tier.recommended
                    ? 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white shadow-lg'
                    : 'bg-white border-sky-100 text-heading shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-krisha text-xl tracking-wide">{tier.name}</h3>
                  {tier.recommended && (
                    <span className="px-3 py-1 rounded-full bg-[#CEFB3D] text-heading text-[11px] font-extrabold uppercase tracking-wider">
                      Recommended
                    </span>
                  )}
                </div>
                <div className="font-sugo text-3xl sm:text-4xl font-black tabular-nums mb-3 break-words">
                  <AnimatedPrice currencyKey={`ai-tier-${tier.id}-${currency}`} value={tier.price[currency]} />
                </div>
                <p className={`text-sm leading-relaxed mb-3 ${tier.recommended ? 'text-sky-50' : 'text-body'}`}>
                  {tier.positioning}
                </p>
                <p className={`text-xs leading-relaxed mb-5 flex-1 ${tier.recommended ? 'text-sky-100/90' : 'text-body'}`}>
                  <span className="font-semibold">Channels: </span>
                  {tier.channelExamples}
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectPackage(`Omnichannel ${tier.name}`)}
                  className={`mt-auto w-full py-2.5 px-5 rounded-full text-center text-xs sm:text-sm font-extrabold transition-all cursor-pointer min-h-[44px] ${
                    tier.recommended
                      ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-heading'
                      : 'bg-sky-100 hover:bg-[#0284C7] text-heading hover:text-white'
                  }`}
                >
                  Select {tier.name}
                </button>
              </div>
            ))}
          </div>

          <FeatureComparison />

          {/* Specialized Systems Grid + Full Business Automation Hero Card */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-6">
            {specializedCards.map(({ service, formOption, badge }) => (
              <div
                key={service.id}
                className="bento-tile bg-white rounded-3xl border border-slate-200/90 p-6 flex flex-col"
              >
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7] mb-2">
                  {badge}
                </span>
                <h3 className="font-krisha text-xl tracking-wide text-heading mb-1.5">{service.name}</h3>
                <p className="text-sm text-body leading-relaxed mb-4 flex-1">{service.tagline}</p>
                <div className="pt-4 border-t border-slate-200/80">
                  <div className="font-sugo text-2xl sm:text-3xl font-black text-heading tabular-nums mb-1 break-words">
                    <AnimatedPrice currencyKey={`ai-spec-${service.id}-${currency}`} value={service.price[currency]} />
                  </div>
                  {service.qualifier && <p className="text-xs text-body mb-3">{service.qualifier}</p>}
                  <button
                    type="button"
                    onClick={() => handleSelectPackage(formOption)}
                    className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sky-100 hover:bg-[#0284C7] text-heading hover:text-white text-xs font-extrabold transition-all cursor-pointer min-h-[38px]"
                  >
                    <span>Select Plan</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Full Business Automation Card */}
          <div className="bg-[#075985] text-white rounded-3xl p-6 sm:p-8 border border-sky-400/25 shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[#CEFB3D] text-xs font-extrabold uppercase tracking-[0.14em] mb-2">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Highest-Value Transformation
              </div>
              <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide mb-2">
                {fullBusinessAutomation.name}
              </h3>
              <p className="text-sm text-sky-100 leading-relaxed">
                {fullBusinessAutomation.tagline} Custom scoped to replace manual bottlenecks with dedicated AI digital employees across sales, intake, and operations.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4 shrink-0">
              <div className="font-sugo text-3xl sm:text-4xl font-black tabular-nums text-[#CEFB3D]">
                <AnimatedPrice currencyKey={`ai-fba-${currency}`} value={fullBusinessAutomation.price[currency]} />
              </div>
              <button
                type="button"
                onClick={() => handleSelectPackage(fullBusinessAutomation.name)}
                className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading px-6 py-3 rounded-full text-sm font-extrabold transition-all cursor-pointer min-h-[44px]"
              >
                <span>Inquire Full Automation</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. DEDICATED AI AUTOMATION INQUIRY FORM */}
      <section id="inquiry-form" className="py-12 sm:py-16 bg-[#FFFFFF] scroll-mt-24 border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2">
              Technical Scope Request
            </p>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.92] mb-3">
              Design Your{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">automation stack</span>
            </h2>
            <p className="text-sm sm:text-base text-body">
              Tell us which channels and repetitive workflows you want automated. Our team will map out your integrations and confirm exact pricing.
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
        surface="bg-[#F4F9FD]"
      />

      {/* 7. CONVERSION CTA */}
      <section className="py-12 sm:py-16 bg-[#FFFFFF] border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#075985] text-white p-7 sm:p-10 text-center shadow-xl">
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase leading-[0.92] mb-3">
              Want a Custom Workflow{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">walkthrough?</span>
            </h2>
            <p className="text-sm sm:text-base text-sky-100 max-w-xl mx-auto mb-7">
              Book a free 1-on-1 strategy session or connect directly with our engineering team on WhatsApp or email.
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
                href={buildWhatsAppUrl('Hi Floraxen Labs, I want to discuss AI Automation for my business.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white px-5 py-3.5 rounded-full text-sm font-bold transition-all min-h-[46px]"
              >
                <MessageCircle className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
                <span>WhatsApp Studio</span>
              </a>
              <a
                href={buildMailtoUrl('AI Automation Consultation Inquiry')}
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
