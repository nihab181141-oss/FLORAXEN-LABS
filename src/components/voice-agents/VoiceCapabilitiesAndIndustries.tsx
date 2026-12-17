import { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Briefcase,
  Building2,
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock3,
  ConciergeBell,
  Database,
  FileBarChart2,
  GitBranch,
  GraduationCap,
  Headphones,
  HeartPulse,
  Hotel,
  Landmark,
  Languages,
  Mic,
  PhoneCall,
  PhoneForwarded,
  Plane,
  Repeat,
  Scale,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  Truck,
  UserCheck,
  UtensilsCrossed,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const PROBLEM_SOLUTION_PAIRS = [
  {
    problem: 'Missed customer calls',
    problemDetail: 'Prospects hang up and move to another provider when lines are busy or unstaffed.',
    solution: 'Immediate answer on every ring',
    solutionDetail: 'Voice agents answer concurrent calls simultaneously with zero hold music.',
  },
  {
    problem: 'Repetitive enquiries',
    problemDetail: 'Staff lose hours each week answering the same pricing, hours, location, and status questions.',
    solution: 'Knowledge-grounded voice replies',
    solutionDetail: 'Trained directly on your approved policies, schedules, and service catalog.',
  },
  {
    problem: 'Limited business hours',
    problemDetail: 'After-hours, weekend, and cross-timezone inquiries sit idle until the next morning.',
    solution: 'Continuous 24/7 voice coverage',
    solutionDetail: 'Handles evening and international callers seamlessly around the clock.',
  },
  {
    problem: 'Manual appointment scheduling',
    problemDetail: 'Back-and-forth phone coordination leads to double bookings and forgotten reminders.',
    solution: 'Automated calendar coordination',
    solutionDetail: 'Checks live slot availability, books or reschedules visits, and logs confirmations.',
  },
  {
    problem: 'Slow customer responses',
    problemDetail: 'Delayed callbacks cool buyer intent and create frustration for existing customers.',
    solution: 'Real-time spoken resolution',
    solutionDetail: 'Answers questions, qualifies intent, and triggers next actions during the live call.',
  },
  {
    problem: 'Inconsistent call handling',
    problemDetail: 'Call quality and data capture vary widely depending on shift load and staff availability.',
    solution: 'Structured SOP-aligned calls',
    solutionDetail: 'Follows your exact conversation flow, tone guidelines, and escalation rules every call.',
  },
];

const CORE_CAPABILITIES = [
  {
    icon: PhoneCall,
    title: '24/7 AI Call Answering',
    desc: 'Answers every inbound call promptly regardless of call volume, peak hours, or time zones.',
    surface: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-[#0284C7]/40 text-white',
    iconCls: 'bg-[#CEFB3D] text-heading',
    isDark: true,
  },
  {
    icon: Mic,
    title: 'Natural Voice Conversations',
    desc: 'Paced, conversational dialogue with polite turn-taking and natural interruption handling.',
    surface: 'bg-white border-slate-200/90 text-heading',
    iconCls: 'bg-[#E0F2FE] text-[#0284C7]',
    isDark: false,
  },
  {
    icon: CalendarCheck,
    title: 'Appointment Scheduling',
    desc: 'Books consultations, service visits, and follow-up calls directly against your calendar logic.',
    surface: 'bg-[#ECFCCB] border-lime-300/80 text-heading',
    iconCls: 'bg-[#075985] text-[#CEFB3D]',
    isDark: false,
  },
  {
    icon: Hotel,
    title: 'Hotel and Restaurant Reservations',
    desc: 'Confirms guest party sizes, dates, preferences, special requests, and booking modifications.',
    surface: 'bg-white border-sky-100 text-heading',
    iconCls: 'bg-sky-100 text-[#0284C7]',
    isDark: false,
  },
  {
    icon: UserCheck,
    title: 'Lead Qualification',
    desc: 'Captures caller requirements, timeline, location, and scope before routing hot prospects.',
    surface: 'bg-[#075985] border-sky-800/40 text-white',
    iconCls: 'bg-[#CEFB3D] text-heading',
    isDark: true,
  },
  {
    icon: Headphones,
    title: 'Customer Support',
    desc: 'Resolves routine account, service policy, warranty, and status questions over the phone.',
    surface: 'bg-[#F4F9FD] border-sky-200 text-heading',
    iconCls: 'bg-[#0284C7] text-white',
    isDark: false,
  },
  {
    icon: GitBranch,
    title: 'Intelligent Call Routing',
    desc: 'Identifies caller intent cleanly and directs inquiries to the right department or queue.',
    surface: 'bg-white border-slate-200/90 text-heading',
    iconCls: 'bg-[#E0F2FE] text-[#0284C7]',
    isDark: false,
  },
  {
    icon: PhoneForwarded,
    title: 'Human Call Transfer',
    desc: 'Hands off complex, sensitive, or escalated conversations straight to your live representatives.',
    surface: 'bg-[#CEFB3D] border-lime-400 text-heading',
    iconCls: 'bg-[#075985] text-[#CEFB3D]',
    isDark: false,
  },
  {
    icon: Languages,
    title: 'Multilingual Conversations',
    desc: 'Configured to communicate clearly across the languages and accents your customers speak.',
    surface: 'bg-white border-sky-100 text-heading',
    iconCls: 'bg-sky-100 text-[#0284C7]',
    isDark: false,
  },
  {
    icon: Database,
    title: 'CRM and Database Integration',
    desc: 'Reads caller records and writes structured call outcomes back to your CRM or database.',
    surface: 'bg-[#F4F9FD] border-sky-200 text-heading',
    iconCls: 'bg-[#0284C7] text-white',
    isDark: false,
  },
  {
    icon: Repeat,
    title: 'Automated Follow-ups',
    desc: 'Sends post-call booking confirmations, SMS or WhatsApp recaps, or scheduled reminder calls.',
    surface: 'bg-gradient-to-br from-[#075985] to-[#0284C7] border-sky-400/30 text-white',
    iconCls: 'bg-[#CEFB3D] text-heading',
    isDark: true,
  },
  {
    icon: FileBarChart2,
    title: 'Call Summaries and Reporting',
    desc: 'Generates clean transcripts, structured intents, tags, and operational summaries per call.',
    surface: 'bg-white border-slate-200/90 text-heading',
    iconCls: 'bg-[#E0F2FE] text-[#0284C7]',
    isDark: false,
  },
];

type IndustryGroup = 'All Industries' | 'Hospitality & Commerce' | 'Healthcare & Legal' | 'Property & Business';

interface IndustryItem {
  name: string;
  group: Exclude<IndustryGroup, 'All Industries'>;
  icon: typeof Hotel;
  useCase: string;
  note?: string;
}

const INDUSTRIES_LIST: IndustryItem[] = [
  {
    name: 'Hotels and Resorts',
    group: 'Hospitality & Commerce',
    icon: Hotel,
    useCase: 'Room availability enquiries, direct bookings, check-in timing, concierge requests, and shuttle scheduling.',
  },
  {
    name: 'Hospitals and Clinics',
    group: 'Healthcare & Legal',
    icon: HeartPulse,
    useCase: 'Doctor appointment scheduling, clinic hours, department routing, and routine administrative enquiries.',
    note: 'Scoped strictly to non-clinical administrative coordination; medical or emergency situations immediately escalate to human staff or emergency services.',
  },
  {
    name: 'Restaurants and Cafés',
    group: 'Hospitality & Commerce',
    icon: UtensilsCrossed,
    useCase: 'Table reservations, private dining enquiries, opening hours, menu questions, and pickup confirmation.',
  },
  {
    name: 'Real Estate',
    group: 'Property & Business',
    icon: Building2,
    useCase: 'Property listing enquiries, buyer/renter qualification, neighborhood questions, and viewing coordination.',
  },
  {
    name: 'E-commerce',
    group: 'Hospitality & Commerce',
    icon: ShoppingBag,
    useCase: 'Order status tracking, delivery scheduling, return policy answers, and cash-on-delivery confirmation.',
  },
  {
    name: 'Educational Institutions',
    group: 'Property & Business',
    icon: GraduationCap,
    useCase: 'Admissions guidance, program requirements, campus tour scheduling, and student services routing.',
  },
  {
    name: 'Travel Agencies',
    group: 'Hospitality & Commerce',
    icon: Plane,
    useCase: 'Itinerary enquiries, package availability intake, booking updates, and advisor callback coordination.',
  },
  {
    name: 'Automotive Businesses',
    group: 'Hospitality & Commerce',
    icon: Car,
    useCase: 'Test drive scheduling, vehicle servicing bays, maintenance status updates, and parts enquiries.',
  },
  {
    name: 'Financial Services',
    group: 'Healthcare & Legal',
    icon: Landmark,
    useCase: 'Advisor consultation booking, branch details, application checklist support, and secure verification routing.',
  },
  {
    name: 'Law Firms',
    group: 'Healthcare & Legal',
    icon: Scale,
    useCase: 'Prospective client intake, practice-area routing, conflict-check scheduling, and reception coverage.',
  },
  {
    name: 'Logistics and Transportation',
    group: 'Property & Business',
    icon: Truck,
    useCase: 'Dispatch coordination, shipment reference status lookups, driver check-ins, and delivery windows.',
  },
  {
    name: 'Corporate Organizations',
    group: 'Property & Business',
    icon: Briefcase,
    useCase: 'Main switchboard routing, internal directory assistance, vendor reception, and meeting scheduling.',
  },
  {
    name: 'Property Management',
    group: 'Property & Business',
    icon: ConciergeBell,
    useCase: 'Tenant maintenance intake, urgent issue escalation, leasing questions, and contractor dispatch logging.',
  },
  {
    name: 'Beauty and Wellness',
    group: 'Hospitality & Commerce',
    icon: Sparkles,
    useCase: 'Salon and spa bookings, practitioner availability, rescheduling, and appointment reminder confirmations.',
  },
  {
    name: 'Other Custom Businesses',
    group: 'Property & Business',
    icon: Stethoscope,
    useCase: 'Bespoke voice workflows engineered from scratch for any specialized trade, B2B operation, or local service.',
  },
];

const INDUSTRY_GROUPS: IndustryGroup[] = [
  'All Industries',
  'Hospitality & Commerce',
  'Healthcare & Legal',
  'Property & Business',
];

export default function VoiceCapabilitiesAndIndustries() {
  const [selectedGroup, setSelectedGroup] = useState<IndustryGroup>('All Industries');

  const visibleIndustries =
    selectedGroup === 'All Industries'
      ? INDUSTRIES_LIST
      : INDUSTRIES_LIST.filter((item) => item.group === selectedGroup);

  return (
    <>
      {/* SECTION 02: INTRODUCTION */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-10 sm:mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              02 · Intelligent Voice Architecture
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] mb-4 [text-wrap:balance]">
              Beyond Traditional{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">call handling.</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed mb-4">
              Conventional phone trees force callers through rigid keypad menus. Floraxen Labs AI Voice Agents combine low-latency speech recognition, contextual reasoning, natural voice synthesis, and live business-system actions so callers can simply speak in their own words.
            </p>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Rather than replacing your staff, Voice Agents work alongside your human team — handling repetitive front-line calls around the clock while transferring complex conversations with full context.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            <div className="bento-tile bg-[#F4F9FD] border-sky-200/80 p-6">
              <p className="font-krisha text-xl text-heading mb-1.5">Speech Recognition</p>
              <p className="text-sm text-body leading-relaxed">
                Understands natural phrasing, follow-up questions, and regional accents without forcing rigid keypad menus.
              </p>
            </div>
            <div className="bento-tile bg-[#ECFCCB] border-lime-300/80 p-6">
              <p className="font-krisha text-xl text-heading mb-1.5">Business Logic</p>
              <p className="text-sm text-body leading-relaxed">
                Applies your policies, calendars, knowledge base, and qualification criteria accurately in real time.
              </p>
            </div>
            <div className="bento-tile bg-[#E0F2FE] border-sky-300/60 p-6">
              <p className="font-krisha text-xl text-heading mb-1.5">Human Collaboration</p>
              <p className="text-sm text-body leading-relaxed">
                Escalates nuanced calls smoothly to human representatives with concise spoken and CRM handoffs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03: THE PROBLEM AND SOLUTION */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              03 · Operational Reality
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] mb-3.5 [text-wrap:balance]">
              Every Missed Call Is a{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">missed opportunity.</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Practical call challenges businesses face every day — and how custom Voice Agents resolve each one without adding administrative backlog.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {PROBLEM_SOLUTION_PAIRS.map((item) => (
              <div
                key={item.problem}
                className="bento-tile bg-white border-slate-200/90 p-6 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-700 mb-2">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Challenge</span>
                  </div>
                  <h3 className="font-krisha text-xl sm:text-2xl tracking-wide text-heading leading-tight mb-1.5">
                    {item.problem}
                  </h3>
                  <p className="text-xs sm:text-sm text-body leading-relaxed">{item.problemDetail}</p>
                </div>

                <div className="pt-4 border-t border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0284C7] mb-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span>Voice Agent Solution</span>
                  </div>
                  <p className="text-sm font-bold text-heading mb-1">{item.solution}</p>
                  <p className="text-xs sm:text-sm text-body leading-relaxed">{item.solutionDetail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04: CORE CAPABILITIES (ALL 12) */}
      <section id="capabilities" className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              04 · Core Capabilities
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] mb-3.5 [text-wrap:balance]">
              One Voice System.{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">multiple possibilities.</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed">
              Twelve core voice capabilities combined selectively around your business workflows, escalation needs, and existing software tools.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {CORE_CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              return (
                <motion.div
                  key={cap.title}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.25, delay: (idx % 6) * 0.03 }}
                  className={cn('bento-tile p-6 flex items-start gap-4 shadow-sm', cap.surface)}
                >
                  <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center shrink-0', cap.iconCls)}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-krisha text-xl tracking-wide leading-[1.12] mb-1.5 break-words">
                      {cap.title}
                    </h3>
                    <p className={cn('text-sm leading-relaxed', cap.isDark ? 'text-sky-100/95' : 'text-body')}>
                      {cap.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 05: INDUSTRIES (ALL 15) */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              05 · Cross-Industry Versatility
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] mb-3.5 [text-wrap:balance]">
              Built for{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">every industry.</span>
            </h2>
            <p className="text-sm sm:text-base text-body leading-relaxed mb-6">
              Our Voice Agents division is never limited to a single vertical. Explore how custom voice automation adapts to fifteen business categories — or bring a specialized workflow of your own.
            </p>

            <div className="flex flex-wrap justify-center gap-2">
              {INDUSTRY_GROUPS.map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSelectedGroup(group)}
                  className={cn(
                    'px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer min-h-[40px]',
                    selectedGroup === group
                      ? 'bg-[#0284C7] text-white shadow-sm'
                      : 'bg-white text-heading border border-sky-200/80 hover:border-[#0284C7]'
                  )}
                >
                  {group}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleIndustries.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className="bento-tile bg-white border-slate-200/90 p-6 flex flex-col justify-between shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {item.group}
                      </span>
                    </div>
                    <h3 className="font-krisha text-xl sm:text-2xl tracking-wide text-heading leading-tight mb-2">
                      {item.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-body leading-relaxed">{item.useCase}</p>
                  </div>

                  {item.note && (
                    <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-start gap-2 text-xs text-[#075985] font-medium leading-relaxed">
                      <Clock3 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#0284C7]" aria-hidden="true" />
                      <span>{item.note}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p className="mt-8 text-center text-xs sm:text-sm text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Integration scope and call logic depend on each business&apos;s software stack, telephony setup, approved operational boundaries, and applicable local compliance standards.
          </p>
        </div>
      </section>
    </>
  );
}
