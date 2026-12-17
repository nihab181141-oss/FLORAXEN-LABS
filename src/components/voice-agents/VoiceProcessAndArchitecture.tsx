import {
  Activity,
  ArrowRight,
  Calendar,
  Check,
  CloudCog,
  Compass,
  Cpu,
  Database,
  FileCode2,
  FlaskConical,
  Lock,
  Mail,
  PhoneIncoming,
  PhoneOutgoing,
  Plug,
  Rocket,
  ServerCog,
  ShieldCheck,
  Sliders,
  UserCheck,
  Workflow,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const WORKFLOW_STEPS = [
  {
    num: '01',
    icon: Compass,
    title: 'Discovery',
    desc: 'We study your call volumes, common customer questions, operating hours, and booking workflows.',
  },
  {
    num: '02',
    icon: FileCode2,
    title: 'Strategy and Architecture',
    desc: 'We design conversation paths, escalation triggers, CRM schemas, and telephony routing rules.',
  },
  {
    num: '03',
    icon: Cpu,
    title: 'Development',
    desc: 'We engineer voice prompts, personality parameters, multilingual behavior, and fallback safeguards.',
  },
  {
    num: '04',
    icon: Plug,
    title: 'Integration',
    desc: 'We connect your phone numbers, calendars, reservation tools, databases, and CRM pipelines.',
  },
  {
    num: '05',
    icon: FlaskConical,
    title: 'Testing and Optimization',
    desc: 'We run simulated calls across edge cases, accents, interruptions, and booking conflicts before launch.',
  },
  {
    num: '06',
    icon: Rocket,
    title: 'Deployment and Support',
    desc: 'Your agent goes live with ongoing monitoring, transcript reviews, and prompt refinement.',
  },
];

const CUSTOMIZATION_CONTROLS = [
  {
    title: 'Voice and personality',
    detail: 'Select pacing, warmth, formality, and voice profile aligned with your brand.',
  },
  {
    title: 'Language and accent options',
    detail: 'Support English, multilingual switching, and regional pronunciation preferences.',
  },
  {
    title: 'Conversation style',
    detail: 'Concise concierge answers, consultative qualification, or structured intake.',
  },
  {
    title: 'Business knowledge base',
    detail: 'Trained on your services, policies, pricing guidelines, and FAQs.',
  },
  {
    title: 'Custom instructions',
    detail: 'Strict guardrails on what the agent may confirm, quote, or defer to staff.',
  },
  {
    title: 'Business-specific workflows',
    detail: 'Branching call scripts shaped around your exact operational checklist.',
  },
  {
    title: 'Call routing rules',
    detail: 'Direct callers to sales, reception, support, or branch extensions automatically.',
  },
  {
    title: 'Working hours',
    detail: 'Configure different greetings and transfer behavior during vs. after business hours.',
  },
  {
    title: 'CRM integrations',
    detail: 'Create leads, log call notes, and update deal stages right after each call.',
  },
  {
    title: 'Calendar integrations',
    detail: 'Verify live team availability and enforce buffer windows between appointments.',
  },
  {
    title: 'Booking logic',
    detail: 'Apply reservation rules, guest capacities, service durations, and deposits.',
  },
  {
    title: 'Escalation rules',
    detail: 'Define exact keywords, caller requests, or priority topics that transfer immediately.',
  },
  {
    title: 'Reporting requirements',
    detail: 'Custom call summaries, outcome tags, and daily or weekly operational digests.',
  },
];

const INTEGRATION_CATEGORIES = [
  {
    icon: PhoneIncoming,
    category: 'Telephony',
    stack: 'Twilio, SIP Trunks',
    desc: 'Connect existing business phone numbers, dedicated local DIDs, or SIP infrastructure.',
    surface: 'bg-white border-slate-200/90',
  },
  {
    icon: Cpu,
    category: 'AI Technology',
    stack: 'OpenAI & Compatible Models',
    desc: 'Low-latency speech-to-text, reasoning models, and natural voice synthesis engines.',
    surface: 'bg-[#F4F9FD] border-sky-200/80',
  },
  {
    icon: Workflow,
    category: 'Automation',
    stack: 'n8n & REST APIs',
    desc: 'Orchestrate multi-step webhooks, intake triggers, and custom internal workflows.',
    surface: 'bg-[#ECFCCB] border-lime-300/80',
  },
  {
    icon: Database,
    category: 'Database',
    stack: 'Supabase, Firebase',
    desc: 'Persist call records, reservation ledgers, knowledge documents, and audit logs.',
    surface: 'bg-white border-slate-200/90',
  },
  {
    icon: CloudCog,
    category: 'CRM',
    stack: 'HubSpot & Custom CRMs',
    desc: 'Synchronize caller profiles, conversation summaries, and pipeline status updates.',
    surface: 'bg-[#F4F9FD] border-sky-200/80',
  },
  {
    icon: Calendar,
    category: 'Scheduling',
    stack: 'Google Calendar & Compatible',
    desc: 'Real-time free/busy checks, booking confirmations, and rescheduling flows.',
    surface: 'bg-white border-slate-200/90',
  },
  {
    icon: Mail,
    category: 'Communication',
    stack: 'Email & Messaging Follow-ups',
    desc: 'Dispatch automated post-call confirmations via email, SMS, or WhatsApp.',
    surface: 'bg-[#E0F2FE] border-sky-300/70',
  },
];

const INBOUND_FEATURES = [
  'Instant 24/7 reception coverage for incoming phone lines',
  'Natural answers to service, location, and policy enquiries',
  'Live appointment, booking, and reservation scheduling',
  'Structured buyer and patient intake qualification',
  'Department-level routing across teams or locations',
  'Immediate human call transfer for urgent or complex cases',
  'Written call transcripts, tags, and CRM summaries after hang-up',
];

const OUTBOUND_FEATURES = [
  'Appointment confirmation and reminder calls to reduce no-shows',
  'Follow-up calls for customers who requested a callback or quote',
  'Reservation reconfirmation prior to arrival or scheduled service',
  'Order dispatch, pickup readiness, or delivery verification calls',
  'Post-service feedback collection and check-in conversations',
  'Structured opt-out recognition and clean CRM status logging',
];

const BUSINESS_BENEFITS = [
  {
    title: 'Never miss a routine enquiry',
    desc: 'Handle simultaneous inbound rings during peak hours, weekends, and holidays.',
  },
  {
    title: 'Consistent customer responsiveness',
    desc: 'Callers connect immediately to helpful spoken assistance without long queues.',
  },
  {
    title: 'Lower front-desk repetition',
    desc: 'Offload routine FAQ, hours, and booking calls so staff focus on high-touch work.',
  },
  {
    title: 'Clean lead and booking records',
    desc: 'Every call generates structured contact fields, notes, and outcomes automatically.',
  },
  {
    title: '24/7 timezone coverage',
    desc: 'Serve international and evening callers seamlessly without expanding night shifts.',
  },
  {
    title: 'Predictable call quality',
    desc: 'Every conversation stays aligned with your verified brand voice and guidelines.',
  },
  {
    title: 'Flexible capacity during surges',
    desc: 'Scale concurrent call handling smoothly during promotions or seasonal spikes.',
  },
  {
    title: 'Connected across your tools',
    desc: 'Calendars, CRMs, databases, and follow-up messages stay synchronized in real time.',
  },
];

const SECURITY_PILLARS = [
  {
    icon: Lock,
    title: 'Secure integrations',
    desc: 'Authenticated API connections, server-side key isolation, and encrypted transport.',
  },
  {
    icon: ShieldCheck,
    title: 'Controlled data access',
    desc: 'Voice agents read and write only the specific booking or CRM fields your workflow requires.',
  },
  {
    icon: UserCheck,
    title: 'Customer privacy',
    desc: 'Scoped data retention rules and careful handling of caller contact records.',
  },
  {
    icon: PhoneIncoming,
    title: 'Call recording disclosure & consent',
    desc: 'Configurable spoken announcements where recording or automated assistance notice is required.',
  },
  {
    icon: ServerCog,
    title: 'Human escalation paths',
    desc: 'Clear transfer triggers when a caller asks for a person or raises sensitive issues.',
  },
  {
    icon: Activity,
    title: 'Error handling & fallback logic',
    desc: 'Graceful recovery or live team routing if third-party calendars or APIs fail to respond.',
  },
  {
    icon: Sliders,
    title: 'Monitoring and maintenance',
    desc: 'Ongoing review of transcripts, latency, and conversation accuracy after launch.',
  },
  {
    icon: Compass,
    title: 'Industry compliance awareness',
    desc: 'Scoped boundaries for healthcare, financial, legal, and regional telecom rules.',
  },
];

const PROJECT_STAGES = [
  { step: '01', name: 'Discovery Meeting' },
  { step: '02', name: 'Requirement Analysis' },
  { step: '03', name: 'Technical Proposal' },
  { step: '04', name: 'Custom Quotation' },
  { step: '05', name: 'Development' },
  { step: '06', name: 'Deployment' },
];

export default function VoiceProcessAndArchitecture({
  onBookClick,
}: {
  onBookClick: () => void;
}) {
  return (
    <>
      {/* SECTION 06: HOW IT WORKS */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              06 · Delivery Process
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] mb-3.5 [text-wrap:balance]">
              From Business Requirements to{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">intelligent conversations.</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              A structured six-step engineering process that turns your call workflows into a reliable production system.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {WORKFLOW_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isHighlighted = idx === 1 || idx === 4;
              return (
                <div
                  key={step.num}
                  className={cn(
                    'bento-tile p-6 flex flex-col justify-between shadow-sm',
                    isHighlighted
                      ? 'bg-[#075985] border-sky-800/40 text-white'
                      : idx === 2
                        ? 'bg-[#ECFCCB] border-lime-300/80 text-heading'
                        : 'bg-[#F4F9FD] border-sky-200/80 text-heading'
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div
                        className={cn(
                          'w-11 h-11 rounded-2xl flex items-center justify-center shrink-0',
                          isHighlighted
                            ? 'bg-[#CEFB3D] text-heading'
                            : 'bg-white text-[#0284C7] border border-sky-200/70'
                        )}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span
                        className={cn(
                          'font-sugo text-3xl font-black tabular-nums leading-none',
                          isHighlighted ? 'text-white/35' : 'text-heading/20'
                        )}
                      >
                        {step.num}
                      </span>
                    </div>
                    <h3 className="font-krisha text-xl sm:text-2xl tracking-wide leading-tight mb-2">
                      {step.title}
                    </h3>
                    <p className={cn('text-sm leading-relaxed', isHighlighted ? 'text-sky-100/95' : 'text-body')}>
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 07: CUSTOMIZATION (ALL 13 DIMENSIONS) */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
                07 · Tailored Behavior
              </p>
              <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] [text-wrap:balance]">
                Your Business. Your Rules.{' '}
                <span className="font-kage lowercase italic text-[#0284C7]">your voice agent.</span>
              </h2>
            </div>
            <p className="text-sm sm:text-base text-body max-w-md leading-relaxed">
              Every detail of how your agent sounds, decides, schedules, routes, and reports is customized around your business rules.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {CUSTOMIZATION_CONTROLS.map((item, idx) => (
              <div
                key={item.title}
                className={cn(
                  'rounded-2xl border p-5 shadow-xs transition-colors',
                  idx === 12
                    ? 'sm:col-span-2 lg:col-span-3 bg-gradient-to-r from-[#075985] to-[#0284C7] text-white border-sky-400/30'
                    : 'bg-white border-slate-200/90 text-heading hover:border-sky-300'
                )}
              >
                <div className="flex items-start gap-3">
                  <Check
                    className={cn(
                      'w-4 h-4 shrink-0 mt-1',
                      idx === 12 ? 'text-[#CEFB3D]' : 'text-[#0284C7]'
                    )}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-krisha text-lg sm:text-xl tracking-wide leading-snug mb-1">
                      {item.title}
                    </h3>
                    <p className={cn('text-xs sm:text-sm leading-relaxed', idx === 12 ? 'text-sky-100/95' : 'text-body')}>
                      {item.detail}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 08: INTEGRATIONS (ALL 7 CATEGORIES) */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              08 · System Integrations
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] mb-3.5 [text-wrap:balance]">
              Connect With Your Existing{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">business ecosystem.</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Integrations are custom-engineered during implementation to match your live phone system, CRM, database, and scheduling tools.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {INTEGRATION_CATEGORIES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.category}
                  className={cn(
                    'bento-tile p-6 flex flex-col justify-between shadow-sm',
                    item.surface,
                    idx === 6 && 'sm:col-span-2 lg:col-span-2'
                  )}
                >
                  <div>
                    <div className="flex items-center gap-3 mb-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#0284C7] text-white flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7]">
                          {item.category}
                        </p>
                        <h3 className="font-krisha text-xl tracking-wide text-heading leading-tight">
                          {item.stack}
                        </h3>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-body leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 09: INBOUND & OUTBOUND VOICE AGENTS */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              09 · Two-Way Voice Operations
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] mb-3.5 [text-wrap:balance]">
              Inbound Reception &amp;{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">outbound follow-ups.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Inbound */}
            <div className="bento-tile bg-white border-slate-200/90 p-6 sm:p-8 shadow-sm flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
                  <PhoneIncoming className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">
                    Incoming Calls
                  </p>
                  <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide text-heading leading-tight">
                    Inbound Voice Agents
                  </h3>
                </div>
              </div>
              <p className="text-sm text-body leading-relaxed mb-5">
                Designed for businesses that want every inbound phone call answered politely, accurately, and immediately at any hour.
              </p>
              <ul className="space-y-2.5 flex-1">
                {INBOUND_FEATURES.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-sm text-heading">
                    <Check className="w-4 h-4 text-[#0284C7] shrink-0 mt-1" aria-hidden="true" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Outbound */}
            <div className="bento-tile bg-gradient-to-br from-[#075985] to-[#0284C7] border-sky-400/30 p-6 sm:p-8 text-white shadow-md flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[#CEFB3D] text-heading flex items-center justify-center shrink-0">
                  <PhoneOutgoing className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#CEFB3D]">
                    Proactive Notifications
                  </p>
                  <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide text-white leading-tight">
                    Outbound Voice Agents
                  </h3>
                </div>
              </div>
              <p className="text-sm text-sky-100/95 leading-relaxed mb-5">
                Built for timely customer confirmations, appointment reminders, and opted-in follow-up calls connected to your CRM.
              </p>
              <ul className="space-y-2.5 flex-1 mb-6">
                {OUTBOUND_FEATURES.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 text-sm text-white">
                    <Check className="w-4 h-4 text-[#CEFB3D] shrink-0 mt-1" aria-hidden="true" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
              <div className="rounded-2xl bg-white/12 border border-white/20 p-4 text-xs leading-relaxed text-sky-50">
                <strong className="text-[#CEFB3D] block mb-1">Responsible Outreach &amp; Consent Compliance</strong>
                Outbound voice workflows are configured strictly for opted-in contacts, existing customer notifications, consent-verified follow-ups, opt-out handling, and adherence to regional telemarketing regulations.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10: BUSINESS BENEFITS */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              10 · Operational Impact
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] mb-3.5 [text-wrap:balance]">
              Designed to Improve How Your{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">business operates.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BUSINESS_BENEFITS.map((benefit, idx) => (
              <div
                key={benefit.title}
                className={cn(
                  'rounded-3xl border p-6 shadow-xs',
                  idx % 3 === 1
                    ? 'bg-[#ECFCCB]/85 border-lime-300/80'
                    : idx % 3 === 2
                      ? 'bg-[#F4F9FD] border-sky-200/80'
                      : 'bg-white border-slate-200/90'
                )}
              >
                <p className="font-sugo text-2xl font-black text-[#0284C7] tabular-nums mb-2">
                  0{idx + 1}
                </p>
                <h3 className="font-krisha text-xl tracking-wide text-heading leading-tight mb-1.5">
                  {benefit.title}
                </h3>
                <p className="text-xs sm:text-sm text-body leading-relaxed">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 11: SECURITY AND RELIABILITY */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              11 · Reliability &amp; Safeguards
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] mb-3.5 [text-wrap:balance]">
              Built With Business{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">responsibility in mind.</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Practical safeguards, access controls, consent notices, and clean fallback paths engineered into every deployment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SECURITY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-3xl bg-white border border-slate-200/90 p-6 shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#075985] text-[#CEFB3D] flex items-center justify-center mb-3.5">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-krisha text-xl tracking-wide text-heading leading-tight mb-1.5">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-body leading-relaxed">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 12: CUSTOM PROJECT PROCESS (NO FIXED PRICING) */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] bg-gradient-to-br from-[#075985] via-[#0369A1] to-[#0284C7] p-7 sm:p-11 text-white shadow-lg">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 min-w-0">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-2.5">
                  12 · Custom Project Scoping
                </p>
                <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase leading-[0.98] sm:leading-[0.94] mb-4 [text-wrap:balance]">
                  Every Business Deserves a{' '}
                  <span className="font-kage lowercase italic text-[#CEFB3D]">different solution.</span>
                </h2>
                <p className="text-sm sm:text-base text-sky-50/95 leading-relaxed mb-4">
                  Voice Agents vary widely by language count, call volume, CRM complexity, telephony setup, and reservation workflows. Instead of rigid generic packages, we scope and quote every Voice Agents build directly around your operational requirements.
                </p>
                <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed mb-6">
                  After an initial strategy conversation, you receive a clear technical proposal and custom quotation before development begins.
                </p>
                <button
                  type="button"
                  onClick={onBookClick}
                  className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all cursor-pointer min-h-[46px]"
                >
                  <span>Book a Strategy Meeting</span>
                  <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
              </div>

              <div className="lg:col-span-6 min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {PROJECT_STAGES.map((stage) => (
                    <div
                      key={stage.step}
                      className="rounded-2xl bg-white/12 border border-white/20 px-4 py-4 flex items-center gap-3.5"
                    >
                      <span className="w-9 h-9 rounded-xl bg-[#CEFB3D] text-heading font-sugo text-lg font-black flex items-center justify-center shrink-0 tabular-nums">
                        {stage.step}
                      </span>
                      <span className="font-krisha text-lg tracking-wide text-white leading-tight">
                        {stage.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
