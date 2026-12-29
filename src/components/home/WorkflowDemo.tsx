import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Bell,
  BrainCircuit,
  CalendarCheck,
  Database,
  MessageSquareText,
} from 'lucide-react';

interface FlowNode {
  id: string;
  step: string;
  title: string;
  tag: string;
  detail: string;
  icon: typeof MessageSquareText;
}

const FLOW_NODES: FlowNode[] = [
  {
    id: 'message',
    step: '01',
    title: 'Message Arrives',
    tag: 'WhatsApp · IG · Web',
    detail: 'A customer sends a DM or inquiry at any hour — even at 2 AM.',
    icon: MessageSquareText,
  },
  {
    id: 'ai',
    step: '02',
    title: 'AI Responds',
    tag: '1.2s Reply',
    detail: 'Your custom AI agent answers instantly, qualifies intent, and captures details.',
    icon: BrainCircuit,
  },
  {
    id: 'crm',
    step: '03',
    title: 'CRM Synced',
    tag: 'Auto Logged',
    detail: 'Contact record, tags, and lead score update automatically with zero manual entry.',
    icon: Database,
  },
  {
    id: 'calendar',
    step: '04',
    title: 'Call Booked',
    tag: 'Calendar Live',
    detail: 'Qualified buyers pick a slot and receive an instant calendar confirmation.',
    icon: CalendarCheck,
  },
  {
    id: 'alert',
    step: '05',
    title: 'Team Alerted',
    tag: 'Pipeline Ready',
    detail: 'Your team receives a clean summary notification right before the call.',
    icon: Bell,
  },
];

const STEP_DWELL_MS = 1650;

export default function WorkflowDemo() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % FLOW_NODES.length);
    }, STEP_DWELL_MS);

    return () => window.clearInterval(timer);
  }, [paused]);

  const activeNode = FLOW_NODES[activeIdx];
  const progressPct = (activeIdx / (FLOW_NODES.length - 1)) * 100;

  return (
    <section
      id="demo"
      className="py-10 sm:py-14 bg-[#F4F9FD] border-y border-slate-200/80 scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative overflow-hidden rounded-[28px] bg-white px-5 py-7 sm:px-9 sm:py-9 text-heading shadow-[0_12px_36px_rgba(2,132,199,0.06)] border border-slate-200/90"
        >
          {/* Compact Header */}
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div className="max-w-xl">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-1.5">
                Live Automation Flow
              </p>
              <h2 className="font-sugo text-3xl sm:text-4xl lg:text-[2.6rem] font-black uppercase leading-[0.95] tracking-tight text-heading [text-wrap:balance]">
                See how one message triggers{' '}
                <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
                  everything
                </span>
              </h2>
            </div>

            <Link
              to="/ai-automation/inquire"
              className="inline-flex items-center gap-2 self-start sm:self-auto bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-4 pr-1.5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold transition-all hover:-translate-y-0.5 whitespace-nowrap min-h-[40px] shadow-xs"
            >
              <span>Automate Yours</span>
              <span className="w-6 h-6 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>

          {/* Animated Horizontal Pipeline (Desktop) / Compact Grid (Mobile) */}
          <div className="relative z-10">
            {/* Desktop Glowing Beam Rail */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-[26px] left-[10%] right-[10%] h-[3px] rounded-full bg-slate-200 overflow-hidden"
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#CEFB3D] shadow-[0_0_12px_rgba(206,251,61,0.9)]"
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5 sm:gap-3">
              {FLOW_NODES.map((node, idx) => {
                const Icon = node.icon;
                const isActive = idx === activeIdx;
                const isPassed = idx < activeIdx;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-pressed={isActive}
                    className={`group relative flex md:flex-col items-center md:text-center gap-3 md:gap-2.5 rounded-2xl p-3 md:p-2 transition-all duration-300 cursor-pointer border ${
                      isActive
                        ? 'bg-[#F0F9FF] border-[#0284C7] shadow-[0_8px_24px_rgba(2,132,199,0.14)]'
                        : isPassed
                          ? 'bg-[#F4F9FD] border-[#38BDF8]/55'
                          : 'bg-white border-slate-200/80 hover:border-sky-300'
                    }`}
                  >
                    <motion.div
                      animate={{
                        scale: isActive ? 1.1 : 1,
                      }}
                      transition={{ duration: 0.3 }}
                      className={`relative w-11 h-11 md:w-[46px] md:h-[46px] rounded-2xl flex items-center justify-center shrink-0 transition-colors duration-300 ${
                        isActive
                          ? 'bg-[#CEFB3D] text-[#075985] shadow-[0_0_20px_rgba(206,251,61,0.75)] ring-2 ring-[#0284C7]/25'
                          : isPassed
                            ? 'bg-[#0284C7] text-white shadow-[0_4px_12px_rgba(2,132,199,0.3)]'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-2xl border-2 border-[#CEFB3D] animate-ping opacity-60"
                        />
                      )}
                      <Icon className="w-5 h-5 relative z-10" aria-hidden="true" />
                    </motion.div>

                    <div className="min-w-0 text-left md:text-center">
                      <p
                        className={`font-krisha text-[1.02rem] sm:text-lg tracking-wide leading-tight ${
                          isActive ? 'text-[#0284C7]' : 'text-heading'
                        }`}
                      >
                        {node.title}
                      </p>
                      <p
                        className={`text-[11px] font-bold mt-0.5 leading-tight ${
                          isActive
                            ? 'text-[#075985]'
                            : isPassed
                              ? 'text-[#0284C7]'
                              : 'text-slate-500'
                        }`}
                      >
                        {node.tag}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Single Compact Live Action Bar */}
          <div className="relative z-10 mt-5 rounded-2xl bg-[#F4F9FD] border border-sky-200/80 px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0 flex items-center gap-3">
              <span className="font-sugo tabular-nums text-lg font-black text-[#0284C7] leading-none shrink-0">
                {activeNode.step}
              </span>
              <span aria-hidden="true" className="h-5 w-px bg-sky-200 shrink-0" />
              <div className="min-w-0 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={activeNode.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                    className="text-xs sm:text-sm font-medium text-heading leading-snug"
                  >
                    {activeNode.detail}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
              {FLOW_NODES.map((node, idx) => (
                <span
                  key={node.id}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeIdx
                      ? 'w-5 bg-[#0284C7]'
                      : idx < activeIdx
                        ? 'w-2 bg-[#CEFB3D]'
                        : 'w-2 bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
