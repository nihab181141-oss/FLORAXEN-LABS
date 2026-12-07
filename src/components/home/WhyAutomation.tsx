import { motion } from 'motion/react';
import { Check, X } from 'lucide-react';

const metrics = [
  { figure: '< 2S', label: 'Lead response speed', note: 'Instead of hours waiting in an inbox', cls: 'bg-[#E0F2FE] border-sky-200 text-heading' },
  { figure: '10X', label: 'Capacity without hiring', note: 'Handle peak inquiries seamlessly', cls: 'bg-[#CEFB3D] border-lime-400 text-heading' },
];

const comparisons = [
  { traditional: 'Manual replies taking hours', ai: 'Instant 24/7 AI replies in under 2 seconds' },
  { traditional: 'Scattered spreadsheets & notes', ai: 'Auto-synced CRM records and follow-ups' },
  { traditional: 'Missed after-hours & weekend leads', ai: 'Always-on capture and calendar booking' },
  { traditional: 'Error-prone manual data entry', ai: 'Validated multi-step workflow execution' },
  { traditional: 'Rising support overhead as you grow', ai: 'Predictable monthly automation coverage' },
];

export default function WhyAutomation() {
  return (
    <section id="why" className="py-12 sm:py-16 bg-[#F4F9FD] border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Narrative + Key Outcomes */}
          <div className="lg:col-span-5 text-center lg:text-left">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.9] mb-3 [text-wrap:balance]">
              Why Businesses Switch to{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">automation</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium leading-relaxed mb-6">
              Turn scattered DMs, manual follow-ups, and disconnected spreadsheets into quiet systems that capture every inquiry.
            </p>

            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 text-left">
              {metrics.map((m) => (
                <div key={m.label} className={`min-w-0 rounded-3xl border p-4 sm:p-5 ${m.cls}`}>
                  <div className="font-sugo tabular-nums text-4xl sm:text-5xl font-black text-heading leading-[0.88] mb-1.5">
                    {m.figure}
                  </div>
                  <div className="font-krisha text-lg text-heading tracking-wide leading-snug mb-1">{m.label}</div>
                  <p className="text-xs text-heading/75 font-medium leading-snug">{m.note}</p>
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
