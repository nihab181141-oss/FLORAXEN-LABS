import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Check,
  Cpu,
  FileText,
  MessageCircle,
  RefreshCw,
  Sparkles,
  Stethoscope,
  Workflow,
  Wrench,
} from 'lucide-react';
import { useCurrency, type Currency } from '@/context/CurrencyContext';
import { usePricing } from '@/context/PricingContext';
import CurrencySwitcher, { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';
import FeatureComparison from '@/components/pricing/FeatureComparison';
import { type SimpleService } from '@/data/pricingData';
import { cn } from '@/lib/utils';

const CURRENCIES: Currency[] = ['BDT', 'USD', 'EUR'];

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
};

const serviceIcons: Record<string, typeof Wrench> = {
  'website-fix': Wrench,
  'landing-page': FileText,
  'website-redesign': RefreshCw,
  'automation-existing-website': Workflow,
  'custom-crm': Cpu,
  'custom-ai-assistant': Bot,
  'ai-chatbot': MessageCircle,
};

const cardTints = [
  'bg-white border-sky-100 text-[#000000]',
  'bg-sky-50/90 border-sky-200 text-[#000000]',
  'bg-[#ECFCCB] border-lime-300/70 text-[#000000]',
  'bg-white border-slate-200 text-[#000000]',
];

function SectionHeader({
  eyebrow,
  title,
  id,
  serviceLink,
}: {
  eyebrow: string;
  title: string;
  id: string;
  serviceLink?: { label: string; to: string };
}) {
  return (
    <motion.div {...fadeUp} transition={{ duration: 0.45 }} id={id} className="scroll-mt-28 text-center mb-7">
      <p className="text-xs font-extrabold tracking-[0.16em] text-[#0284C7] uppercase mb-2">{eyebrow}</p>
      <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.95] tracking-tight">
        {title}
      </h2>
      {serviceLink && (
        <div className="mt-2.5">
          <Link
            to={serviceLink.to}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0284C7] hover:text-[#075985] transition-colors"
          >
            <span>{serviceLink.label}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    </motion.div>
  );
}

function ServiceCard({ service, index }: { service: SimpleService; index: number }) {
  const { currency } = useCurrency();
  const Icon = serviceIcons[service.id] ?? Sparkles;
  const tint = cardTints[index % cardTints.length];

  return (
    <motion.div
      {...fadeUp}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className={`rounded-3xl p-5 sm:p-6 border shadow-sm bento-tile flex flex-col ${tint}`}
    >
      <div className="w-11 h-11 rounded-2xl bg-sky-100 flex items-center justify-center text-[#0284C7] mb-4">
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="font-krisha text-xl tracking-wide text-heading mb-1.5">{service.name}</h3>
      <p className="text-sm text-body leading-relaxed mb-4 flex-1">{service.tagline}</p>

      <div className="pt-4 border-t border-sky-200/70">
        <div className="font-sugo text-2xl sm:text-3xl font-black text-heading tabular-nums mb-1 break-words">
          <AnimatedPrice currencyKey={`${service.id}-${currency}`} value={service.price[currency]} />
        </div>
        {service.qualifier && <p className="text-xs text-body mb-3">{service.qualifier}</p>}
        <Link
          to="/book"
          className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sky-100 hover:bg-[#0284C7] text-[#000000] hover:text-white text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap min-h-[38px]"
        >
          Start Your Project <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </motion.div>
  );
}

function splitPricePeriod(rawPrice: string) {
  const idx = rawPrice.indexOf('/');
  if (idx < 0) return { price: rawPrice, period: '' };
  return { price: rawPrice.slice(0, idx).trim(), period: rawPrice.slice(idx + 1).trim() };
}

export default function PricingModel() {
  const { currency, setCurrency } = useCurrency();
  const {
    businessWebsiteTiers,
    websiteServices,
    omnichannelSetup,
    omnichannelTiers,
    salesAutomation,
    fullBusinessAutomation,
    logoDesignTiers,
    socialMediaTiers,
    aiSoftwareServices,
    doctorPortfolio,
  } = usePricing();

  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Intro + Currency Switcher */}
        <motion.div {...fadeUp} transition={{ duration: 0.45 }} className="text-center max-w-2xl mx-auto mb-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2">
            Exclusive Early Client Program · First 50 Qualified Clients
          </p>
          <p className="text-body leading-relaxed">
            Transparent pricing across Websites, AI Automation, Logo &amp; Brand Identity, and Social Media Marketing. Select your market currency below.
          </p>
        </motion.div>
        <div className="flex justify-center mb-6">
          <CurrencySwitcher />
        </div>

        {/* Category nav */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-12 text-xs sm:text-sm font-bold">
          {[
            { id: 'websites', label: 'Websites' },
            { id: 'automation', label: 'AI Automation' },
            { id: 'logo-branding', label: 'Logo & Branding' },
            { id: 'social-media', label: 'Social Media' },
            { id: 'ai-software', label: 'AI & Software' },
            { id: 'doctor-portfolio', label: 'Doctor Portfolio' },
          ].map((cat) => (
            <a
              key={cat.id}
              href={`#${cat.id}`}
              className="px-4 py-2 rounded-full bg-sky-50 border border-sky-200/80 text-heading hover:text-white hover:bg-[#0284C7] transition-colors whitespace-nowrap min-h-[38px] inline-flex items-center"
            >
              {cat.label}
            </a>
          ))}
        </div>

        {/* ---------------- 1. WEBSITES ---------------- */}
        <div className="mb-16">
          <SectionHeader
            id="websites"
            eyebrow="Websites"
            title="Modern Websites, Priced Fairly"
            serviceLink={{ label: 'Explore Web Development & 9 Build Categories', to: '/web-development' }}
          />

          <motion.div {...fadeUp} transition={{ duration: 0.45 }} className="max-w-6xl mx-auto mb-8">
            <div className="text-center mb-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-1">
                Special Launch Pricing · Best for Growing Teams
              </p>
              <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide text-heading">Business Website</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 items-stretch">
              {businessWebsiteTiers.map((tier, idx) => {
                const popular = Boolean(tier.recommended);
                const isLime = idx === 2;
                return (
                  <div
                    key={tier.id}
                    className={cn(
                      'rounded-3xl p-6 sm:p-7 flex flex-col bento-tile',
                      popular
                        ? 'bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] border-[#0284C7]/40 text-white shadow-[0_14px_34px_rgba(30,73,99,0.18)]'
                        : isLime
                          ? 'bg-[#CEFB3D] border-lime-400 text-heading'
                          : 'bg-white border-slate-200/90 text-heading shadow-sm'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h4 className="font-krisha text-2xl tracking-wide">{tier.name}</h4>
                      {popular && (
                        <span className="text-xs font-extrabold text-[#CEFB3D]">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className={cn('text-sm font-semibold mb-4', popular ? 'text-sky-100' : 'text-[#0284C7]')}>
                      {tier.pages}
                    </p>
                    <div className="mb-5 pb-5 border-b border-current/15">
                      <div className="font-sugo text-4xl sm:text-5xl font-black tabular-nums leading-[0.88]">
                        <AnimatedPrice
                          currencyKey={`${tier.id}-${currency}`}
                          value={
                            <span className={popular ? 'text-[#CEFB3D]' : 'text-heading'}>
                              {tier.price[currency]}
                            </span>
                          }
                        />
                      </div>
                      <div
                        className="mt-3 flex flex-wrap items-center gap-1.5"
                        aria-label={`${tier.name} prices in BDT, USD, and EUR`}
                      >
                        {CURRENCIES.map((code) => {
                          const isActive = currency === code;
                          return (
                            <button
                              key={code}
                              type="button"
                              onClick={() => setCurrency(code)}
                              className={cn(
                                'px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums transition-all cursor-pointer',
                                popular
                                  ? isActive
                                    ? 'bg-[#CEFB3D] text-[#000000]'
                                    : 'bg-white/15 text-sky-100 hover:bg-white/25'
                                  : isLime
                                    ? isActive
                                      ? 'bg-[#075985] text-[#CEFB3D]'
                                      : 'bg-[#075985]/10 text-[#000000]/80 hover:bg-[#075985]/20'
                                    : isActive
                                      ? 'bg-[#0284C7] text-white'
                                      : 'bg-sky-50 text-slate-700 hover:bg-sky-100'
                              )}
                            >
                              {code} {tier.price[code]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <Link
                      to="/web-development#inquiry-form"
                      className={cn(
                        'mt-auto block w-full py-3 px-5 rounded-full text-center text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap min-h-[44px] leading-[20px]',
                        popular
                          ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000]'
                          : isLime
                            ? 'bg-[#075985] hover:bg-[#0284C7] text-[#CEFB3D]'
                            : 'bg-[#0284C7] hover:bg-[#075985] text-white'
                      )}
                    >
                      Choose {tier.name}
                    </Link>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 max-w-6xl mx-auto">
            {websiteServices.map((service, i) => (
              <ServiceCard key={service.id} service={service} index={i} />
            ))}
          </div>
        </div>

        {/* ---------------- 2. AUTOMATION ---------------- */}
        <div className="mb-16">
          <SectionHeader
            id="automation"
            eyebrow="Automation"
            title="One Automation System. Multiple Channels."
            serviceLink={{ label: 'Explore Full AI Automation Workflows & Demo', to: '/ai-automation' }}
          />
          <motion.p {...fadeUp} transition={{ duration: 0.45 }} className="text-center text-body max-w-2xl mx-auto -mt-3 mb-7 text-sm sm:text-base">
            Floraxen Labs automates business communication and workflows across WhatsApp, Instagram, Facebook, LinkedIn, X/Twitter, email, and other supported channels.
          </motion.p>

          <motion.div
            {...fadeUp}
            transition={{ duration: 0.45 }}
            className="max-w-4xl mx-auto bg-[#ECFCCB] border border-lime-300/80 rounded-3xl p-5 sm:p-6 mb-8 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="text-center sm:text-left">
              <p className="font-krisha text-xl tracking-wide text-[#000000]">{omnichannelSetup.name}</p>
              <p className="text-sm text-[#000000]/80">{omnichannelSetup.qualifier}</p>
            </div>
            <div className="font-sugo text-2xl sm:text-3xl font-black text-[#075985] tabular-nums">
              <AnimatedPrice currencyKey={`omni-setup-${currency}`} value={omnichannelSetup.price[currency]} />
            </div>
          </motion.div>

          <div className="text-center mb-5">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-1">
              Priority Project Access · Multi-Channel Coverage
            </p>
            <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide text-heading">
              Omnichannel Social &amp; Communication Automation
            </h3>
            <p className="text-sm text-body mt-1">Monthly optimization and monitoring plans — pick the coverage level aligned with your daily lead volume.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 max-w-6xl mx-auto mb-5 items-stretch">
            {omnichannelTiers.map((tier, idx) => {
              const popular = Boolean(tier.recommended);
              const isLime = idx === 2;
              const { price, period } = splitPricePeriod(tier.price[currency]);
              return (
                <motion.div
                  key={tier.id}
                  {...fadeUp}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className={cn(
                    'rounded-3xl p-6 sm:p-7 flex flex-col bento-tile',
                    popular
                      ? 'bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] border-[#0284C7]/40 text-white shadow-[0_14px_34px_rgba(30,73,99,0.18)]'
                      : isLime
                        ? 'bg-[#CEFB3D] border-lime-400 text-heading'
                        : 'bg-white border-slate-200/90 text-heading shadow-sm'
                  )}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h4 className="font-krisha text-2xl tracking-wide">{tier.name}</h4>
                    {popular && (
                      <span className="text-xs font-extrabold text-[#CEFB3D]">
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="mb-4 pb-4 border-b border-current/15">
                    <div className="flex items-baseline flex-wrap gap-x-1">
                      <AnimatedPrice
                        currencyKey={`${tier.id}-${currency}`}
                        value={
                          <span className={cn('font-sugo text-4xl sm:text-5xl font-black tabular-nums leading-[0.88]', popular ? 'text-[#CEFB3D]' : 'text-heading')}>
                            {price}
                          </span>
                        }
                      />
                      {period && (
                        <span className={cn('text-sm font-bold', popular ? 'text-sky-100/90' : 'text-body')}>
                          /{period}
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {CURRENCIES.map((code) => {
                        const { price: shortAmount } = splitPricePeriod(tier.price[code]);
                        const isActive = currency === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setCurrency(code)}
                            className={cn(
                              'px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums transition-all cursor-pointer',
                              popular
                                ? isActive
                                  ? 'bg-[#CEFB3D] text-[#000000]'
                                  : 'bg-white/15 text-sky-100 hover:bg-white/25'
                                : isLime
                                  ? isActive
                                    ? 'bg-[#075985] text-[#CEFB3D]'
                                    : 'bg-[#075985]/10 text-[#000000]/80 hover:bg-[#075985]/20'
                                  : isActive
                                    ? 'bg-[#0284C7] text-white'
                                    : 'bg-sky-50 text-slate-700 hover:bg-sky-100'
                            )}
                          >
                            {code} {shortAmount}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <p className={cn('text-sm leading-relaxed mb-3', popular ? 'text-sky-50' : 'text-body')}>
                    {tier.positioning}
                  </p>
                  <p className={cn('text-xs leading-relaxed mb-5 flex-1', popular ? 'text-sky-100/90' : 'text-body')}>
                    <span className="font-semibold">Channels: </span>
                    {tier.channelExamples}
                  </p>
                  <Link
                    to="/ai-automation#inquiry-form"
                    className={cn(
                      'mt-auto block w-full py-3 px-5 rounded-full text-center text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap min-h-[44px] leading-[20px]',
                      popular
                        ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000]'
                        : isLime
                          ? 'bg-[#075985] hover:bg-[#0284C7] text-[#CEFB3D]'
                          : 'bg-[#0284C7] hover:bg-[#075985] text-white'
                    )}
                  >
                    Choose {tier.name}
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <FeatureComparison />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 mt-8 max-w-6xl mx-auto">
            <ServiceCard service={salesAutomation} index={0} />

            {/* Full Business Automation */}
            <motion.div
              {...fadeUp}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="relative bg-gradient-to-br from-[#075985] to-[#075985] text-white rounded-3xl p-6 sm:p-8 overflow-hidden flex flex-col bento-tile border border-sky-400/25 shadow-md"
            >
              <div className="flex items-center gap-2 text-[#CEFB3D] text-xs font-extrabold uppercase tracking-[0.14em] mb-3">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Highest-Value Transformation
              </div>
              <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide mb-2">{fullBusinessAutomation.name}</h3>
              <p className="text-sm text-sky-100 leading-relaxed mb-5 flex-1">
                Build a business that operates with AI-powered digital employees. A high-value, custom implementation scoped cleanly to your operations.
              </p>
              <div className="font-sugo text-3xl sm:text-4xl font-black tabular-nums mb-5 pb-5 border-b border-white/15 break-words">
                <AnimatedPrice currencyKey={`fba-${currency}`} value={fullBusinessAutomation.price[currency]} />
              </div>
              <Link
                to="/ai-automation#inquiry-form"
                className="inline-flex items-center justify-center gap-2 bg-[#CEFB3D] text-[#000000] px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold hover:bg-[#BEF264] transition-all whitespace-nowrap min-h-[44px]"
              >
                Request a Custom Quote <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </motion.div>
          </div>
        </div>

        {/* ---------------- 3. LOGO DESIGN & BRAND IDENTITY ---------------- */}
        <div className="mb-16">
          <SectionHeader
            id="logo-branding"
            eyebrow="Branding"
            title="Logo Design & Brand Identity"
            serviceLink={{ label: 'View Full Brand Deliverables & Start Brand Brief', to: '/logo-branding' }}
          />
          <motion.p {...fadeUp} transition={{ duration: 0.45 }} className="text-center text-body max-w-2xl mx-auto -mt-3 mb-7 text-sm sm:text-base">
            One-time custom logo &amp; visual identity packages with light/dark &amp; monochrome lockups, editable SVG vectors, and brand guidelines.
          </motion.p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 max-w-6xl mx-auto items-stretch">
            {logoDesignTiers.map((tier, idx) => {
              const popular = Boolean(tier.recommended);
              const isLime = idx === 2;
              return (
                <motion.div
                  key={tier.id}
                  {...fadeUp}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className={cn(
                    'rounded-3xl p-6 sm:p-7 flex flex-col bento-tile',
                    popular
                      ? 'bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] border-[#0284C7]/40 text-white shadow-[0_14px_34px_rgba(30,73,99,0.18)]'
                      : isLime
                        ? 'bg-[#CEFB3D] border-lime-400 text-heading'
                        : 'bg-white border-slate-200/90 text-heading shadow-sm'
                  )}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-krisha text-2xl tracking-wide">{tier.name}</h3>
                    {popular && <span className="text-xs font-extrabold text-[#CEFB3D]">Recommended</span>}
                  </div>
                  <p className={cn('text-sm leading-relaxed mb-4', popular ? 'text-sky-100/90' : 'text-body')}>
                    {tier.subtitle}
                  </p>

                  <div className="mb-5 pb-5 border-b border-current/15">
                    <div className="flex items-baseline flex-wrap gap-x-2">
                      <AnimatedPrice
                        currencyKey={`pricing-logo-${tier.id}-${currency}`}
                        value={
                          <span className={cn('font-sugo text-4xl sm:text-5xl font-black tabular-nums leading-[0.88]', popular ? 'text-[#CEFB3D]' : 'text-heading')}>
                            {tier.price[currency]}
                          </span>
                        }
                      />
                      <span className={cn('text-xs font-extrabold uppercase', popular ? 'text-sky-100/90' : 'text-body')}>
                        {tier.billingCycle}
                      </span>
                    </div>
                    <p className={cn('mt-2 text-xs font-bold', popular ? 'text-sky-100' : 'text-heading/80')}>
                      {tier.deliveryTime} · {tier.revisions}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {CURRENCIES.map((code) => {
                        const isActive = currency === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setCurrency(code)}
                            className={cn(
                              'px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums transition-all cursor-pointer',
                              popular
                                ? isActive
                                  ? 'bg-[#CEFB3D] text-[#000000]'
                                  : 'bg-white/15 text-sky-100 hover:bg-white/25'
                                : isLime
                                  ? isActive
                                    ? 'bg-[#075985] text-[#CEFB3D]'
                                    : 'bg-[#075985]/10 text-[#000000]/80 hover:bg-[#075985]/20'
                                  : isActive
                                    ? 'bg-[#0284C7] text-white'
                                    : 'bg-sky-50 text-slate-700 hover:bg-sky-100'
                            )}
                          >
                            {code} {tier.price[code]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <ul className="space-y-2 mb-5 flex-1">
                    {tier.deliverables.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs sm:text-sm font-semibold">
                        <Check className={cn('w-4 h-4 shrink-0 mt-0.5', popular ? 'text-[#CEFB3D]' : 'text-heading')} aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {tier.fileFormats && (
                    <p className={cn('text-xs font-bold mb-5 pt-3 border-t border-current/15', popular ? 'text-sky-100/90' : 'text-heading/80')}>
                      Formats: {tier.fileFormats.join(' · ')}
                    </p>
                  )}

                  <Link
                    to="/logo-branding#inquiry-form"
                    className={cn(
                      'mt-auto block w-full py-3 px-5 rounded-full text-center text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap min-h-[44px] leading-[20px]',
                      popular
                        ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000]'
                        : isLime
                          ? 'bg-[#075985] hover:bg-[#0284C7] text-[#CEFB3D]'
                          : 'bg-[#0284C7] hover:bg-[#075985] text-white'
                    )}
                  >
                    Choose {tier.name}
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ---------------- 4. SOCIAL MEDIA MANAGEMENT & MARKETING ---------------- */}
        <div className="mb-16">
          <SectionHeader
            id="social-media"
            eyebrow="Social Media"
            title="Social Media Management & Marketing"
            serviceLink={{ label: 'Explore Full Social Strategy & Onboarding Form', to: '/social-media' }}
          />
          <motion.p {...fadeUp} transition={{ duration: 0.45 }} className="text-center text-body max-w-2xl mx-auto -mt-3 mb-7 text-sm sm:text-base">
            Monthly retainers for content planning, graphic design, Reels editing, community management, and Meta &amp; Google Ads optimization.
          </motion.p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 max-w-6xl mx-auto items-stretch">
            {socialMediaTiers.map((tier, idx) => {
              const popular = Boolean(tier.recommended);
              const isLime = idx === 2;
              const { price, period } = splitPricePeriod(tier.price[currency]);
              return (
                <motion.div
                  key={tier.id}
                  {...fadeUp}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className={cn(
                    'rounded-3xl p-6 sm:p-7 flex flex-col bento-tile',
                    popular
                      ? 'bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] border-[#0284C7]/40 text-white shadow-[0_14px_34px_rgba(30,73,99,0.18)]'
                      : isLime
                        ? 'bg-[#CEFB3D] border-lime-400 text-heading'
                        : 'bg-white border-slate-200/90 text-heading shadow-sm'
                  )}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-krisha text-2xl tracking-wide">{tier.name}</h3>
                    {popular && <span className="text-xs font-extrabold text-[#CEFB3D]">Recommended</span>}
                  </div>
                  <p className={cn('text-sm leading-relaxed mb-4', popular ? 'text-sky-100/90' : 'text-body')}>
                    {tier.subtitle}
                  </p>

                  <div className="mb-5 pb-5 border-b border-current/15">
                    <div className="flex items-baseline flex-wrap gap-x-1">
                      <AnimatedPrice
                        currencyKey={`pricing-social-${tier.id}-${currency}`}
                        value={
                          <span className={cn('font-sugo text-4xl sm:text-5xl font-black tabular-nums leading-[0.88]', popular ? 'text-[#CEFB3D]' : 'text-heading')}>
                            {price}
                          </span>
                        }
                      />
                      {period && (
                        <span className={cn('text-sm font-bold', popular ? 'text-sky-100/90' : 'text-body')}>
                          /{period}
                        </span>
                      )}
                    </div>
                    <p className={cn('mt-2 text-xs font-bold', popular ? 'text-sky-100' : 'text-heading/80')}>
                      {tier.revisions}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {CURRENCIES.map((code) => {
                        const { price: shortAmount } = splitPricePeriod(tier.price[code]);
                        const isActive = currency === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setCurrency(code)}
                            className={cn(
                              'px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums transition-all cursor-pointer',
                              popular
                                ? isActive
                                  ? 'bg-[#CEFB3D] text-[#000000]'
                                  : 'bg-white/15 text-sky-100 hover:bg-white/25'
                                : isLime
                                  ? isActive
                                    ? 'bg-[#075985] text-[#CEFB3D]'
                                    : 'bg-[#075985]/10 text-[#000000]/80 hover:bg-[#075985]/20'
                                  : isActive
                                    ? 'bg-[#0284C7] text-white'
                                    : 'bg-sky-50 text-slate-700 hover:bg-sky-100'
                            )}
                          >
                            {code} {shortAmount}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <ul className="space-y-2 mb-5 flex-1">
                    {tier.deliverables.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs sm:text-sm font-semibold">
                        <Check className={cn('w-4 h-4 shrink-0 mt-0.5', popular ? 'text-[#CEFB3D]' : 'text-heading')} aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    to="/social-media#inquiry-form"
                    className={cn(
                      'mt-auto block w-full py-3 px-5 rounded-full text-center text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap min-h-[44px] leading-[20px]',
                      popular
                        ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000]'
                        : isLime
                          ? 'bg-[#075985] hover:bg-[#0284C7] text-[#CEFB3D]'
                          : 'bg-[#0284C7] hover:bg-[#075985] text-white'
                    )}
                  >
                    Choose {tier.name}
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <div className="max-w-6xl mx-auto mt-6 rounded-3xl bg-[#F4F9FD] border border-sky-200/80 p-5 flex items-start sm:items-center gap-3.5 text-xs sm:text-sm text-body">
            <AlertCircle className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
            <span>
              <strong className="text-heading">Ad Spend Note:</strong> Advertising spend paid directly to Meta, Google, or TikTok is strictly excluded from monthly social media management retainers.
            </span>
          </div>
        </div>

        {/* ---------------- 5. AI & SOFTWARE ---------------- */}
        <div className="mb-16">
          <SectionHeader id="ai-software" eyebrow="AI & Software" title="Systems Built Around Your Business" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 max-w-5xl mx-auto">
            {aiSoftwareServices.map((service, i) => (
              <ServiceCard key={service.id} service={service} index={i} />
            ))}
          </div>
        </div>

        {/* ---------------- 6. DOCTOR PORTFOLIO ---------------- */}
        <motion.div {...fadeUp} transition={{ duration: 0.45 }} id="doctor-portfolio" className="scroll-mt-28 max-w-5xl mx-auto">
          <div className="bg-sky-50/90 rounded-3xl border border-sky-200 p-6 sm:p-8 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center">
                    <Stethoscope className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-emerald-700">
                    {doctorPortfolio.offerLabel[currency]}
                  </span>
                </div>
                <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide text-heading mb-1.5">{doctorPortfolio.name}</h3>
                <p className="text-primary font-medium text-sm mb-4">{doctorPortfolio.tagline}</p>

                <div className="flex items-end gap-2.5 mb-1">
                  <AnimatedPrice
                    currencyKey={`doc-std-${currency}`}
                    value={
                      <span className="text-body line-through text-base tabular-nums">
                        {doctorPortfolio.standard[currency]}
                      </span>
                    }
                  />
                  <AnimatedPrice
                    currencyKey={`doc-offer-${currency}`}
                    value={
                      <span className="font-sugo text-4xl font-black text-heading tabular-nums">
                        {doctorPortfolio.offer[currency]}
                      </span>
                    }
                  />
                  <span className="text-xs text-body mb-1">{doctorPortfolio.offerQualifier}</span>
                </div>
                <p className="text-xs text-body mb-5">
                  Standard rate {doctorPortfolio.standard[currency]} — claim early client launch rate plus{' '}
                  <AnimatedPrice
                    currencyKey={`doc-monthly-${currency}`}
                    value={<span className="font-semibold text-heading">{doctorPortfolio.monthly[currency]}</span>}
                  />{' '}
                  ongoing care.
                </p>

                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 bg-[#0284C7] hover:bg-[#075985] text-white px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold shadow-sm transition-all whitespace-nowrap min-h-[44px]"
                >
                  Claim Early Client Offer <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="lg:col-span-3 bg-white rounded-3xl p-5 border border-sky-100">
                <p className="font-krisha text-lg tracking-wide text-heading mb-3">What&apos;s Included</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
                  {doctorPortfolio.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs sm:text-sm text-body">
                      <Check className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
