import { Cpu } from 'lucide-react';
import Counter from '../ui/Counter';
import TechMarquee from './TechMarquee';

export default function TrustSection() {
  return (
    <section className="bg-[#FFFFFF] border-b border-slate-200/80">
      {/* 3-Layer Distinct Marquee Strip (Tech Stack Logos · Kinetic Typography · Workflow Benchmarks) */}
      <div className="bg-white border-y border-slate-200/80 overflow-hidden">
        <TechMarquee showExtendedRows />
      </div>

      {/* Centered Tall Editorial Statement + 4-Block Studio Bento Showcase */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-12">
          <h2 className="font-sugo text-4xl sm:text-6xl lg:text-[4.25rem] font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] tracking-tight [text-wrap:balance]">
            An AI Automation Agency Built To{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7]">automate</span>{' '}
            Every{' '}
            <span className="text-[#0284C7]">workflow</span>
          </h2>
        </div>

        {/* 4-Card Asymmetric Bento Grid (Coastal Sky · Warm Linen · Soft Sage · Deep Slate) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-stretch">

          {/* Left Coastal Sky Featured Tile */}
          <div className="md:col-span-4 min-w-0 rounded-3xl border border-[#0284C7]/20 bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] p-6 sm:p-7 text-white flex flex-col justify-between min-h-[230px] sm:min-h-[260px] shadow-[0_12px_30px_rgba(30,73,99,0.14)]">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-sky-100">
              <span>Floraxen Systems</span>
              <Cpu className="w-4 h-4 shrink-0" aria-hidden="true" />
            </div>

            <div className="mt-6">
              <div className="font-sugo tabular-nums text-5xl sm:text-6xl lg:text-7xl font-black text-[#CEFB3D] leading-[0.94] mb-2.5">
                <Counter end={50} suffix="+" />
              </div>
              <p className="text-sm font-medium text-sky-50 leading-relaxed">
                Custom AI agents, omnichannel bots, end-to-end workflows, and integrated web systems built for growing businesses.
              </p>
            </div>
          </div>

          {/* Center Warm Linen Bento Tile */}
          <div className="md:col-span-4 min-w-0 rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 flex flex-col justify-between min-h-[230px] sm:min-h-[260px]">
            <div>
              <p className="text-xs font-bold text-slate-500 mb-2">
                Commitment to measurable ROI
              </p>
              <div className="font-sugo tabular-nums text-5xl sm:text-6xl lg:text-7xl font-black text-heading leading-[0.94]">
                <Counter end={99} suffix="%" />
              </div>
              <p className="text-xs font-bold text-[#0284C7] mt-2">Client Satisfaction</p>
            </div>

            <div className="pt-5 mt-5 border-t border-slate-200/80">
              <div className="flex items-center -space-x-2 mb-3">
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
          <div className="md:col-span-4 min-w-0 flex flex-col gap-5">
            <div className="min-w-0 rounded-3xl border border-lime-400 bg-[#CEFB3D] p-6 sm:p-7 flex-1 flex flex-col justify-between text-heading">
              <div>
                <p className="text-xs font-bold text-heading/75 mb-1.5">Workflows Built</p>
                <div className="font-sugo tabular-nums text-5xl lg:text-6xl font-black text-heading leading-[0.94]">
                  <Counter end={200} suffix="+" />
                </div>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-heading/85 mt-3 leading-relaxed">
                Automating sales, customer support, WhatsApp, CRM pipelines, and internal ops daily.
              </p>
            </div>

            <div className="min-w-0 rounded-3xl border border-[#075985] bg-[#075985] p-6 sm:p-7 text-white flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-sky-100/85">Hours Reclaimed</p>
                <p className="text-xs text-sky-100/75 mt-0.5">For client operations</p>
              </div>
              <div className="font-sugo tabular-nums text-4xl lg:text-5xl xl:text-6xl font-black text-[#CEFB3D] leading-[0.94] shrink-0">
                <Counter end={10} suffix="k+" />
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
