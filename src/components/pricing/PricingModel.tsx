import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  Check, ArrowRight, Wrench, FileText, RefreshCw, Workflow,
  MessageCircle, Bot, Cpu, Stethoscope, Sparkles,
} from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import CurrencySwitcher, { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';
import FeatureComparison from '@/components/pricing/FeatureComparison';
import {
  websiteServices,
  businessWebsiteTiers,
  omnichannelSetup,
  omnichannelTiers,
  salesAutomation,
  fullBusinessAutomation,
  aiSoftwareServices,
  doctorPortfolio,
  type SimpleService,
} from '@/data/pricingData';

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

function SectionHeader({ eyebrow, title, id }: { eyebrow: string; title: string; id: string }) {
  return (
    <motion.div {...fadeUp} transition={{ duration: 0.45 }} id={id} className="scroll-mt-28 text-center mb-7">
      <p className="text-xs font-extrabold tracking-[0.16em] text-[#0284C7] uppercase mb-2">{eyebrow}</p>
      <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.95] tracking-tight">{title}</h2>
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
          <AnimatedPrice
            currencyKey={`${service.id}-${currency}`}
            value={service.price[currency]}
          />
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

export default function PricingModel() {
  const { currency } = useCurrency();

  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Intro + Currency Switcher */}
        <motion.div {...fadeUp} transition={{ duration: 0.45 }} className="text-center max-w-2xl mx-auto mb-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2">
            Exclusive Early Client Program · First 50 Qualified Clients
          </p>
          <p className="text-body leading-relaxed">
            Special launch pricing with transparent deliverables and zero hidden charges. Select your preferred market currency below.
          </p>
        </motion.div>
        <div className="flex justify-center mb-6">
          <CurrencySwitcher />
        </div>

        {/* Category nav */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-12 text-xs sm:text-sm font-bold">
          {[
            { id: 'websites', label: 'Websites' },
            { id: 'automation', label: 'Automation' },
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

        {/* ---------------- WEBSITES ---------------- */}
        <div className="mb-14">
          <SectionHeader id="websites" eyebrow="Websites" title="Modern Websites, Priced Fairly" />

          <motion.div {...fadeUp} transition={{ duration: 0.45 }} className="max-w-5xl mx-auto mb-8">
            <div className="text-center mb-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-1">
                Special Launch Pricing · Best for Growing Teams
              </p>
              <h3 className="font-krisha text-2xl sm:text-3xl tracking-wide text-heading">Business Website</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {businessWebsiteTiers.map((tier) => (
                <div
                  key={tier.id}
                  className={`rounded-3xl p-6 border flex flex-col bento-tile ${
                    tier.recommended
                      ? 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white shadow-lg'
                      : 'bg-white border-sky-100 text-[#000000] shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="font-krisha text-xl tracking-wide">{tier.name}</h4>
                    {tier.recommended && (
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#CEFB3D]">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className={`text-sm font-medium mb-4 ${tier.recommended ? 'text-sky-100' : 'text-primary'}`}>
                    {tier.pages}
                  </p>
                  <div
                    className={`font-sugo text-3xl sm:text-4xl font-black tabular-nums mb-5 pb-5 border-b break-words ${
                      tier.recommended ? 'border-white/20' : 'border-sky-100'
                    }`}
                  >
                    <AnimatedPrice
                      currencyKey={`${tier.id}-${currency}`}
                      value={tier.price[currency]}
                    />
                  </div>
                  <Link
                    to="/book"
                    className={`mt-auto block w-full py-2.5 px-5 rounded-full text-center text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap min-h-[42px] leading-[22px] ${
                      tier.recommended
                        ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000]'
                        : 'bg-sky-100 hover:bg-[#0284C7] text-[#000000] hover:text-white'
                    }`}
                  >
                    Choose {tier.name}
                  </Link>
                </div>
              ))}
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {websiteServices.map((service, i) => (
              <ServiceCard key={service.id} service={service} index={i} />
            ))}
          </div>
        </div>

        {/* ---------------- AUTOMATION ---------------- */}
        <div className="mb-14">
          <SectionHeader id="automation" eyebrow="Automation" title="One Automation System. Multiple Channels." />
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
              <AnimatedPrice
                currencyKey={`omni-setup-${currency}`}
                value={omnichannelSetup.price[currency]}
              />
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 max-w-6xl mx-auto mb-5">
            {omnichannelTiers.map((tier, idx) => (
              <motion.div
                key={tier.id}
                {...fadeUp}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className={`rounded-3xl p-6 border flex flex-col bento-tile ${
                  tier.recommended
                    ? 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white shadow-lg'
                    : 'bg-white border-sky-100 text-[#000000] shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h4 className="font-krisha text-xl tracking-wide">{tier.name}</h4>
                  {tier.recommended && (
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#CEFB3D]">
                      Recommended
                    </span>
                  )}
                </div>
                <div className="font-sugo text-3xl sm:text-4xl font-black tabular-nums mb-3 break-words">
                  <AnimatedPrice
                    currencyKey={`${tier.id}-${currency}`}
                    value={tier.price[currency]}
                  />
                </div>
                <p className={`text-sm leading-relaxed mb-3 ${tier.recommended ? 'text-sky-50' : 'text-body'}`}>
                  {tier.positioning}
                </p>
                <p className={`text-xs leading-relaxed mb-5 flex-1 ${tier.recommended ? 'text-sky-100/90' : 'text-body'}`}>
                  <span className="font-semibold">Channels: </span>
                  {tier.channelExamples}
                </p>
                <Link
                  to="/book"
                  className={`block w-full py-2.5 px-5 rounded-full text-center text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap min-h-[42px] leading-[22px] ${
                    tier.recommended
                      ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000]'
                      : 'bg-sky-100 hover:bg-[#0284C7] text-[#000000] hover:text-white'
                  }`}
                >
                  Choose {tier.name}
                </Link>
              </motion.div>
            ))}
          </div>

          <FeatureComparison />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 mt-8">
            <ServiceCard service={salesAutomation} index={0} />

            {/* Full Business Automation — Ocean Cobalt Hero Card (No Black, No Violet) */}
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
                <AnimatedPrice
                  currencyKey={`fba-${currency}`}
                  value={fullBusinessAutomation.price[currency]}
                />
              </div>
              <Link
                to="/book"
                className="inline-flex items-center justify-center gap-2 bg-[#CEFB3D] text-[#000000] px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold hover:bg-[#BEF264] transition-all whitespace-nowrap min-h-[44px]"
              >
                Request a Custom Quote <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </motion.div>
          </div>
        </div>

        {/* ---------------- AI & SOFTWARE ---------------- */}
        <div className="mb-14">
          <SectionHeader id="ai-software" eyebrow="AI & Software" title="Systems Built Around Your Business" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 max-w-5xl mx-auto">
            {aiSoftwareServices.map((service, i) => (
              <ServiceCard key={service.id} service={service} index={i} />
            ))}
          </div>
        </div>

        {/* ---------------- DOCTOR PORTFOLIO ---------------- */}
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
                <p className="font-krisha text-lg tracking-wide text-heading mb-3">What's Included</p>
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
