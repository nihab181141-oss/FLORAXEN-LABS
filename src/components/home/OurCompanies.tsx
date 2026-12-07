import { Link } from 'react-router-dom';
import { ArrowUpRight, Layers, Sparkles, Stethoscope } from 'lucide-react';
import { companies } from '@/data/companies';
import Logo from '../Logo';

const visuals = [
  { icon: Layers, bg: 'bg-[#E0F2FE] border-sky-200', iconCls: 'bg-[#0284C7] text-white' },
  { icon: Sparkles, bg: 'bg-[#CEFB3D] border-lime-400', iconCls: 'bg-[#075985] text-[#CEFB3D]' },
  { icon: Stethoscope, bg: 'bg-[#F4F9FD] border-slate-200/90', iconCls: 'bg-[#075985] text-[#CEFB3D]' },
];

export default function OurCompanies() {
  return (
    <section className="py-10 sm:py-12 border-t border-slate-200/80 bg-[#FFFFFF] cv-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="font-krisha text-lg tracking-wider text-heading mb-5">
          Ecosystem &amp; Ventures
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
          {companies.map((company, idx) => {
            const v = visuals[idx % visuals.length];
            const Icon = v.icon;
            const isFloraxen = company.name === 'Floraxen Labs';
            const inner = (
              <>
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${v.iconCls}`}>
                  {isFloraxen ? (
                    <Logo className="w-5 h-5" hideText light />
                  ) : (
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  )}
                </span>
                <span className="font-krisha text-2xl tracking-wide text-heading group-hover:text-[#0284C7] transition-colors flex items-center gap-1">
                  {company.name}
                  {company.external && <ArrowUpRight className="w-4 h-4 opacity-70" aria-hidden="true" />}
                </span>
              </>
            );
            const cls = `bento-tile group p-4 flex items-center justify-center gap-3 min-h-[60px] ${v.bg}`;

            return company.external ? (
              <a key={company.name} href={company.href} target="_blank" rel="noopener noreferrer" className={cls}>
                {inner}
              </a>
            ) : (
              <Link key={company.name} to={company.href} className={cls}>
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
