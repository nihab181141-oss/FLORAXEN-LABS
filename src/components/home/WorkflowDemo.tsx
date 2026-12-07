import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Database, Calendar, CheckCircle2, UserCircle, BrainCircuit, Mail, ArrowRight, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Scenario {
  id: string;
  tabLabel: string;
  userMessage: string;
  aiReply: string;
  outcomeTitle: string;
  intentTags: string[];
  metrics: {
    leads: string;
    leadsDelta: string;
    secondaryLabel: string;
    secondaryVal: string;
    secondaryDelta: string;
  };
}

const scenarios: Scenario[] = [
  {
    id: 'booking',
    tabLabel: 'Appointment Booking',
    userMessage: "Hi, I'd like to book an AI strategy consultation for Thursday.",
    aiReply: 'Happy to schedule that. I have 10:30 AM or 2:00 PM open this Thursday — which works best?',
    outcomeTitle: 'Consultation Booked',
    intentTags: ['Scheduling', 'High Intent', 'Calendar Sync'],
    metrics: { leads: '143', leadsDelta: '+1 saved', secondaryLabel: 'Booked Today', secondaryVal: '29', secondaryDelta: '+1 slot' },
  },
  {
    id: 'lead',
    tabLabel: 'Lead Qualification',
    userMessage: 'We get 40+ WhatsApp inquiries daily and miss half after hours.',
    aiReply: 'Got it — an omnichannel WhatsApp + CRM workflow fits well. What is your monthly inquiry volume?',
    outcomeTitle: 'Lead Qualified & Routed',
    intentTags: ['Omnichannel', 'Qualified B2B', 'CRM Alert'],
    metrics: { leads: '144', leadsDelta: '+1 scored', secondaryLabel: 'Avg Reply Speed', secondaryVal: '1.2s', secondaryDelta: 'Verified' },
  },
  {
    id: 'support',
    tabLabel: 'Support Resolution',
    userMessage: 'Can I update my delivery address for order #FX-4092?',
    aiReply: 'Updated order #FX-4092 in your portal and sent a confirmation receipt to your email.',
    outcomeTitle: 'Ticket Resolved Automatically',
    intentTags: ['Order Update', 'Zero Escalation', 'Portal Sync'],
    metrics: { leads: '89%', leadsDelta: 'Auto-resolved', secondaryLabel: 'Human Escalations', secondaryVal: '11%', secondaryDelta: '-72% load' },
  },
];

const pipelineSteps = [
  { id: 'customer', label: '01. Message Captured', icon: UserCircle, activeStep: 2 },
  { id: 'ai', label: '02. AI Intent & Extraction', icon: BrainCircuit, activeStep: 3 },
  { id: 'crm', label: '03. CRM Record Updated', icon: Database, activeStep: 5 },
  { id: 'calendar', label: '04. Action Executed', icon: Calendar, activeStep: 6 },
  { id: 'notify', label: '05. Team & Client Notified', icon: Mail, activeStep: 7 },
];

export default function WorkflowDemo() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [step, setStep] = useState(2);

  const activeScenario = scenarios[scenarioIdx];

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (step === 0) timeout = setTimeout(() => setStep(1), 350);
    else if (step === 1) timeout = setTimeout(() => setStep(2), 600);
    else if (step === 2) timeout = setTimeout(() => setStep(3), 550);
    else if (step === 3) timeout = setTimeout(() => setStep(4), 950);
    else if (step === 4) timeout = setTimeout(() => setStep(5), 750);
    else if (step === 5) timeout = setTimeout(() => setStep(6), 650);
    else if (step === 6) timeout = setTimeout(() => setStep(7), 650);
    else if (step === 7) timeout = setTimeout(() => setStep(8), 750);
    else if (step === 8) timeout = setTimeout(() => setStep(2), 5500);

    return () => clearTimeout(timeout);
  }, [step]);

  const handleSelectScenario = (idx: number) => {
    setScenarioIdx(idx);
    setStep(2);
  };

  return (
    <section id="demo" className="py-12 sm:py-16 bg-[#FFFFFF] text-heading overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-7">
          <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-2 leading-[0.9] [text-wrap:balance]">
            See How One Message{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">triggers everything</span>
          </h2>
          <p className="text-sm sm:text-base text-body font-medium leading-relaxed mb-5">
            Switch scenarios or tap any workflow step to see how inquiries flow straight into your CRM and calendar.
          </p>

          {/* Interactive Scenario Segmented Control */}
          <div className="inline-flex flex-wrap justify-center gap-1.5 p-1.5 bg-slate-100 rounded-full border border-slate-200/90">
            {scenarios.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectScenario(idx)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap min-h-[38px] ${
                  scenarioIdx === idx
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : 'text-heading/75 hover:text-heading'
                }`}
              >
                {s.tabLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
          {/* Left: Interactive Chat Window */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="bento-tile bg-[#F4F9FD] overflow-hidden flex flex-col flex-1 min-h-[320px] sm:min-h-[390px]">
              <div className="bg-white border-b border-slate-200/80 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0284C7] text-white flex items-center justify-center shrink-0">
                    <Bot size={20} aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-krisha text-xl text-heading leading-none tracking-wide">Floraxen Assistant</h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">Instant response demo</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-heading/70 hover:text-[#0284C7] transition-colors rounded-full p-2.5 hover:bg-[#E0F2FE] cursor-pointer"
                  aria-label="Replay conversation simulation"
                >
                  <RotateCcw size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 p-4 sm:p-5 flex flex-col gap-3.5 overflow-y-auto">
                <AnimatePresence mode="wait">
                  {step >= 2 && (
                    <motion.div
                      key={`${activeScenario.id}-u`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className="self-end max-w-[88%]"
                    >
                      <div className="bg-[#0284C7] text-white px-4 py-3 rounded-2xl rounded-tr-sm text-sm font-medium leading-relaxed">
                        {activeScenario.userMessage}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {step === 4 && (
                  <div className="self-start bg-white border border-slate-200 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1.5" aria-label="AI is replying">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] animate-bounce" style={{ animationDelay: '0.14s' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] animate-bounce" style={{ animationDelay: '0.28s' }} />
                  </div>
                )}

                {step >= 5 && (
                  <motion.div
                    key={`${activeScenario.id}-a`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="self-start max-w-[88%]"
                  >
                    <div className="bg-white border border-slate-200/90 px-4 py-3 rounded-2xl rounded-tl-sm text-heading font-medium text-sm leading-relaxed">
                      {activeScenario.aiReply}
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="p-3.5 bg-white border-t border-slate-200/80">
                <div className="bg-[#FFFFFF] rounded-full px-4 py-2 flex items-center justify-between gap-2 border border-slate-200/90 text-xs sm:text-sm font-medium text-slate-600">
                  <span>Tap a scenario above to preview</span>
                  <span className="w-7 h-7 rounded-full bg-[#CEFB3D] text-heading flex items-center justify-center shrink-0">
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Center: Clickable Workflow Pipeline */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-2.5">
            {pipelineSteps.map((item) => {
              const Icon = item.icon;
              const isActive = step >= item.activeStep;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStep(item.activeStep)}
                  className={`w-full text-left flex items-center gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer min-h-[54px] ${
                    isActive
                      ? 'bg-[#E0F2FE] border-sky-400 text-heading'
                      : 'bg-white border-slate-200/90 text-slate-600 hover:border-sky-400'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isActive ? 'bg-[#0284C7] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-motor text-base sm:text-lg font-bold text-heading truncate">{item.label}</div>
                    {item.id === 'ai' && step >= 3 && (
                      <div className="text-[11px] font-bold text-[#0284C7] truncate mt-0.5">
                        {activeScenario.intentTags.join(' · ')}
                      </div>
                    )}
                  </div>
                  {isActive && <CheckCircle2 className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {/* Right: Live Sync Summary Card (Calm Coastal Slate) */}
          <div className="lg:col-span-3 flex flex-col">
            <div className="rounded-3xl bg-[#075985] text-white p-5 sm:p-6 flex-1 flex flex-col justify-between border border-[#075985] shadow-[0_12px_30px_rgba(30,73,99,0.16)]">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-krisha text-xl text-white tracking-wide">Live Output</span>
                  <span className="text-xs font-bold text-[#CEFB3D]">
                    {step >= 8 ? 'Completed' : 'Running'}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="bg-white/10 rounded-2xl p-4">
                    <div className="text-xs text-sky-100/80 mb-1">Records Processed</div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-sugo tabular-nums text-4xl font-black text-white leading-none">
                        {activeScenario.metrics.leads}
                      </span>
                      <span className="text-xs font-bold text-[#CEFB3D]">
                        {activeScenario.metrics.leadsDelta}
                      </span>
                    </div>
                  </div>

                  <div className="bg-white/10 rounded-2xl p-4">
                    <div className="text-xs text-sky-100/80 mb-1">{activeScenario.metrics.secondaryLabel}</div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-sugo tabular-nums text-4xl font-black text-[#CEFB3D] leading-none">
                        {activeScenario.metrics.secondaryVal}
                      </span>
                      <span className="text-xs font-medium text-sky-100/90">
                        {activeScenario.metrics.secondaryDelta}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/15">
                <div className="text-xs text-sky-100/80 mb-1">Current Status</div>
                <div className="font-motor text-base font-bold text-white mb-4">
                  {step >= 8 ? activeScenario.outcomeTitle : 'Syncing CRM & Alerts...'}
                </div>
                <Link
                  to="/audit"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap min-h-[42px]"
                >
                  <span>Request Free Audit</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
