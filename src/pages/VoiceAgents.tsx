import { motion } from 'motion/react';
import { ArrowRight, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import Seo, { SITE_URL } from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import ServiceSectionFaq from '@/components/service-pages/ServiceSectionFaq';
import VoiceWaveformVisualizer from '@/components/voice-agents/VoiceWaveformVisualizer';
import VoiceGreetingAssistant from '@/components/voice-agents/VoiceGreetingAssistant';
import VoiceCapabilitiesAndIndustries from '@/components/voice-agents/VoiceCapabilitiesAndIndustries';
import VoiceProcessAndArchitecture from '@/components/voice-agents/VoiceProcessAndArchitecture';
import VoiceConsultationForm from '@/components/voice-agents/VoiceConsultationForm';
import { buildMailtoUrl, buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';

const VOICE_FAQS = [
  {
    q: 'What are AI Voice Agents?',
    a: 'AI Voice Agents are intelligent voice automation systems capable of answering incoming phone calls, making structured outbound calls, understanding natural human speech, handling customer enquiries, scheduling appointments, qualifying leads, and integrating directly with business software.',
  },
  {
    q: 'Which industries can use Floraxen Labs Voice Agents?',
    a: 'Our Voice Agents are designed for businesses across industries including hotels, restaurants, hospitals, clinics, real estate agencies, e-commerce brands, corporate offices, educational institutions, travel agencies, automotive businesses, legal practices, logistics providers, and many more custom service companies.',
  },
  {
    q: 'Can the Voice Agent be customized for my specific business?',
    a: 'Yes. Every Voice Agent we build is tailored around your company workflows, brand tone, supported languages, knowledge base, booking logic, call routing rules, and system integrations.',
  },
  {
    q: 'Can Voice Agents work across multiple languages?',
    a: 'Yes. We can configure multilingual and localized language behavior depending on your target customers and geographic coverage.',
  },
  {
    q: 'Can the Voice Agent schedule appointments and manage reservations?',
    a: 'Yes. Voice Agents can check calendar or booking availability, book appointments, modify reservations, confirm guest details, and trigger structured confirmation notifications.',
  },
  {
    q: 'Can it transfer calls to a human team member?',
    a: 'Yes. When a situation requires personal attention, complex negotiation, sensitive escalation, or direct caller request, the agent can transfer calls smoothly to a human representative or team queue.',
  },
  {
    q: 'Does it work with my existing phone system or CRM?',
    a: 'In most cases, yes. Our team evaluates your telephony setup (such as Twilio or SIP trunks), CRM, database, and calendar software during the discovery phase and custom-engineers the right integration architecture.',
  },
  {
    q: 'How do Voice Agents handle customer privacy and data security?',
    a: 'We follow structured operational security practices including authenticated API connections, role-scoped system access, minimal data exposure, call recording disclosure options, and clear human escalation paths.',
  },
  {
    q: 'Do you provide both inbound and outbound Voice Agents?',
    a: 'Yes. We design inbound voice reception and support agents as well as compliant outbound confirmation, reminder, and follow-up voice systems.',
  },
  {
    q: 'How long does it take to build a custom Voice Agent?',
    a: 'Project timelines depend on call complexity, required languages, and external integrations. Straightforward reception and booking flows deploy faster, while multi-department enterprise integrations are delivered in clear milestones.',
  },
  {
    q: 'How much does a Voice Agent cost?',
    a: 'Every Voice Agents project is different. We provide custom quotations based on your business requirements, technical complexity, integrations and expected usage. Book a strategy meeting to discuss your project.',
  },
  {
    q: 'How is billing or usage structured after launch?',
    a: 'We break down one-time engineering scope and ongoing telephony, speech, or model usage transparently in your custom proposal so you have full visibility before development begins.',
  },
  {
    q: 'Can I monitor call outcomes and transcripts?',
    a: 'Yes. We configure structured call summaries, conversation transcripts, intent categorization, and reporting workflows synced to your CRM or database.',
  },
  {
    q: 'How do we get started?',
    a: 'Complete the strategy meeting form below with your industry, call workflows, and desired integrations, or reach out directly on WhatsApp or email. Our team will schedule a discovery call and prepare a tailored technical proposal.',
  },
];

const voiceServiceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'AI Voice Agents — Custom Voice Automation',
  serviceType: 'Custom AI Voice Agents & Business Phone Automation',
  description:
    'Discover custom AI Voice Agents by Floraxen Labs. Automate business calls, customer support, appointments, reservations and voice workflows with intelligent AI solutions.',
  url: `${SITE_URL}/voice-agents`,
  provider: { '@id': `${SITE_URL}/#organization` },
  areaServed: 'Worldwide',
};

const voiceFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: VOICE_FAQS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
};

export default function VoiceAgents() {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <Seo
        title="Voice Agents | Custom AI Voice Automation | Floraxen Labs"
        description="Discover custom AI Voice Agents by Floraxen Labs. Automate business calls, customer support, appointments, reservations and voice workflows with intelligent AI solutions."
        path="/voice-agents"
        keywords="AI Voice Agents, custom AI voice automation, automated phone answering, AI appointment scheduling voice agent, hotel reservation voice AI, inbound outbound voice agent, Floraxen Labs"
        jsonLd={[voiceServiceSchema, voiceFaqSchema]}
      />

      {/* SECTION 01: HERO */}
      <section className="relative pt-24 pb-14 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Breadcrumbs items={[{ label: 'Voice Agents' }]} light className="mb-6 justify-center lg:justify-start" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 text-center lg:text-left min-w-0"
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#CEFB3D] mb-3">
                FLORAXEN LABS / VOICE AGENTS
              </p>

              <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.25rem] font-black uppercase leading-[0.98] sm:leading-[0.93] tracking-tight mb-4 [text-wrap:balance] text-white">
                Your Business Never Misses a{' '}
                <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                  conversation.
                </span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-white/95 font-medium leading-relaxed mb-4 max-w-2xl mx-auto lg:mx-0">
                Intelligent AI voice agents that transform how businesses communicate with their customers — answering incoming calls, conducting natural conversations, booking appointments, qualifying leads, and integrating with your business systems 24/7.
              </p>

              <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed mb-7 max-w-xl mx-auto lg:mx-0">
                Custom-built for hospitality, clinics, real estate, e-commerce, law firms, logistics, corporate offices, and bespoke workflows across every industry.
              </p>

              <div className="mb-6 rounded-2xl bg-[#075985]/90 border border-[#CEFB3D]/60 px-4 py-3.5 sm:px-5 sm:py-4 text-left shadow-sm">
                <p className="font-sugo text-lg sm:text-xl lg:text-2xl font-black uppercase tracking-wide text-[#CEFB3D] leading-tight mb-1 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Built Exclusively for Serious Clients &amp; Business Owners</span>
                </p>
                <p className="text-xs sm:text-sm text-sky-50/95 leading-relaxed">
                  A high-impact enterprise voice system engineered only for committed founders, executives, and operating teams ready to deploy production automation.
                </p>
              </div>

              <div className="flex flex-wrap justify-center lg:justify-start items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToSection('voice-consultation')}
                  className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all cursor-pointer min-h-[46px]"
                >
                  <span>Book a Strategy Meeting</span>
                  <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('capabilities')}
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-sky-50 text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all cursor-pointer min-h-[46px]"
                >
                  <span>Explore Capabilities</span>
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="lg:col-span-6 min-w-0"
            >
              <VoiceWaveformVisualizer darkSurface />
              <VoiceGreetingAssistant />
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTIONS 02–05: Intro, Problem/Solution, 12 Capabilities, 15 Industries */}
      <VoiceCapabilitiesAndIndustries />

      {/* SECTIONS 06–12: How It Works, 13 Customizations, 7 Integrations, Inbound/Outbound, Benefits, Security, Custom Project Process */}
      <VoiceProcessAndArchitecture onBookClick={() => scrollToSection('voice-consultation')} />

      {/* SECTION 13: FAQ (14 Questions) */}
      <ServiceSectionFaq
        titlePrefix="Voice Agents"
        titleHighlight="questions"
        items={VOICE_FAQS}
        surface="bg-[#F4F9FD]"
      />

      {/* CUSTOM CONSULTATION & QUOTATION REQUEST FORM */}
      <section
        id="voice-consultation"
        className="py-14 sm:py-20 bg-[#FFFFFF] border-t border-slate-200/80 scroll-mt-24"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              Strategy Meeting &amp; Custom Quotation
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] mb-3.5 [text-wrap:balance]">
              Design Your Custom{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">voice agent</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Share your industry, call volume, languages, and desired integrations. Our team will evaluate your requirements and schedule a strategy conversation.
            </p>
          </div>

          <VoiceConsultationForm />
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] p-8 sm:p-14 text-center text-white shadow-[0_18px_42px_rgba(30,73,99,0.18)]">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-3">
              Custom-built solutions. Tailored to your business.
            </p>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase tracking-tight mb-4 max-w-4xl mx-auto [text-wrap:balance] leading-[0.98] sm:leading-[0.94]">
              Let&apos;s Build Your Business&apos;s{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">voice infrastructure.</span>
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-sky-50/95 mb-7 max-w-2xl mx-auto leading-relaxed">
              Tell us how your business operates. We&apos;ll help you identify the right voice automation opportunities and design a solution around your requirements.
            </p>
            <div className="flex flex-wrap justify-center items-center gap-3.5">
              <button
                type="button"
                onClick={() => scrollToSection('voice-consultation')}
                className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all cursor-pointer min-h-[46px]"
              >
                <span>Book a Strategy Meeting</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </button>
              <a
                href={buildWhatsAppUrl('Hi Floraxen Labs, I would like to discuss a custom Voice Agents solution for my business.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all min-h-[46px]"
              >
                <MessageCircle className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>WhatsApp Studio</span>
              </a>
              <a
                href={buildMailtoUrl('Voice Agents Strategy Consultation Inquiry')}
                className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/25 text-white px-5 py-3 rounded-full text-sm font-bold transition-all break-all min-h-[46px]"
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
