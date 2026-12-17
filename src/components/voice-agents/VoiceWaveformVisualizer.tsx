import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AudioLines,
  CalendarCheck,
  Database,
  Pause,
  PhoneCall,
  PhoneForwarded,
  Play,
  Volume2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface VoiceScenario {
  id: string;
  tabLabel: string;
  direction: string;
  language: string;
  callerLine: string;
  agentLine: string;
  workflowOutcome: string;
  bars: number[];
}

const VOICE_SCENARIOS: VoiceScenario[] = [
  {
    id: 'hotel',
    tabLabel: 'Hotel Front Desk',
    direction: 'Inbound Reception',
    language: 'English / Multilingual',
    callerLine:
      '“Hi, do you have a sea-view suite open from Friday to Sunday for two guests, with airport pickup?”',
    agentLine:
      '“Yes — our Horizon Suite is available for Friday through Sunday. I can hold your reservation now and schedule the airport transfer with your flight details.”',
    workflowOutcome: 'Availability checked · Reservation synced · Confirmation queued',
    bars: [28, 54, 82, 46, 92, 68, 38, 86, 62, 44, 78, 94, 52, 74, 40, 84, 58, 34, 70, 48],
  },
  {
    id: 'clinic',
    tabLabel: 'Medical Clinic',
    direction: 'Inbound Scheduling',
    language: 'English / Bangla',
    callerLine:
      '“I need to reschedule my Thursday dental consultation to next Monday afternoon if Dr. Rahman has an opening.”',
    agentLine:
      '“Dr. Rahman has openings next Monday at 3:00 PM and 4:30 PM. Would you like me to move your booking to 3:00 PM and send an updated reminder?”',
    workflowOutcome: 'Calendar slot verified · Patient record updated · Urgent triage escalates to staff',
    bars: [36, 72, 48, 88, 60, 42, 90, 56, 74, 34, 80, 64, 46, 86, 52, 68, 40, 76, 58, 36],
  },
  {
    id: 'realestate',
    tabLabel: 'Real Estate',
    direction: 'Inbound Qualification',
    language: 'English / Arabic',
    callerLine:
      '“I saw your listing in Gulshan and want to know the floor size and arrange a site visit this week.”',
    agentLine:
      '“That residence spans 2,650 sq ft on the 8th floor. May I confirm your preferred viewing day so I can coordinate with our senior property advisor?”',
    workflowOutcome: 'Buyer intent captured · CRM deal created · Advisor calendar invite sent',
    bars: [44, 62, 90, 52, 76, 40, 84, 68, 38, 92, 58, 72, 48, 80, 64, 42, 86, 54, 66, 38],
  },
  {
    id: 'ecommerce',
    tabLabel: 'Order Support',
    direction: 'Inbound & Follow-up',
    language: 'English / Hindi',
    callerLine:
      '“My order arrived in two packages, and I want to check when the second box will be delivered.”',
    agentLine:
      '“Your second parcel cleared dispatch this morning and is scheduled for afternoon delivery. I can text your live courier link or connect you with support.”',
    workflowOutcome: 'Order status retrieved · Tracking message dispatched · Human transfer ready',
    bars: [32, 66, 78, 50, 88, 44, 72, 90, 56, 40, 84, 62, 70, 46, 82, 54, 68, 38, 74, 50],
  },
];

export default function VoiceWaveformVisualizer({
  compact = false,
  darkSurface = true,
}: {
  compact?: boolean;
  darkSurface?: boolean;
}) {
  const [activeId, setActiveId] = useState<string>(VOICE_SCENARIOS[0].id);
  const [isAnimating, setIsAnimating] = useState<boolean>(true);
  const prefersReducedMotion = useReducedMotion();

  const scenario = VOICE_SCENARIOS.find((s) => s.id === activeId) ?? VOICE_SCENARIOS[0];
  const shouldAnimate = isAnimating && !prefersReducedMotion;

  return (
    <div
      className={cn(
        'rounded-3xl border shadow-lg transition-colors',
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-7',
        darkSurface
          ? 'bg-[#075985]/90 border-sky-300/25 text-white backdrop-blur-md'
          : 'bg-white border-slate-200/90 text-heading'
      )}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-current/12">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={cn(
              'w-9 h-9 rounded-2xl flex items-center justify-center shrink-0',
              darkSurface ? 'bg-[#CEFB3D] text-heading' : 'bg-[#0284C7] text-white'
            )}
          >
            <AudioLines className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className={cn('text-xs font-extrabold uppercase tracking-[0.14em]', darkSurface ? 'text-[#CEFB3D]' : 'text-[#0284C7]')}>
              Voice Call Flow Preview
            </p>
            <p className={cn('text-xs font-semibold truncate', darkSurface ? 'text-sky-100/90' : 'text-slate-600')}>
              {scenario.direction} · {scenario.language}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAnimating((prev) => !prev)}
          aria-label={isAnimating ? 'Pause waveform animation' : 'Play waveform animation'}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer min-h-[36px]',
            darkSurface
              ? 'bg-white/12 hover:bg-white/20 text-white'
              : 'bg-sky-50 hover:bg-sky-100 text-heading border border-sky-200'
          )}
        >
          {isAnimating ? (
            <>
              <Pause className="w-3.5 h-3.5 text-[#CEFB3D]" aria-hidden="true" />
              <span>Pause Wave</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-[#CEFB3D]" aria-hidden="true" />
              <span>Play Wave</span>
            </>
          )}
        </button>
      </div>

      {/* Scenario Switcher */}
      <div className="flex flex-wrap gap-1.5 mt-4" role="tablist" aria-label="Voice agent conversation scenarios">
        {VOICE_SCENARIOS.map((item) => {
          const isSelected = item.id === scenario.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(item.id)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer min-h-[34px]',
                isSelected
                  ? darkSurface
                    ? 'bg-[#CEFB3D] text-heading shadow-sm'
                    : 'bg-[#0284C7] text-white shadow-sm'
                  : darkSurface
                    ? 'bg-white/10 text-sky-100 hover:bg-white/20'
                    : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
              )}
            >
              {item.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Animated Waveform Bar Graph */}
      <div
        className={cn(
          'mt-4 rounded-2xl px-4 py-4 flex items-center gap-3',
          darkSurface ? 'bg-[#0369A1]/70 border border-sky-300/15' : 'bg-[#F4F9FD] border border-sky-200/70'
        )}
      >
        <div className="flex items-center gap-1.5 shrink-0">
          <Volume2
            className={cn('w-4 h-4', darkSurface ? 'text-[#CEFB3D]' : 'text-[#0284C7]')}
            aria-hidden="true"
          />
          <span className={cn('text-[11px] font-bold uppercase tracking-wider', darkSurface ? 'text-sky-100' : 'text-slate-600')}>
            Voice Stream
          </span>
        </div>

        <div className="flex-1 h-12 flex items-center justify-between gap-1" aria-hidden="true">
          {scenario.bars.map((heightPct, idx) => {
            const minScale = Math.max(0.28, (heightPct * 0.45) / 100);
            const maxScale = Math.min(1, heightPct / 100);
            return (
              <motion.span
                key={`${scenario.id}-${idx}`}
                className={cn(
                  'w-1 sm:w-1.5 rounded-full origin-center h-full',
                  idx % 3 === 0
                    ? darkSurface
                      ? 'bg-[#CEFB3D]'
                      : 'bg-[#0284C7]'
                    : darkSurface
                      ? 'bg-sky-200/80'
                      : 'bg-sky-400/80'
                )}
                initial={false}
                animate={
                  shouldAnimate
                    ? {
                        scaleY: [minScale, maxScale, minScale * 1.15, minScale],
                      }
                    : { scaleY: maxScale * 0.72 }
                }
                transition={
                  shouldAnimate
                    ? {
                        duration: 1.1 + (idx % 4) * 0.22,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: idx * 0.045,
                      }
                    : { duration: 0.2 }
                }
              />
            );
          })}
        </div>
      </div>

      {/* Conversation Turns */}
      <div className="mt-4 space-y-2.5 text-left">
        <div
          className={cn(
            'rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed',
            darkSurface ? 'bg-white/10 text-sky-50' : 'bg-slate-50 border border-slate-200/80 text-body'
          )}
        >
          <p className={cn('text-[11px] font-extrabold uppercase tracking-wider mb-1', darkSurface ? 'text-sky-200' : 'text-slate-500')}>
            Caller Enquiry
          </p>
          <p>{scenario.callerLine}</p>
        </div>

        <div
          className={cn(
            'rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed',
            darkSurface
              ? 'bg-[#0284C7]/65 border border-sky-300/20 text-white'
              : 'bg-[#ECFCCB]/75 border border-lime-300/80 text-heading'
          )}
        >
          <p className={cn('text-[11px] font-extrabold uppercase tracking-wider mb-1', darkSurface ? 'text-[#CEFB3D]' : 'text-[#075985]')}>
            AI Voice Agent Response
          </p>
          <p>{scenario.agentLine}</p>
        </div>
      </div>

      {/* Connected System Action Row */}
      <div
        className={cn(
          'mt-4 pt-3.5 border-t border-current/12 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold',
          darkSurface ? 'text-sky-100/90' : 'text-slate-600'
        )}
      >
        <span className="inline-flex items-center gap-1.5">
          <CalendarCheck className={cn('w-3.5 h-3.5 shrink-0', darkSurface ? 'text-[#CEFB3D]' : 'text-[#0284C7]')} aria-hidden="true" />
          <span>{scenario.workflowOutcome}</span>
        </span>
        {!compact && (
          <span className="inline-flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Database className="w-3.5 h-3.5 text-[#CEFB3D]" aria-hidden="true" />
              CRM Sync
            </span>
            <span className="inline-flex items-center gap-1">
              <PhoneForwarded className="w-3.5 h-3.5 text-[#CEFB3D]" aria-hidden="true" />
              Human Handoff
            </span>
            <span className="inline-flex items-center gap-1">
              <PhoneCall className="w-3.5 h-3.5 text-[#CEFB3D]" aria-hidden="true" />
              24/7 Ready
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
