import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { omnichannelTiers, omnichannelSetup } from '@/data/pricingData';

// Homepage preview cards are sourced directly from the shared master
// pricing data (src/data/pricingData.ts) — the same file that drives the
// /pricing page — so the two can never drift out of sync again. This
// preview always shows BDT (it has no currency switcher of its own);
// the full breakdown with BDT/USD/EUR lives on /pricing.
const CURRENCY: 'BDT' = 'BDT';

// Short, single-line taglines sized to fit the card's fixed description
// height. Kept separate from the longer positioning copy used on /pricing.
const previewDesc: Record<string, string> = {
  'starter-essential': 'For businesses starting with multi-channel automation.',
  'growth-pro': 'For growing businesses that need more automation power.',
  'scale-elite': 'For businesses scaling complex, multi-channel workflows.',
};

// Condensed, honestly-scoped feature bullets per tier (matches the
// compare-plan data on /pricing) — explicitly multi-channel, not
// WhatsApp-only, per the current Omnichannel positioning.
const previewFeatures: Record<string, string[]> = {
  'starter-essential': [
    'Core Automation',
    'Selected Channels (WhatsApp, Instagram, Facebook, Email)',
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
    'WhatsApp + Instagram + Facebook + LinkedIn + X',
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
    <section id="pricing" className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
            Simple Pricing.
          </h2>
          <p className="text-lg text-body mb-6">
            Setup Fee: <span className="font-bold text-heading">{omnichannelSetup.price[CURRENCY]}</span>{' '}
            <span className="text-sm text-body">({omnichannelSetup.qualifier})</span>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className={`relative glass rounded-3xl p-8 border flex flex-col ${
                plan.popular ? '!border-primary shadow-[0_8px_30px_rgba(59,91,255,0.12)]' : 'border-border shadow-sm hover:shadow-md transition-shadow'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide whitespace-nowrap">
                  Most Popular
                </div>
              )}
              
              <h3 className="text-xl font-bold text-heading mb-2">{plan.name}</h3>
              <p className="text-sm text-body mb-6 min-h-[2.5rem]">{plan.desc}</p>
              <div className="mb-8">
                <span className="text-4xl font-bold text-heading">{plan.price}</span>
                <span className="text-body font-medium">{plan.period}</span>
              </div>
              
              <ul className="space-y-4 mb-8 flex-1">
                {plan.features.map((feat, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                      <Check className="w-3 h-3" aria-hidden="true" />
                    </div>
                    <span className="text-sm font-medium text-heading">{feat}</span>
                  </li>
                ))}
              </ul>
              
              <Link
                to="/book"
                className={`block w-full py-3 px-6 rounded-full text-center font-semibold transition-all ${
                  plan.popular 
                    ? 'bg-primary hover:bg-primary-hover text-white shadow-[0_4px_14px_0_rgba(59,91,255,0.39)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.23)]' 
                    : 'bg-surface-secondary hover:bg-gray-200 text-heading'
                }`}
              >
                Get Started
              </Link>
            </motion.div>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <Link to="/pricing" className="inline-flex text-primary font-semibold hover:text-primary-hover transition-colors">
            View Full Pricing & Feature Comparison &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
