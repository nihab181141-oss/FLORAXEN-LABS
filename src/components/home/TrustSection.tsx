import { Cpu, Sparkles } from 'lucide-react';
import Counter from '../ui/Counter';
import TechMarquee from './TechMarquee';

export default function TrustSection() {
  return (
    <section className="bg-[#FFFFFF] border-b border-slate-200/80">
      {/* Fast Crisp Tech Logo Strip */}
      <div className="bg-white/75 border-y border-slate-200/70 py-4 sm:py-5">
        <TechMarquee />
      </div>

      {/* Centered Tall Editorial Statement + 4-Block Studio Bento Showcase */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center max-w-4xl mx-auto mb-9 sm:mb-11">
          <h2 className="font-sugo text-4xl sm:text-6xl lg:text-[4.25rem] font-black uppercase text-heading leading-[0.92] tracking-tight [text-wrap:balance]">
            An Automation Studio Built For{' '}
            <span className="inline-flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#0284C7] text-white align-middle mx-0.5">
              <Cpu className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </span>{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7]">smarter</span>{' '}
            Workflows &amp;{' '}
            <span className="inline-flex items-center justify-center w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#CEFB3D] text-heading align-middle mx-0.5">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </span>{' '}
            <span className="text-[#0284C7]">faster</span> Scale
          </h2>
        </div>

        {/* 4-Card Asymmetric Bento Grid (Coastal Sky · Warm Linen · Soft Sage · Deep Slate) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">

          {/* Left Coastal Sky Featured Tile */}
          <div className="md:col-span-4 rounded-3xl border border-[#0284C7]/20 bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] p-6 text-white flex flex-col justify-between min-h-[230px] sm:min-h-[260px] shadow-[0_12px_30px_rgba(30,73,99,0.14)]">
            <div className="flex items-center justify-between text-xs font-bold text-sky-100">
              <span>Floraxen Systems</span>
              <Cpu className="w-4 h-4" aria-hidden="true" />
            </div>

            <div className="mt-6">
              <div className="font-sugo tabular-nums text-6xl sm:text-7xl font-black text-[#CEFB3D] leading-[0.86] mb-2">
                <Counter end={50} suffix="+" />
              </div>
              <p className="text-xs sm:text-sm font-medium text-sky-50 leading-relaxed">
                Production AI agents, support bots, and websites delivered for growing businesses.
              </p>
            </div>
          </div>

          {/* Center Warm Linen Bento Tile */}
          <div className="md:col-span-4 rounded-3xl border border-slate-200/90 bg-white p-6 flex flex-col justify-between min-h-[230px] sm:min-h-[260px]">
            <div>
              <p className="text-xs font-bold text-slate-500 mb-1.5">
                Commitment to measurable ROI
              </p>
              <div className="font-sugo tabular-nums text-6xl sm:text-7xl font-black text-heading leading-[0.86]">
                <Counter end={99} suffix="%" />
              </div>
              <p className="text-xs font-bold text-[#0284C7] mt-1.5">Client Satisfaction</p>
            </div>

            <div className="pt-5 mt-5 border-t border-slate-200/80">
              <div className="flex items-center -space-x-2 mb-2.5">
                {['SJ', 'MC', 'DR', 'AK'].map((init, i) => (
                  <span
                    key={init}
                    className={`w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold ${
                      i === 0
                        ? 'bg-[#0284C7] text-white'
                        : i === 1
                          ? 'bg-[#CEFB3D] text-heading'
                          : i === 2
                            ? 'bg-[#38BDF8] text-heading'
                            : 'bg-[#075985] text-white'
                    }`}
                  >
                    {init}
                  </span>
                ))}
              </div>
              <p className="text-xs sm:text-sm text-body font-medium leading-relaxed">
                &ldquo;Their automation system completely reshaped how we qualify leads and book appointments 24/7.&rdquo;
              </p>
            </div>
          </div>

          {/* Right Stacked Bento Column (Soft Sage + Deep Coastal Slate) */}
          <div className="md:col-span-4 flex flex-col gap-4">
            <div className="rounded-3xl border border-lime-400 bg-[#CEFB3D] p-6 flex-1 flex flex-col justify-between text-heading">
              <div>
                <p className="text-xs font-bold text-heading/75 mb-1">Workflows Built</p>
                <div className="font-sugo tabular-nums text-6xl font-black text-heading leading-[0.86]">
                  <Counter end={200} suffix="+" />
                </div>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-heading/85 mt-3 leading-relaxed">
                Running daily across WhatsApp, Instagram, CRM pipelines, and web chat.
              </p>
            </div>

            <div className="rounded-3xl border border-[#075985] bg-[#075985] p-6 text-white flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-sky-100/80">Hours Reclaimed</p>
                <p className="text-xs text-sky-100/75 mt-0.5">For client operations</p>
              </div>
              <div className="font-sugo tabular-nums text-5xl sm:text-6xl font-black text-[#CEFB3D] leading-[0.88]">
                <Counter end={10} suffix="k+" />
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
