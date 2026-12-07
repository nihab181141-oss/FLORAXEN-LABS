import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { omnichannelTiers, omnichannelSetup } from '@/data/pricingData';

const CURRENCY: 'BDT' = 'BDT';

const previewDesc: Record<string, string> = {
  'starter-essential': 'For businesses starting with multi-channel automation.',
  'growth-pro': 'For growing businesses that need full automation power.',
  'scale-elite': 'For teams scaling high-volume, multi-channel workflows.',
};

const previewFeatures: Record<string, string[]> = {
  'starter-essential': [
    'Core Automation',
    'Selected Channels (WhatsApp, IG, FB, Email)',
    'Basic Workflow Capacity',
    'Email Support',
  ],
  'growth-pro': [
    'Multi-Channel Automation',
    'WhatsApp + Instagram + Facebook + Email',
    'Advanced Workflows',
    'Priority Support',
  ],
  'scale-elite': [
    'Broad Multi-Channel Coverage',
    'WhatsApp + IG + FB + LinkedIn + X',
    'Highest Workflow Capacity',
    'Priority Support',
  ],
};

const plans = omnichannelTiers.map((tier) => {
  const [price, period] = tier.price[CURRENCY].split('/');
  return {
    name: tier.name,
    price,
    period: `/${period}`,
    desc: previewDesc[tier.id],
    features: previewFeatures[tier.id],
    popular: Boolean(tier.recommended),
  };
});

export default function Pricing() {
  return (
    <section id="pricing" className="py-12 sm:py-16 bg-[#FFFFFF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-2 leading-[0.9]">
            Simple, Transparent{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">pricing</span>
          </h2>
          <p className="text-sm sm:text-base text-body font-medium">
            One-Time Setup: <span className="font-extrabold text-heading tabular-nums">{omnichannelSetup.price[CURRENCY]}</span>{' '}
            <span className="text-xs text-slate-600">({omnichannelSetup.qualifier})</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 max-w-5xl mx-auto items-stretch">
          {plans.map((plan, idx) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.22, delay: idx * 0.03 }}
              className={`bento-tile p-6 sm:p-7 flex flex-col ${
                plan.popular
                  ? 'bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] text-white border-[#0284C7]/40 shadow-[0_14px_34px_rgba(30,73,99,0.18)]'
                  : idx === 2
                    ? 'bg-[#CEFB3D] border-lime-400 text-heading'
                    : 'bg-white border-slate-200/90 text-heading'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className={`font-krisha text-3xl tracking-wide ${plan.popular ? 'text-white' : 'text-heading'}`}>
                  {plan.name}
                </h3>
                {plan.popular && (
                  <span className="text-xs font-extrabold text-[#CEFB3D]">
                    Recommended
                  </span>
                )}
              </div>
              <p className={`text-sm mb-5 ${plan.popular ? 'text-sky-100/90' : 'text-body font-medium'}`}>{plan.desc}</p>

              <div className="mb-5 pb-5 border-b border-current/15">
                <span className={`font-sugo tabular-nums text-6xl font-black leading-[0.86] ${plan.popular ? 'text-[#CEFB3D]' : 'text-heading'}`}>
                  {plan.price}
                </span>
                <span className={`text-sm font-bold ml-1 ${plan.popular ? 'text-sky-100/90' : 'text-body'}`}>
                  {plan.period}
                </span>
              </div>

              <ul className="space-y-2.5 mb-6 flex-1">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className={`w-4 h-4 mt-0.5 shrink-0 ${plan.popular ? 'text-[#CEFB3D]' : 'text-heading'}`}
                      aria-hidden="true"
                    />
                    <span className={`text-sm font-semibold ${plan.popular ? 'text-white' : 'text-heading'}`}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                to="/book"
                className={`inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-full text-sm font-extrabold transition-all whitespace-nowrap min-h-[44px] ${
                  plan.popular
                    ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-heading'
                    : idx === 2
                      ? 'bg-[#075985] hover:bg-[#0284C7] text-[#CEFB3D]'
                      : 'bg-[#0284C7] hover:bg-[#075985] text-white'
                }`}
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-7 text-center">
          <Link to="/pricing" className="inline-flex items-center gap-1.5 text-sm font-bold text-heading hover:text-[#0284C7] transition-colors">
            <span>View Full Pricing, USD/EUR Rates &amp; Comparison</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
