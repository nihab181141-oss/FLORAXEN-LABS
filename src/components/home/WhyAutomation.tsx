import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';

const metrics = [
  { figure: '< 2S', label: 'First response speed', note: 'Capture warm leads before competitors reply', cls: 'bg-[#E0F2FE] border-sky-200 text-heading' },
  { figure: '10X', label: 'Output without extra payroll', note: 'Scale inquiry volume without hiring bottlenecks', cls: 'bg-[#CEFB3D] border-lime-400 text-heading' },
];

const comparisons = [
  { traditional: 'Hours of delay while warm prospects move on', ai: 'Instant <2s responses that qualify & book 24/7' },
  { traditional: 'Scattered spreadsheets and forgotten follow-ups', ai: 'Auto-synced CRM records and zero dropped leads' },
  { traditional: 'Lost revenue from after-hours & weekend DMs', ai: 'Always-on capture and live calendar scheduling' },
  { traditional: 'Costly manual data entry and human errors', ai: 'Validated workflows that execute cleanly every time' },
  { traditional: 'Rising staff overhead every time volume grows', ai: 'Predictable monthly coverage that scales effortlessly' },
];

export default function WhyAutomation() {
  return (
    <section id="why" className="py-14 sm:py-20 bg-[#F4F9FD] border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Narrative + Key Outcomes */}
          <div className="lg:col-span-5 text-center lg:text-left">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3.5 [text-wrap:balance]">
              Why Businesses Switch to{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">automation</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium leading-relaxed mb-7">
              Every missed message and delayed follow-up silently costs revenue. We replace manual busywork with dependable systems that convert inquiries automatically.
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

          {/* Right Responsive Before / After Comparison Matrix */}
          <div className="lg:col-span-7 bento-tile bg-white overflow-hidden">
            <div className="hidden sm:grid sm:grid-cols-2 border-b border-slate-200/80">
              <div className="px-5 py-4 bg-[#FFFFFF] font-krisha text-xl tracking-wide text-slate-500">
                Manual Operations
              </div>
              <div className="px-5 py-4 bg-[#075985] font-krisha text-xl tracking-wide text-[#CEFB3D]">
                With Floraxen Labs
              </div>
            </div>

            <div className="divide-y divide-slate-200/75">
              {comparisons.map((item, idx) => (
                <motion.div
                  key={item.traditional}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.22, delay: idx * 0.02 }}
                  className="grid grid-cols-1 sm:grid-cols-2"
                >
                  <div className="min-w-0 px-4 py-3.5 sm:p-4 flex items-center gap-3 bg-[#FFFFFF]/70">
                    <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-xs sm:text-sm text-body font-medium break-words">{item.traditional}</span>
                  </div>

                  <div className="min-w-0 px-4 py-3.5 sm:p-4 flex items-center gap-3 bg-[#E0F2FE]/65 border-t sm:border-t-0 sm:border-l border-slate-200/70">
                    <span className="w-6 h-6 rounded-full bg-[#CEFB3D] text-heading flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-xs sm:text-sm text-heading font-bold break-words">{item.ai}</span>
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
