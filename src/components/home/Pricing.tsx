import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { DEFAULT_PRICING_CATALOG } from '@/data/pricingData';
import { useCurrency, type Currency } from '@/context/CurrencyContext';
import { usePricing } from '@/context/PricingContext';
import CurrencySwitcher, { AnimatedPrice } from '@/components/pricing/CurrencySwitcher';
import { cn } from '@/lib/utils';

const CURRENCIES: Currency[] = ['BDT', 'USD', 'EUR'];

const previewDesc: Record<string, string> = {
  'starter-essential': 'Best for teams launching dependable multi-channel AI replies without extra hires.',
  'growth-pro': 'Best for growing businesses turning WhatsApp, social DMs, and email into booked calls.',
  'scale-elite': 'Best for high-volume teams scaling complex, multi-channel workflows reliably.',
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

function splitPricePeriod(rawPrice: string) {
  const idx = rawPrice.indexOf('/');
  if (idx < 0) return { price: rawPrice, period: '' };
  return { price: rawPrice.slice(0, idx).trim(), period: rawPrice.slice(idx + 1).trim() };
}

export default function Pricing() {
  const { currency, setCurrency } = useCurrency();
  const { omnichannelTiers, omnichannelSetup } = usePricing();

  return (
    <section id="pricing" className="py-14 sm:py-20 bg-[#FFFFFF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2.5">
            AI Automation Plans · First 50 Qualified Clients
          </p>
          <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-3.5 leading-[0.98] sm:leading-[0.95]">
            AI Automation{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">pricing</span>
          </h2>
          <p className="text-sm sm:text-base text-body font-medium mb-6 leading-relaxed">
            One-Time Setup:{' '}
            <AnimatedPrice
              currencyKey={`home-setup-${currency}`}
              value={
                <span className="font-extrabold text-heading tabular-nums">
                  {omnichannelSetup.price[currency]}
                </span>
              }
            />{' '}
            <span className="text-xs text-slate-600">({omnichannelSetup.qualifier})</span>
          </p>

          <div className="flex flex-col items-center gap-2.5">
            <CurrencySwitcher />
            <span className="text-[11px] font-bold tracking-wide text-slate-500">
              Switch or compare BDT, USD &amp; EUR introductory rates live — zero hidden fees
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 max-w-6xl mx-auto items-stretch">
          {omnichannelTiers.map((tier, idx) => {
            const popular = Boolean(tier.recommended);
            const isLime = idx === 2;
            const { price, period } = splitPricePeriod(tier.price[currency]);
            const defaultMatch = DEFAULT_PRICING_CATALOG.omnichannelTiers.find((d) => d.id === tier.id);
            const summaryText =
              previewDesc[tier.id] && tier.positioning === defaultMatch?.positioning
                ? previewDesc[tier.id]
                : tier.positioning;
            const bulletFeatures =
              previewFeatures[tier.id] &&
              defaultMatch &&
              tier.compare.supportedChannels === defaultMatch.compare.supportedChannels &&
              tier.compare.workflowCapacity === defaultMatch.compare.workflowCapacity &&
              tier.compare.automationDepth === defaultMatch.compare.automationDepth
                ? previewFeatures[tier.id]
                : [
                    tier.compare.supportedChannels,
                    `${tier.compare.workflowCapacity} Workflow Capacity`,
                    `${tier.compare.automationDepth} Automation Depth`,
                    tier.compare.prioritySupport ? 'Priority Support' : 'Email Support',
                  ].filter(Boolean);

            return (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.22, delay: idx * 0.03 }}
                className={cn(
                  'bento-tile min-w-0 p-6 sm:p-7 flex flex-col',
                  popular
                    ? 'bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] text-white border-[#0284C7]/40 shadow-[0_14px_34px_rgba(30,73,99,0.18)]'
                    : isLime
                      ? 'bg-[#CEFB3D] border-lime-400 text-heading'
                      : 'bg-white border-slate-200/90 text-heading'
                )}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                  <h3 className={cn('font-krisha text-2xl sm:text-3xl tracking-wide leading-tight break-words min-w-0', popular ? 'text-white' : 'text-heading')}>
                    {tier.name}
                  </h3>
                  {popular && (
                    <span className="text-xs font-extrabold text-[#CEFB3D] shrink-0">
                      Recommended
                    </span>
                  )}
                </div>
                <p className={cn('text-sm leading-relaxed mb-5', popular ? 'text-sky-100/90' : 'text-body font-medium')}>
                  {summaryText}
                </p>

                <div className="mb-6 pb-5 border-b border-current/15">
                  <div className="flex items-baseline flex-wrap gap-x-1.5">
                    <AnimatedPrice
                      currencyKey={`home-price-${tier.id}-${currency}`}
                      value={
                        <span
                          className={cn(
                            'font-sugo tabular-nums text-4xl sm:text-5xl xl:text-[3.5rem] font-black leading-[0.96] break-words',
                            popular ? 'text-[#CEFB3D]' : 'text-heading'
                          )}
                        >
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

                  {/* All 3 currencies visible side-by-side for instant comparison */}
                  <div
                    className="mt-3.5 flex flex-wrap items-center gap-1.5"
                    aria-label={`${tier.name} prices in BDT, USD, and EUR`}
                  >
                    {CURRENCIES.map((code) => {
                      const { price: shortAmount } = splitPricePeriod(tier.price[code]);
                      const isActive = currency === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setCurrency(code)}
                          className={cn(
                            'px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums transition-all duration-200 cursor-pointer',
                            popular
                              ? isActive
                                ? 'bg-[#CEFB3D] text-[#000000] shadow-sm'
                                : 'bg-white/15 text-sky-100 hover:bg-white/25'
                              : isLime
                                ? isActive
                                  ? 'bg-[#075985] text-[#CEFB3D] shadow-sm'
                                  : 'bg-[#075985]/10 text-[#000000]/80 hover:bg-[#075985]/20'
                                : isActive
                                  ? 'bg-[#0284C7] text-white shadow-sm'
                                  : 'bg-sky-50 text-slate-700 hover:bg-sky-100'
                          )}
                        >
                          {code} {shortAmount}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <ul className="space-y-3 mb-6 flex-1">
                  {bulletFeatures.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        className={cn('w-4 h-4 mt-0.5 shrink-0', popular ? 'text-[#CEFB3D]' : 'text-heading')}
                        aria-hidden="true"
                      />
                      <span className={cn('text-sm font-semibold leading-snug', popular ? 'text-white' : 'text-heading')}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  to="/book"
                  className={cn(
                    'inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-full text-sm font-extrabold text-center leading-snug transition-all min-h-[44px]',
                    popular
                      ? 'bg-[#CEFB3D] hover:bg-[#BEF264] text-heading'
                      : isLime
                        ? 'bg-[#075985] hover:bg-[#0284C7] text-[#CEFB3D]'
                        : 'bg-[#0284C7] hover:bg-[#075985] text-white'
                  )}
                >
                  <span>Start Your Project</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-9 text-center">
          <Link to="/pricing" className="inline-flex items-center gap-1.5 text-sm font-bold text-heading hover:text-[#0284C7] transition-colors">
            <span>Compare AI Automation, Custom Workflows, Web, Social &amp; Brand Pricing</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
