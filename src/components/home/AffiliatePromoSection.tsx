import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Globe2, Handshake, Sparkles, Wallet } from 'lucide-react';

const promoTiles = [
  {
    icon: Globe2,
    num: '01',
    title: 'Open Worldwide',
    desc: 'Students, professionals, freelancers, and networkers from any country can join free with instant activation.',
    cls: 'bg-white border-slate-200/90 text-heading',
    iconCls: 'bg-[#E0F2FE] text-[#0284C7]',
    dark: false,
  },
  {
    icon: Handshake,
    num: '02',
    title: 'Zero Technical Work',
    desc: 'Just introduce genuine clients who need websites, AI automation, or digital systems — we handle sales, pricing, and delivery.',
    cls: 'bg-[#CEFB3D] border-lime-400 text-heading',
    iconCls: 'bg-[#075985] text-[#CEFB3D]',
    dark: false,
  },
  {
    icon: Wallet,
    num: '03',
    title: 'Monthly Payouts',
    desc: 'Live 8-stage referral tracking and dependable end-of-month payouts via bKash or agreed international methods.',
    cls: 'bg-[#075985] border-[#075985] text-white',
    iconCls: 'bg-[#CEFB3D] text-heading',
    dark: true,
  },
];

export default function AffiliatePromoSection() {
  return (
    <section
      aria-labelledby="affiliate-promo-heading"
      className="py-14 sm:py-20 bg-[#F4F9FD] border-y border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-5">
          <div className="max-w-2xl text-center md:text-left mx-auto md:mx-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2">
              Global Client Referral &amp; Affiliate Program
            </p>
            <h2
              id="affiliate-promo-heading"
              className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] [text-wrap:balance]"
            >
              Want to Earn by Bringing Us{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">clients?</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-body font-medium leading-relaxed">
              No coding or experience required. Connect businesses with Floraxen Labs and earn rewards on every completed project you refer.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 shrink-0">
            <Link to="/affiliate" className="studio-btn-lime">
              <span>Join Our Affiliate Program</span>
              <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {promoTiles.map((tile, idx) => {
            const Icon = tile.icon;
            return (
              <motion.div
                key={tile.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.24, delay: idx * 0.03 }}
                className={`bento-tile p-6 sm:p-7 flex flex-col justify-between ${tile.cls}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${tile.iconCls}`}>
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className={`font-sugo tabular-nums text-3xl font-black leading-none ${tile.dark ? 'text-white/35' : 'text-heading/20'}`}>
                      {tile.num}
                    </span>
                  </div>
                  <h3 className={`font-krisha text-2xl sm:text-[1.65rem] tracking-wide leading-[1.15] mb-2 ${tile.dark ? 'text-white' : 'text-heading'}`}>
                    {tile.title}
                  </h3>
                  <p className={`text-sm leading-relaxed ${tile.dark ? 'text-sky-100/90' : 'text-body font-medium'}`}>
                    {tile.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center md:justify-between gap-3 text-xs sm:text-sm font-bold text-slate-600">
          <span className="inline-flex items-center gap-1.5 text-heading">
            <Sparkles className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
            <span>Free instant registration · Unique FLX partner ID · Zero file uploads</span>
          </span>
          <div className="flex items-center gap-4">
            <Link to="/affiliate/register" className="text-[#0284C7] hover:underline whitespace-nowrap">
              Register Now
            </Link>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <Link to="/employee/login" className="text-heading hover:text-[#0284C7] transition-colors whitespace-nowrap">
              Partner Login
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
