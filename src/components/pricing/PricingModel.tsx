import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  Check, ArrowRight, Wrench, FileText, RefreshCw, Workflow,
  MessageCircle, Bot, Cpu, Stethoscope, Sparkles,
} from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import CurrencySwitcher from '@/components/pricing/CurrencySwitcher';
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
  initial: { opacity: 0, y: 20 },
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

function SectionHeader({ eyebrow, title, id }: { eyebrow: string; title: string; id: string }) {
  return (
    <motion.div {...fadeUp} transition={{ duration: 0.5 }} id={id} className="scroll-mt-28 text-center mb-12">
      <p className="text-sm font-semibold tracking-widest text-primary uppercase mb-3">{eyebrow}</p>
      <h2 className="text-3xl md:text-4xl font-bold text-heading tracking-tight">{title}</h2>
    </motion.div>
  );
}

function ServiceCard({ service, index }: { service: SimpleService; index: number }) {
  const { currency } = useCurrency();
  const Icon = serviceIcons[service.id] ?? Sparkles;

  return (
    <motion.div
      {...fadeUp}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      className="bg-surface rounded-3xl p-6 sm:p-8 border border-border shadow-sm hover:shadow-[0_12px_40px_rgba(59,91,255,0.1)] hover:border-primary/40 hover:-translate-y-1 transition-all duration-300 flex flex-col"
    >
      <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-5">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-lg font-bold text-heading mb-1.5">{service.name}</h3>
      <p className="text-sm text-body leading-relaxed mb-5 flex-1">{service.tagline}</p>

      <div className="pt-5 border-t border-border">
        <motion.div
          key={`${service.id}-${currency}`}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="text-xl font-bold text-heading mb-1"
        >
          {service.price[currency]}
        </motion.div>
        {service.qualifier && (
          <p className="text-xs text-body/70 mb-4">{service.qualifier}</p>
        )}
        <Link
          to="/book"
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:gap-2.5 transition-all"
        >
          Get Started <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
}

export default function PricingModel() {
  const { currency } = useCurrency();

  return (
    <section className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Intro + Currency Switcher */}
        <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-body leading-relaxed">
            International-quality websites, AI automation, and business systems — priced clearly for your market. Choose your currency below.
          </p>
        </motion.div>
        <div className="flex justify-center mb-8">
          <CurrencySwitcher />
        </div>

        {/* Category nav */}
        <div className="flex flex-wrap justify-center gap-3 mb-20 text-sm font-semibold">
          {[
            { id: 'websites', label: 'Websites' },
            { id: 'automation', label: 'Automation' },
            { id: 'ai-software', label: 'AI & Software' },
            { id: 'doctor-portfolio', label: 'Doctor Portfolio' },
          ].map((cat) => (
            <a
              key={cat.id}
              href={`#${cat.id}`}
              className="px-4 py-2 rounded-full bg-surface-secondary text-body hover:text-primary hover:bg-primary/10 transition-colors"
            >
              {cat.label}
            </a>
          ))}
        </div>

        {/* ---------------- WEBSITES ---------------- */}
        <div className="mb-28">
          <SectionHeader id="websites" eyebrow="Websites" title="Modern Websites, Priced Fairly" />

          {/* Business Website — featured 3-tier */}
          <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="max-w-5xl mx-auto mb-12">
            <div className="text-center mb-8">
              <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wide mb-3">
                Recommended for new businesses
              </span>
              <h3 className="text-2xl font-bold text-heading">Business Website</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {businessWebsiteTiers.map((tier) => (
                <div
                  key={tier.id}
                  className={`relative bg-surface rounded-3xl p-6 sm:p-8 border flex flex-col ${
                    tier.recommended
                      ? 'border-primary shadow-[0_8px_30px_rgba(59,91,255,0.12)] md:scale-105 z-10'
                      : 'border-border shadow-sm'
                  }`}
                >
                  {tier.recommended && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-primary text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                      Recommended
                    </div>
                  )}
                  <h4 className="text-lg font-bold text-heading mb-1">{tier.name}</h4>
                  <p className="text-sm text-primary font-medium mb-6">{tier.pages}</p>
                  <motion.div
                    key={`${tier.id}-${currency}`}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="text-2xl font-bold text-heading mb-6 pb-6 border-b border-border"
                  >
                    {tier.price[currency]}
                  </motion.div>
                  <Link
                    to="/book"
                    className={`mt-auto block w-full py-3.5 px-6 rounded-full text-center font-semibold transition-all ${
                      tier.recommended
                        ? 'bg-primary hover:bg-primary-hover text-white shadow-[0_4px_14px_0_rgba(59,91,255,0.39)]'
                        : 'bg-surface-secondary hover:bg-gray-200 text-heading'
                    }`}
                  >
                    Choose {tier.name}
                  </Link>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Other website services */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {websiteServices.map((service, i) => (
              <ServiceCard key={service.id} service={service} index={i} />
            ))}
          </div>
        </div>

        {/* ---------------- AUTOMATION ---------------- */}
        <div className="mb-28">
          <SectionHeader id="automation" eyebrow="Automation" title="One Automation System. Multiple Channels." />
          <motion.p {...fadeUp} transition={{ duration: 0.5 }} className="text-center text-body max-w-2xl mx-auto -mt-6 mb-14">
            Floraxen Labs automates business communication and workflows across WhatsApp, Instagram, Facebook, LinkedIn, X/Twitter, email, and other supported channels — not WhatsApp alone. Channel availability depends on platform APIs, account permissions, and your business requirements.
          </motion.p>

          {/* Omnichannel setup fee banner */}
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto bg-surface-secondary border border-border rounded-3xl p-6 sm:p-8 mb-12 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="text-center sm:text-left">
              <p className="font-semibold text-heading">{omnichannelSetup.name}</p>
              <p className="text-sm text-body">{omnichannelSetup.qualifier}</p>
            </div>
            <motion.div
              key={`omni-setup-${currency}`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="text-xl font-bold text-primary whitespace-nowrap"
            >
              {omnichannelSetup.price[currency]}
            </motion.div>
          </motion.div>

          {/* Omnichannel monthly tiers */}
          <div className="text-center mb-8">
            <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wide mb-3">
              Recommended for recurring, multi-channel automation
            </span>
            <h3 className="text-2xl font-bold text-heading">Omnichannel Social &amp; Communication Automation</h3>
            <p className="text-sm text-body mt-2">Monthly maintenance plans — pick the coverage level your business needs.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-6">
            {omnichannelTiers.map((tier, idx) => (
              <motion.div
                key={tier.id}
                {...fadeUp}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className={`relative bg-surface rounded-3xl p-6 sm:p-8 border flex flex-col ${
                  tier.recommended
                    ? 'border-primary shadow-[0_8px_30px_rgba(59,91,255,0.12)] md:scale-105 z-10'
                    : 'border-border shadow-sm'
                }`}
              >
                {tier.recommended && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-primary text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                    Recommended
                  </div>
                )}
                <h4 className="text-lg font-bold text-heading mb-2">{tier.name}</h4>
                <motion.div
                  key={`${tier.id}-${currency}`}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="text-2xl font-bold text-heading mb-4"
                >
                  {tier.price[currency]}
                </motion.div>
                <p className="text-sm text-body leading-relaxed mb-4">{tier.positioning}</p>
                <p className="text-xs text-body/70 leading-relaxed mb-6 flex-1">
                  <span className="font-semibold text-heading/80">Example channels: </span>
                  {tier.channelExamples}
                </p>
                <Link
                  to="/book"
                  className={`block w-full py-3.5 px-6 rounded-full text-center font-semibold transition-all ${
                    tier.recommended
                      ? 'bg-primary hover:bg-primary-hover text-white shadow-[0_4px_14px_0_rgba(59,91,255,0.39)]'
                      : 'bg-surface-secondary hover:bg-gray-200 text-heading'
                  }`}
                >
                  Choose Plan
                </Link>
              </motion.div>
            ))}
          </div>

          <FeatureComparison />

          {/* Sales Automation + Full Business Automation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-16">
            <ServiceCard service={salesAutomation} index={0} />

            {/* Full Business Automation — premium featured card */}
            <motion.div
              {...fadeUp}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="relative bg-heading text-white rounded-3xl p-6 sm:p-8 overflow-hidden flex flex-col"
            >
              <div className="absolute -top-10 -right-10 w-48 h-48 bg-primary/40 rounded-full blur-[80px]" />
              <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-violet/30 rounded-full blur-[80px]" />
              <div className="relative z-10 flex flex-col h-full">
                <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-white/10 text-xs font-bold uppercase tracking-wide mb-5">
                  <Sparkles className="w-3.5 h-3.5" /> Highest-Value Transformation
                </span>
                <h3 className="text-xl font-bold mb-1.5">{fullBusinessAutomation.name}</h3>
                <p className="text-sm text-white/70 leading-relaxed mb-6 flex-1">
                  Build a business that can operate with AI-powered employees. A high-value, custom implementation — scoped to your operations.
                </p>
                <motion.div
                  key={`fba-${currency}`}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="text-2xl font-bold mb-6 pb-6 border-b border-white/15"
                >
                  {fullBusinessAutomation.price[currency]}
                </motion.div>
                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 bg-white text-heading px-6 py-3.5 rounded-full font-semibold hover:bg-white/90 transition-all"
                >
                  Talk to Floraxen <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        {/* ---------------- AI & SOFTWARE ---------------- */}
        <div className="mb-28">
          <SectionHeader id="ai-software" eyebrow="AI & Software" title="Systems Built Around Your Business" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {aiSoftwareServices.map((service, i) => (
              <ServiceCard key={service.id} service={service} index={i} />
            ))}
          </div>
        </div>

        {/* ---------------- DOCTOR PORTFOLIO ---------------- */}
        <motion.div {...fadeUp} transition={{ duration: 0.5 }} id="doctor-portfolio" className="scroll-mt-28 max-w-5xl mx-auto">
          <div className="relative bg-surface-secondary rounded-3xl border border-border p-6 sm:p-10 overflow-hidden">
            <div className="absolute top-0 right-0 w-72 h-72 bg-mint/10 rounded-full blur-[100px] -z-0" />
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">
              <div className="lg:col-span-2">
                <div className="w-12 h-12 rounded-2xl bg-mint/10 flex items-center justify-center text-mint mb-5">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-mint text-white text-xs font-bold uppercase tracking-wide mb-4">
                  {doctorPortfolio.offerLabel}
                </span>
                <h3 className="text-2xl font-bold text-heading mb-2">{doctorPortfolio.name}</h3>
                <p className="text-primary font-medium mb-6">{doctorPortfolio.tagline}</p>

                <div className="flex items-end gap-3 mb-1">
                  <span className="text-body/50 line-through text-lg">{doctorPortfolio.standard[currency]}</span>
                  <motion.span
                    key={`doc-offer-${currency}`}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="text-3xl font-bold text-heading"
                  >
                    {doctorPortfolio.offer[currency]}
                  </motion.span>
                  <span className="text-sm text-body mb-1">{doctorPortfolio.offerQualifier}</span>
                </div>
                <p className="text-sm text-body mb-8">
                  Plus <span className="font-semibold text-heading">{doctorPortfolio.monthly[currency]}</span> for ongoing platform maintenance.
                </p>

                <Link
                  to="/book"
                  className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-7 py-3.5 rounded-full font-semibold shadow-[0_4px_14px_0_rgba(59,91,255,0.39)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.23)] transition-all"
                >
                  Get Your Profile <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="lg:col-span-3">
                <p className="text-sm font-semibold text-heading mb-4">What's included</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  {doctorPortfolio.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-body">
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      {feat}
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
