import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Layers, Sparkles, Stethoscope } from 'lucide-react';
import { companies } from '@/data/companies';
import Logo from '../Logo';

const companyStyles = [
  {
    icon: Layers,
    card: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
    iconBg: 'bg-white/20 text-[#CEFB3D]',
  },
  {
    icon: Sparkles,
    card: 'bg-[#ECFCCB] border-lime-300/70 text-[#000000]',
    iconBg: 'bg-[#CEFB3D] text-[#000000]',
  },
  {
    icon: Stethoscope,
    card: 'bg-[#075985] border-sky-800/40 text-white',
    iconBg: 'bg-[#CEFB3D] text-[#000000]',
  },
];

export default function FounderCompanies() {
  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="text-center mb-9"
        >
          <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.9] tracking-tight [text-wrap:balance]">
            Building Beyond{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7]">Floraxen</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          {companies.map((company, idx) => {
            const style = companyStyles[idx % companyStyles.length];
            const Icon = style.icon;
            const isLightText = style.card.includes('text-white');
            const isFloraxen = company.name === 'Floraxen Labs';

            const CardInner = (
              <>
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${isFloraxen ? 'bg-white/15' : style.iconBg}`}>
                  {isFloraxen ? (
                    <Logo className="w-7 h-7" hideText light />
                  ) : (
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>
                <h3 className="font-krisha text-2xl tracking-wide mb-1.5 flex items-center gap-1.5">
                  {company.name}
                  {company.external && (
                    <ArrowUpRight className="w-4 h-4 opacity-80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
                  )}
                </h3>
                <p className={`text-sm leading-relaxed ${isLightText ? 'text-sky-100/90' : 'text-body'}`}>
                  {company.shortDescription}
                </p>
              </>
            );

            const className = `group p-6 rounded-3xl border shadow-sm bento-tile block h-full ${style.card}`;

            return company.external ? (
              <motion.a
                key={company.name}
                href={company.href}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className={className}
              >
                {CardInner}
              </motion.a>
            ) : (
              <motion.div
                key={company.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
              >
                <Link to={company.href} className={className}>
                  {CardInner}
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
