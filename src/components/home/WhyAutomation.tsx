import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';

const metrics = [
  { figure: '< 2S', label: 'First response speed', note: 'Capture warm leads before competitors reply', cls: 'bg-[#E0F2FE] border-sky-200 text-heading' },
  { figure: '10X', label: 'Output without extra payroll', note: 'Scale inquiry volume without hiring bottlenecks', cls: 'bg-[#CEFB3D] border-lime-400 text-heading' },
];

const comparisons = [
  {
    area: 'Lead Response',
    benchmark: '< 2s Reply SLA',
    manualTitle: 'Hours of delay while prospects cool off',
    manualDetail: 'Staff check WhatsApp, Instagram, and email between tasks while warm buyers message faster competitors.',
    aiTitle: 'Instant AI replies across every channel',
    aiDetail: 'Answers questions from your business data, qualifies buyer intent, and routes hot leads in under 2 seconds.',
  },
  {
    area: 'Booking & Intake',
    benchmark: '24/7 Live Sync',
    manualTitle: 'Back-and-forth DMs & dropped slots',
    manualDetail: 'Endless scheduling chats, missed reminders, and manual calendar invites that stall ready-to-buy clients.',
    aiTitle: 'Autonomous qualification & booking',
    aiDetail: 'Checks live calendar availability, locks confirmed consultations, and sends automated reminders.',
  },
  {
    area: 'CRM & Follow-Ups',
    benchmark: '100% Synced',
    manualTitle: 'Scattered sheets & forgotten leads',
    manualDetail: 'Unlogged conversations, inconsistent notes, and manual copy-pasting cause high-value deals to slip away.',
    aiTitle: 'Real-time CRM sync & smart nurturing',
    aiDetail: 'Logs every chat, updates pipeline stages, notifies your sales team, and runs timely follow-up sequences.',
  },
  {
    area: 'Custom Workflows',
    benchmark: 'Automate Anything',
    manualTitle: 'Repetitive admin & manual data entry',
    manualDetail: 'Hours wasted copying form submissions, generating quotes, updating sheets, and chasing approvals.',
    aiTitle: 'Bespoke workflows around your tools',
    aiDetail: 'Connects forms, spreadsheets, webhooks, and custom APIs so any repeatable business process runs itself.',
  },
  {
    area: 'After-Hours',
    benchmark: 'Always-On 24/7',
    manualTitle: 'Zero capture on nights & weekends',
    manualDetail: 'Evening and holiday inquiries wait until the next business day, long after buying urgency fades.',
    aiTitle: 'Full night, weekend & holiday coverage',
    aiDetail: 'Engages every prospect around the clock in your brand voice with instant escalation when human review helps.',
  },
  {
    area: 'Scale & Overhead',
    benchmark: '10x Leverage',
    manualTitle: 'Payroll rises as inquiry volume grows',
    manualDetail: 'Handling more campaigns forces extra hiring, onboarding delays, and constant management overhead.',
    aiTitle: 'Predictable coverage that scales smoothly',
    aiDetail: 'Absorbs 10x inquiry volume effortlessly while your team stays focused on high-value closing and delivery.',
  },
];

export default function WhyAutomation() {
  return (
    <section id="why" className="py-14 sm:py-20 bg-[#F4F9FD] border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-9 items-start">
          {/* Left Narrative + Key Outcomes */}
          <div className="lg:col-span-5 text-center lg:text-left">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3.5 [text-wrap:balance]">
              Why Businesses Switch to{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">automation</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium leading-relaxed mb-7">
              Every missed message and manual handoff silently costs revenue. See how replacing repetitive busywork with Floraxen Labs AI systems transforms daily execution.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
              {metrics.map((m) => (
                <div key={m.label} className={`min-w-0 rounded-3xl border p-5 sm:p-6 ${m.cls}`}>
                  <div className="font-sugo tabular-nums text-4xl sm:text-5xl font-black text-heading leading-[0.95] mb-2">
                    {m.figure}
                  </div>
                  <div className="font-krisha text-lg text-heading tracking-wide leading-snug mb-1.5">{m.label}</div>
                  <p className="text-xs sm:text-sm text-heading/75 font-medium leading-snug">{m.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Detailed Comparison Table */}
          <div className="lg:col-span-7 rounded-3xl border border-slate-200/90 bg-white shadow-[0_14px_34px_rgba(30,73,99,0.08)] overflow-hidden">
            {/* Desktop / Tablet Table Header */}
            <div className="hidden sm:grid sm:grid-cols-[136px_minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[152px_minmax(0,1fr)_minmax(0,1fr)] border-b border-slate-200 bg-slate-50/90 divide-x divide-slate-200/80">
              <div className="px-4 py-3.5 flex items-center text-[11px] font-extrabold uppercase tracking-[0.14em] text-slate-500">
                Workflow Area
              </div>
              <div className="px-4 py-3.5 flex items-center gap-2 bg-white font-krisha text-lg tracking-wide text-slate-600">
                <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 inline-flex items-center justify-center shrink-0">
                  <X className="w-3 h-3" aria-hidden="true" />
                </span>
                <span>Manual Operations</span>
              </div>
              <div className="px-4 py-3.5 flex items-center gap-2 bg-[#075985] font-krisha text-lg tracking-wide text-[#CEFB3D]">
                <span className="w-5 h-5 rounded-full bg-[#CEFB3D] text-heading inline-flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" aria-hidden="true" />
                </span>
                <span>With Floraxen Labs</span>
              </div>
            </div>

            {/* Table Body Rows */}
            <div className="divide-y divide-slate-200">
              {comparisons.map((item, idx) => (
                <motion.div
                  key={item.area}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.22, delay: idx * 0.02 }}
                  className="grid grid-cols-1 sm:grid-cols-[136px_minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[152px_minmax(0,1fr)_minmax(0,1fr)] sm:divide-x sm:divide-slate-200/85"
                >
                  {/* Column 1: Workflow Area & Benchmark */}
                  <div className="min-w-0 px-4 py-3 sm:py-4 bg-slate-50/85 flex sm:flex-col items-center sm:items-start justify-between sm:justify-center gap-2 border-b sm:border-b-0 border-slate-200/80">
                    <span className="text-xs sm:text-[13px] font-extrabold text-heading leading-snug">
                      {item.area}
                    </span>
                    <span className="text-[11px] font-bold text-[#0284C7] tabular-nums">
                      {item.benchmark}
                    </span>
                  </div>

                  {/* Column 2: Manual Operations */}
                  <div className="min-w-0 px-4 py-3.5 sm:py-4 bg-white flex items-start gap-2.5">
                    <span className="w-5 h-5 mt-0.5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                      <X className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="sm:hidden block text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-500 mb-0.5">
                        Manual Operations
                      </span>
                      <p className="text-xs sm:text-[13px] font-bold text-heading/90 leading-snug mb-1">
                        {item.manualTitle}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.manualDetail}
                      </p>
                    </div>
                  </div>

                  {/* Column 3: With Floraxen Labs AI */}
                  <div className="min-w-0 px-4 py-3.5 sm:py-4 bg-[#E0F2FE]/55 border-t sm:border-t-0 border-slate-200/75 flex items-start gap-2.5">
                    <span className="w-5 h-5 mt-0.5 rounded-full bg-[#CEFB3D] text-heading flex items-center justify-center shrink-0 shadow-xs">
                      <Check className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="sm:hidden block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#075985] mb-0.5">
                        With Floraxen Labs
                      </span>
                      <p className="text-xs sm:text-[13px] font-extrabold text-heading leading-snug mb-1">
                        {item.aiTitle}
                      </p>
                      <p className="text-xs text-heading/80 font-medium leading-relaxed">
                        {item.aiDetail}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
