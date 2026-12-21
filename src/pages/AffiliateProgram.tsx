import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Clock,
  Handshake,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import Seo from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';
import { cn } from '@/lib/utils';
import {
  AFFILIATE_CURRENCIES,
  AFFILIATE_SERVICES_LIST,
  CLIENT_TYPES_LIST,
  DEFAULT_AFFILIATE_SETTINGS,
  type AffiliateCurrency,
  type AffiliateSettingsRecord,
} from '@/types/affiliate';
import { convertAffiliateCurrency, formatAffiliateMoney } from '@/lib/affiliateFinance';
import { subscribeAffiliateSettings } from '@/lib/affiliateService';

const CURRENCY_META: Record<AffiliateCurrency, { flag: string; symbol: string }> = {
  BDT: { flag: '🇧🇩', symbol: '৳' },
  USD: { flag: '🇺🇸', symbol: '$' },
  EUR: { flag: '🇪🇺', symbol: '€' },
  GBP: { flag: '🇬🇧', symbol: '£' },
};

const SEVEN_PHASES = [
  {
    step: '01',
    title: 'Register Free Online',
    desc: 'Complete our quick registration form with zero fees and zero file uploads. Your affiliate ID and login credentials are issued instantly.',
  },
  {
    step: '02',
    title: 'Spot an Opportunity',
    desc: 'Find individuals, startups, shops, clinics, agencies, or companies that need a website, AI automation, CRM, chatbot, or branding.',
  },
  {
    step: '03',
    title: 'Submit Client Referral',
    desc: 'Log in to your affiliate dashboard and submit the lead using "Bring a New Client". Every submission receives a unique referral tracking ID.',
  },
  {
    step: '04',
    title: 'Verification & Review',
    desc: 'Our team verifies the referral for authenticity and uniqueness to ensure there are no duplicate submissions across our partner network.',
  },
  {
    step: '05',
    title: 'Floraxen Handles Everything',
    desc: 'We manage client calls, discussions, requirement gathering, quotations, negotiation, agreements, software development, and support.',
  },
  {
    step: '06',
    title: 'Project Completion',
    desc: 'Track your lead live through 9 transparent stages until the client project is confirmed and marked Work Completed.',
  },
  {
    step: '07',
    title: 'Commission & Monthly Payout',
    desc: 'Once work completes, the administrator credits your project reward. Confirmed unpaid balances are paid monthly via bKash or agreed method.',
  },
];

const AFFILIATE_FAQS = [
  {
    q: 'Do I need coding, design, or technical skills to join?',
    a: 'Not at all. Your only job is to introduce genuine potential clients who need digital services. Floraxen Labs takes care of all technical communication, development, delivery, and support.',
  },
  {
    q: 'Is there any fee or approval waiting period to join?',
    a: 'No. Registration is 100% free worldwide and automatic. Once you submit the registration form, your unique FLX partner ID and login credentials are created immediately.',
  },
  {
    q: 'How and when are affiliate commissions calculated?',
    a: 'Commissions are assigned individually per completed project based on project value, scope, complexity, and commercial agreement. Submitting a lead does not guarantee income — commissions are credited only after an approved client project is marked Work Completed.',
  },
  {
    q: 'How do I get paid?',
    a: 'At the end of every calendar month, Floraxen Labs reviews all verified unpaid commissions and sends payouts via your registered bKash number (for Bangladesh partners) or an agreed international payout method for overseas affiliates.',
  },
  {
    q: 'What happens if two affiliates submit the same client?',
    a: 'Our system automatically checks for duplicate client names, email addresses, phone numbers, and website domains. Each project can only earn commission once, following our first-verified-submission review policy.',
  },
  {
    q: 'Can I reset my password from the login screen?',
    a: 'For partner account security, self-service password renewal is disabled for affiliate accounts. Please store your issued credentials PDF safely or contact Floraxen Labs management if you ever need assisted recovery.',
  },
  {
    q: 'Can students or part-time partners outside Bangladesh participate?',
    a: 'Yes! Regardless of age, profession, education, or country, anyone with an honest network can participate and receive rewards through bKash or an agreed international payment method.',
  },
];

const STAGES_PREVIEW = [
  'Pending Review',
  'Referral Approved',
  'Client Contacted',
  'Discussion in Progress',
  'Quotation Sent',
  'Negotiation',
  'Project Confirmed',
  'Development in Progress',
  'Work Completed',
];

const EXAMPLE_TILE_STYLES = [
  'bg-white border-slate-200/90 text-heading',
  'bg-[#E0F2FE] border-sky-200 text-heading',
  'bg-[#CEFB3D] border-lime-400 text-heading',
  'bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] border-[#0284C7]/40 text-white shadow-[0_14px_34px_rgba(30,73,99,0.18)]',
];

const PHASE_TILE_STYLES = [
  'bg-white border-slate-200/90',
  'bg-[#F4F9FD] border-slate-200/90',
  'bg-[#E0F2FE] border-sky-200',
  'bg-white border-slate-200/90',
  'bg-[#F4F9FD] border-slate-200/90',
  'bg-white border-slate-200/90',
  'bg-[#E0F2FE] border-sky-200',
];

function splitHeadline(headline: string): { lead: string; accent: string } {
  const words = headline.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 2) {
    return { lead: headline.trim(), accent: '' };
  }
  const splitIdx = Math.max(1, words.length - 3);
  return {
    lead: words.slice(0, splitIdx).join(' '),
    accent: words.slice(splitIdx).join(' '),
  };
}

export default function AffiliateProgram() {
  const [settings, setSettings] = useState<AffiliateSettingsRecord>({
    ...DEFAULT_AFFILIATE_SETTINGS,
    updatedAt: null,
  });
  const [currency, setCurrency] = useState<AffiliateCurrency>('BDT');
  const [calcProjects, setCalcProjects] = useState<number>(3);
  const [calcUsdPerProject, setCalcUsdPerProject] = useState<number>(30);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const switcherId = useId();

  useEffect(() => {
    const unsub = subscribeAffiliateSettings((data) => {
      setSettings(data);
      setCurrency((prev) => prev || data.defaultDisplayCurrency || 'BDT');
    });
    return () => unsub();
  }, []);

  const { lead: headlineLead, accent: headlineAccent } = useMemo(
    () => splitHeadline(settings.headline || DEFAULT_AFFILIATE_SETTINGS.headline),
    [settings.headline]
  );

  const calcTotalConverted = useMemo(() => {
    const usdTotal = calcProjects * calcUsdPerProject;
    return convertAffiliateCurrency(usdTotal, 'USD', currency, settings.exchangeRates);
  }, [calcProjects, calcUsdPerProject, currency, settings.exchangeRates]);

  const calcPerProjectConverted = useMemo(
    () => convertAffiliateCurrency(calcUsdPerProject, 'USD', currency, settings.exchangeRates),
    [calcUsdPerProject, currency, settings.exchangeRates]
  );

  return (
    <>
      <Seo
        title="Global Affiliate Program | Floraxen Labs"
        description="Join the Floraxen Labs Global Client Referral & Affiliate Program. Introduce businesses that need websites, AI automation, or digital systems and earn rewards on completed projects."
        path="/affiliate"
        keywords={[
          'Floraxen Labs affiliate program',
          'client referral program',
          'earn by referring clients',
          'Bangladesh affiliate bKash',
          'digital agency referral partner',
        ]}
      />

      {/* HERO SECTION — exact sky-hero-compact studio signature */}
      <section className="relative pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden sky-hero-compact text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <Breadcrumbs items={[{ label: 'Affiliate Program' }]} light className="mb-5" />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase leading-[0.98] sm:leading-[0.94] tracking-tight mb-4 [text-wrap:balance] text-white max-w-4xl mx-auto">
              {headlineLead}
              {headlineAccent && (
                <>
                  {' '}
                  <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                    {headlineAccent.toLowerCase()}
                  </span>
                </>
              )}
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium leading-relaxed max-w-2xl mx-auto mb-7">
              {settings.subheadline}
            </p>

            <div className="flex flex-wrap justify-center items-center gap-3.5 mb-9">
              <Link to="/affiliate/register" className="studio-btn-lime">
                <span>{settings.registrationOpen ? 'Apply Free — Instant Access' : 'View Registration Status'}</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
              <Link to="/employee/login" className="studio-btn-white">
                <Lock className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>Affiliate Login</span>
              </Link>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
            {[
              { value: 'Free', label: 'Joining Fee', bg: 'bg-white text-heading' },
              { value: 'Instant', label: 'Account Activation', bg: 'bg-[#CEFB3D] text-heading' },
              { value: 'None', label: 'Tech Skills Needed', bg: 'bg-[#E0F2FE] text-heading' },
              { value: 'Monthly', label: 'Payout Cycle', bg: 'bg-[#075985] text-white border border-sky-300/25' },
            ].map((item) => (
              <div key={item.label} className={cn('min-w-0 rounded-3xl p-4 sm:p-5 text-center shadow-sm', item.bg)}>
                <div className="font-sugo text-xl sm:text-2xl lg:text-3xl font-black tabular-nums leading-[1.02] break-words mb-1.5">
                  {item.value}
                </div>
                <div className="text-[11px] sm:text-xs font-bold opacity-85 leading-snug">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHAT IS IT / WHO CAN JOIN / WHY JOIN */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.94]">
              Built for Global{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
                partners
              </span>
            </h2>
            <p className="text-sm sm:text-base text-body mt-3 leading-relaxed">
              No coding, no agency overhead, no waiting lists — introduce genuine businesses that need digital systems and let Floraxen Labs deliver everything end to end.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <article className="bento-tile bg-white p-7 sm:p-8 flex flex-col">
              <div className="w-12 h-12 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center mb-5 shadow-xs">
                <Handshake className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">What Is This Program?</h3>
              <p className="text-sm text-body leading-relaxed mt-2.5">
                A worldwide referral partnership where anyone can earn rewards by introducing genuine businesses, startups, or individuals who need professional websites, AI automation, CRM software, chatbots, or branding from Floraxen Labs.
              </p>
            </article>

            <article className="bento-tile bg-[#CEFB3D] border-lime-400 p-7 sm:p-8 flex flex-col">
              <div className="w-12 h-12 rounded-2xl bg-[#075985] text-[#CEFB3D] flex items-center justify-center mb-5 shadow-xs">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">Who Can Join?</h3>
              <p className="text-sm text-heading/85 font-medium leading-relaxed mt-2.5">
                Anyone worldwide — students, young earners, freelancers, sales networkers, agency owners, community admins, and professionals. No degree, age restriction, resume, or technical background is required.
              </p>
            </article>

            <article className="bento-tile bg-[#075985] border-[#0369A1] text-white p-7 sm:p-8 flex flex-col">
              <div className="w-12 h-12 rounded-2xl bg-white/15 text-[#CEFB3D] flex items-center justify-center mb-5">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-krisha text-2xl sm:text-3xl text-white tracking-wide">Why Partner With Us?</h3>
              <p className="text-sm text-sky-50/95 leading-relaxed mt-2.5">
                Full transparency with live stage tracking, deterministic single-credit commissions, zero client-management burden, instant portal onboarding, and dependable end-of-month payouts via bKash or international transfer.
              </p>
            </article>
          </div>

          {/* AFFILIATE VS FLORAXEN */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
            <div className="bento-tile bg-[#F4F9FD] p-7 sm:p-9">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-1">
                Simple Responsibility
              </p>
              <h3 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-heading leading-none">
                What You{' '}
                <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
                  do
                </span>
              </h3>
              <ul className="mt-5 space-y-3">
                {[
                  'Find businesses, clinics, shops, startups, or founders needing digital solutions.',
                  'Introduce Floraxen Labs and gather basic contact / requirement info.',
                  'Submit the lead through your Affiliate Dashboard with one click.',
                  'Track progress transparently and receive monthly payouts on completed deals.',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-body font-medium">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-5 border-t border-slate-200/80 space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  You Do NOT Need To
                </p>
                <div className="flex flex-wrap gap-2 text-xs">
                  {['Build websites', 'Write code', 'Negotiate pricing', 'Manage delivery', 'Provide tech support'].map(
                    (no) => (
                      <span
                        key={no}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 text-slate-700 font-semibold"
                      >
                        <XCircle className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" />
                        {no}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="bento-tile bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] text-white border-[#0284C7]/40 shadow-[0_14px_34px_rgba(30,73,99,0.18)] p-7 sm:p-9">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#CEFB3D] mb-1">
                Full-Service Delivery
              </p>
              <h3 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-white leading-none">
                What Floraxen{' '}
                <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                  handles
                </span>
              </h3>
              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  'Client Communication',
                  'Business Discussions',
                  'Requirements Collection',
                  'Pricing & Quotations',
                  'Contract Negotiations',
                  'Project Agreements',
                  'Full Development & QA',
                  'Launch & Client Support',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-sky-50 font-medium">
                    <BadgeCheck className="w-4 h-4 text-[#CEFB3D] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-xs sm:text-sm text-sky-100/95 border-t border-white/20 pt-4 leading-relaxed">
                Every lead stays linked to your unique Affiliate ID inside our system so you always have full visibility from review to final payout.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EARNINGS, SPRING CURRENCY SWITCHER & CALCULATOR */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-y border-slate-200/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-1.5">
              Illustrative Earnings
            </p>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.94]">
              Transparent{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
                reward examples
              </span>
            </h2>
            <p className="text-sm sm:text-base text-body mt-3 leading-relaxed">
              {settings.defaultCommissionGuideline}
            </p>

            {/* Spring Currency Switcher matching CurrencySwitcher.tsx */}
            <div
              role="radiogroup"
              aria-label="Select affiliate reward display currency"
              className="mt-6 relative inline-flex max-w-full flex-wrap justify-center items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 rounded-full bg-white border border-sky-200/90 shadow-[0_4px_16px_rgba(2,132,199,0.08)]"
            >
              {AFFILIATE_CURRENCIES.map((cur) => {
                const active = currency === cur;
                return (
                  <motion.button
                    key={cur}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setCurrency(cur)}
                    className={cn(
                      'relative z-10 px-3 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-colors duration-200 flex items-center gap-1.5 cursor-pointer min-h-[38px] whitespace-nowrap',
                      active ? 'text-white' : 'text-heading hover:text-[#0284C7]'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`affiliate-currency-pill-${switcherId}`}
                        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0284C7] to-[#075985] rounded-full shadow-[0_4px_12px_rgba(2,132,199,0.28)]"
                        transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.8 }}
                      />
                    )}
                    <span aria-hidden="true" className="text-sm leading-none">
                      {CURRENCY_META[cur].flag}
                    </span>
                    <span>{cur}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none transition-colors duration-200',
                        active ? 'bg-white/20 text-[#CEFB3D]' : 'bg-sky-100 text-[#075985]'
                      )}
                    >
                      {CURRENCY_META[cur].symbol}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-10">
            {settings.earningExamples.map((ex, idx) => {
              const totalUsd = ex.projects * ex.sampleCommissionUsd;
              const convertedTotal = convertAffiliateCurrency(
                totalUsd,
                'USD',
                currency,
                settings.exchangeRates
              );
              const convertedUnit = convertAffiliateCurrency(
                ex.sampleCommissionUsd,
                'USD',
                currency,
                settings.exchangeRates
              );
              const isDark = idx % EXAMPLE_TILE_STYLES.length === 3;
              const isLime = idx % EXAMPLE_TILE_STYLES.length === 2;
              return (
                <div
                  key={`${ex.projects}-${idx}`}
                  className={cn(
                    'bento-tile p-6 sm:p-7 flex flex-col justify-between',
                    EXAMPLE_TILE_STYLES[idx % EXAMPLE_TILE_STYLES.length]
                  )}
                >
                  <div>
                    <p
                      className={cn(
                        'text-xs font-extrabold uppercase tracking-[0.12em]',
                        isDark ? 'text-[#CEFB3D]' : isLime ? 'text-[#075985]' : 'text-[#0284C7]'
                      )}
                    >
                      {ex.label}
                    </p>
                    <p
                      className={cn(
                        'font-sugo tabular-nums text-4xl sm:text-5xl font-black leading-none mt-3',
                        isDark ? 'text-white' : 'text-heading'
                      )}
                    >
                      <AnimatedPrice
                        currencyKey={`${currency}-${idx}`}
                        value={formatAffiliateMoney(convertedTotal, currency, { compact: true })}
                      />
                    </p>
                  </div>
                  <p
                    className={cn(
                      'text-xs font-semibold mt-5 pt-3 border-t',
                      isDark
                        ? 'text-sky-100 border-white/20'
                        : isLime
                        ? 'text-heading/80 border-heading/15'
                        : 'text-slate-600 border-slate-200/70'
                    )}
                  >
                    Example avg: {formatAffiliateMoney(convertedUnit, currency, { compact: true })} / completed project
                  </p>
                </div>
              );
            })}
          </div>

          {/* Interactive Calculator */}
          <div className="bento-tile bg-white p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#075985] flex items-center justify-center shrink-0">
                  <Calculator className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-krisha text-2xl sm:text-3xl text-heading leading-tight tracking-wide">
                    Interactive Earning Estimator
                  </h3>
                  <p className="text-xs sm:text-sm text-body">
                    Adjust project volume and example reward per deal to estimate potential earnings.
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-heading mb-2">
                  <label htmlFor="calc-projects">Completed Projects Referred</label>
                  <span className="text-[#0284C7] font-extrabold tabular-nums">
                    {calcProjects} {calcProjects === 1 ? 'project' : 'projects'}
                  </span>
                </div>
                <input
                  id="calc-projects"
                  type="range"
                  min={1}
                  max={25}
                  value={calcProjects}
                  onChange={(e) => setCalcProjects(Number(e.target.value))}
                  className="w-full accent-[#0284C7] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-heading mb-2">
                  <label htmlFor="calc-reward">Illustrative Reward per Project ({currency})</label>
                  <span className="text-[#0284C7] font-extrabold tabular-nums">
                    {formatAffiliateMoney(calcPerProjectConverted, currency, { compact: true })}
                  </span>
                </div>
                <input
                  id="calc-reward"
                  type="range"
                  min={10}
                  max={250}
                  step={5}
                  value={calcUsdPerProject}
                  onChange={(e) => setCalcUsdPerProject(Number(e.target.value))}
                  className="w-full accent-[#0284C7] cursor-pointer"
                />
              </div>
            </div>

            <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#075985] via-[#0369A1] to-[#0284C7] text-white p-7 sm:p-8 text-center shadow-[0_14px_34px_rgba(30,73,99,0.18)]">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-sky-100">
                Illustrative Total ({currency})
              </p>
              <p className="font-sugo tabular-nums text-5xl sm:text-6xl font-black text-[#CEFB3D] leading-none mt-2">
                <AnimatedPrice
                  currencyKey={`${currency}-${calcProjects}-${calcUsdPerProject}`}
                  value={formatAffiliateMoney(calcTotalConverted, currency, { compact: true })}
                />
              </p>
              <p className="text-xs sm:text-sm text-sky-50/90 mt-3 leading-relaxed">
                Based on {calcProjects} completed project{calcProjects === 1 ? '' : 's'} at{' '}
                {formatAffiliateMoney(calcPerProjectConverted, currency, { compact: true })} each.
              </p>
              <Link to="/affiliate/register" className="studio-btn-lime w-full mt-6">
                <span>Start Referring Clients</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
            <span>
              <strong>Important Disclaimer:</strong> All amounts shown above are illustrative examples only and are <strong>not guaranteed earnings</strong>. Actual commissions are set individually per completed project based on client agreement, scope, and verified completion. Exchange rates (1 USD = {settings.exchangeRates.BDT} BDT / {settings.exchangeRates.EUR} EUR / {settings.exchangeRates.GBP} GBP) are reference display rates.
            </span>
          </div>
        </div>
      </section>

      {/* 7-PHASE HOW IT WORKS — symmetrical 4×2 grid with conversion 8th tile */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-1.5">
              End-to-End Flow
            </p>
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.94]">
              How It Works in{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
                7 clear phases
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {SEVEN_PHASES.map((phase, idx) => (
              <div
                key={phase.step}
                className={cn(
                  'bento-tile p-6 flex flex-col justify-between',
                  PHASE_TILE_STYLES[idx % PHASE_TILE_STYLES.length]
                )}
              >
                <div>
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[#075985] text-[#CEFB3D] font-sugo text-xl font-black leading-none">
                    {phase.step}
                  </span>
                  <h3 className="font-krisha text-2xl text-heading mt-4 tracking-wide leading-tight">
                    {phase.title}
                  </h3>
                  <p className="text-sm text-body mt-2 leading-relaxed">{phase.desc}</p>
                </div>
              </div>
            ))}

            {/* 8th Conversion Tile — eliminates orphan slot & balances 4x2 grid */}
            <div className="bento-tile bg-[#CEFB3D] border-lime-400 p-6 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[#075985] text-[#CEFB3D] font-sugo text-xl font-black leading-none">
                  GO
                </span>
                <h3 className="font-krisha text-2xl sm:text-3xl text-heading mt-4 tracking-wide leading-tight">
                  Ready to Start Earning?
                </h3>
                <p className="text-sm text-heading/85 font-medium mt-2 leading-relaxed">
                  Create your free partner account in under 2 minutes and receive your instant credentials PDF.
                </p>
              </div>
              <Link
                to="/affiliate/register"
                className="mt-5 inline-flex items-center justify-between gap-2 bg-[#075985] hover:bg-[#0369A1] text-white pl-5 pr-2 py-2 rounded-full text-xs sm:text-sm font-extrabold transition-colors min-h-[44px]"
              >
                <span>Start Free Now</span>
                <span className="w-7 h-7 rounded-full bg-[#CEFB3D] text-[#075985] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>

          {/* 9-Stage Verification Tracker Preview */}
          <div className="mt-10 bento-tile bg-[#F4F9FD] p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">
                  Live Referral Verification &amp; Project Stages
                </h3>
                <p className="text-xs sm:text-sm text-body">
                  Every submitted lead moves through clear, auditable stages inside your dashboard.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#075985] bg-[#E0F2FE] border border-sky-200 px-3.5 py-2 rounded-full self-start">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Real-Time Tracking
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2.5">
              {STAGES_PREVIEW.map((stage, idx) => (
                <div
                  key={stage}
                  className={cn(
                    'rounded-2xl border p-3 text-center transition-colors',
                    idx === STAGES_PREVIEW.length - 1
                      ? 'bg-[#CEFB3D] border-lime-400 text-heading'
                      : 'bg-white border-slate-200/90 text-slate-700'
                  )}
                >
                  <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-70">
                    Step {idx + 1}
                  </p>
                  <p className="text-[11px] font-bold leading-tight mt-1">{stage}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CLIENT TYPES & SERVICES */}
      <section className="py-14 sm:py-20 bg-[#F4F9FD] border-y border-slate-200/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          <div className="bento-tile bg-white p-7 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#075985] flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">
                Client Types You Can Refer
              </h2>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CLIENT_TYPES_LIST.map((ct) => (
                <li
                  key={ct}
                  className="px-4 py-2.5 rounded-2xl bg-[#F4F9FD] border border-slate-200/80 text-xs sm:text-sm font-semibold text-body"
                >
                  {ct}
                </li>
              ))}
            </ul>
          </div>

          <div className="bento-tile bg-white p-7 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-2xl bg-[#CEFB3D] text-heading flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide">
                Services Floraxen Labs Delivers
              </h2>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {AFFILIATE_SERVICES_LIST.map((svc) => (
                <li
                  key={svc}
                  className="px-4 py-2.5 rounded-2xl bg-[#F4F9FD] border border-slate-200/80 text-xs sm:text-sm font-semibold text-body"
                >
                  {svc}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Monthly Payouts Summary */}
        <div className="max-w-7xl mx-auto mt-8 rounded-[32px] bg-[#075985] text-white p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-[0_18px_42px_rgba(30,73,99,0.16)]">
          <div className="lg:col-span-8 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-[#CEFB3D] text-xs font-extrabold uppercase tracking-[0.14em]">
              <Wallet className="w-4 h-4" aria-hidden="true" />
              <span>Monthly Payout System</span>
            </div>
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-white leading-[0.94]">
              Reliable End-of-Month{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                payouts
              </span>
            </h2>
            <p className="text-sm sm:text-base text-sky-100 leading-relaxed max-w-2xl">
              {settings.payoutSchedule}
            </p>
            <p className="text-xs text-sky-200 pt-1">{settings.minimumPayoutNote}</p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <div className="rounded-2xl bg-white/12 border border-white/20 px-5 py-4">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#CEFB3D]">
                Bangladesh Partners
              </p>
              <p className="font-bold text-white text-sm sm:text-base mt-0.5">Direct bKash Transfer</p>
            </div>
            <div className="rounded-2xl bg-white/12 border border-white/20 px-5 py-4">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#CEFB3D]">
                International Partners
              </p>
              <p className="font-bold text-white text-sm sm:text-base mt-0.5">Wise · Payoneer · Bank Transfer</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ + TERMS & CONDITIONS + FINAL CTA */}
      <section className="py-14 sm:py-20 bg-[#FFFFFF] px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10 sm:mb-12">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.95]">
              Frequently Asked{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
                questions
              </span>
            </h2>
          </div>

          <div className="space-y-3.5">
            {AFFILIATE_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className={cn(
                    'rounded-3xl border overflow-hidden transition-colors duration-200',
                    isOpen
                      ? 'bg-[#E0F2FE] border-sky-400'
                      : 'bg-white border-slate-200/90 hover:border-sky-400'
                  )}
                >
                  <button
                    type="button"
                    className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] cursor-pointer min-h-[54px]"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    aria-controls={`affiliate-faq-answer-${idx}`}
                  >
                    <span className="text-base sm:text-lg font-extrabold text-heading leading-snug">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        'w-5 h-5 text-heading transition-transform duration-200 shrink-0 ml-4',
                        isOpen && 'rotate-180 text-[#0284C7]'
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`affiliate-faq-answer-${idx}`}
                        role="region"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="px-5 sm:px-6 pb-5 text-sm sm:text-base text-body leading-relaxed">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        <div className="max-w-5xl mx-auto mt-14 sm:mt-16 space-y-12">
          <div className="bento-tile bg-[#F4F9FD] p-7 sm:p-9">
            <h2 className="font-krisha text-2xl sm:text-3xl text-heading tracking-wide mb-4">
              Terms &amp; Conditions
            </h2>
            <div className="space-y-3 text-sm text-body leading-relaxed whitespace-pre-line">
              {settings.termsText}
            </div>
          </div>

          {/* BOTTOM CONVERSION CTA — matches FinalCTA.tsx identically */}
          <div className="rounded-[32px] bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] p-8 sm:p-14 text-center text-white shadow-[0_18px_42px_rgba(30,73,99,0.18)]">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-white leading-[0.94]">
              Ready to Become a{' '}
              <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                global partner?
              </span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-sky-50/95 max-w-xl mx-auto leading-relaxed">
              Create your free affiliate account in under 2 minutes and get your partner dashboard and credentials PDF immediately.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
              <Link to="/affiliate/register" className="studio-btn-lime">
                <span>Apply Now — It&apos;s Free</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
              <Link to="/employee/login" className="studio-btn-white">
                <span>Login to Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
