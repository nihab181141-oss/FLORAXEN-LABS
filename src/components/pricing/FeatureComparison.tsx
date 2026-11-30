import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Minus, ChevronDown } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { omnichannelTiers } from '@/data/pricingData';

const ROWS: { label: string; key: keyof (typeof omnichannelTiers)[number]['compare'] }[] = [
  { label: 'Core Automation', key: 'coreAutomation' },
  { label: 'Supported Channels', key: 'supportedChannels' },
  { label: 'Workflow Capacity', key: 'workflowCapacity' },
  { label: 'Automation Depth', key: 'automationDepth' },
  { label: 'Customization', key: 'customization' },
  { label: 'Email Automation', key: 'emailAutomation' },
  { label: 'Social Automation', key: 'socialAutomation' },
  { label: 'Messaging Automation', key: 'messagingAutomation' },
  { label: 'Priority Support', key: 'prioritySupport' },
  { label: 'Advanced Workflows', key: 'advancedWorkflows' },
  { label: 'Best For', key: 'bestFor' },
];

function Cell({ value }: { value: string | boolean }) {
  if (typeof value === 'boolean') {
    return value
      ? <Check className="w-5 h-5 text-primary mx-auto" aria-label="Included" />
      : <Minus className="w-5 h-5 text-body mx-auto" aria-label="Not included" />;
  }
  return <span>{value}</span>;
}

export default function FeatureComparison() {
  const [open, setOpen] = useState(false);
  const { currency } = useCurrency();

  return (
    <div className="max-w-5xl mx-auto mt-10">
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="omnichannel-compare-table"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border bg-surface hover:bg-surface-secondary text-heading font-semibold transition-colors"
        >
          Compare Plans
          <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="omnichannel-compare-table"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="mt-8 bg-surface rounded-3xl border border-border shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead className="sticky top-0">
                    <tr className="bg-surface-secondary border-b border-border">
                      <th scope="col" className="p-5 font-semibold text-heading">Feature</th>
                      {omnichannelTiers.map((tier) => (
                        <th
                          key={tier.id}
                          scope="col"
                          className={`p-5 font-bold text-center ${tier.recommended ? 'text-primary bg-primary/5' : 'text-heading'}`}
                        >
                          {tier.name}
                          <div className="mt-1 text-xs font-medium text-body">{tier.price[currency]}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {ROWS.map((row) => (
                      <tr key={row.key} className="hover:bg-surface-secondary/50 transition-colors">
                        <td className="p-5 text-sm font-medium text-heading">{row.label}</td>
                        {omnichannelTiers.map((tier) => (
                          <td
                            key={tier.id}
                            className={`p-5 text-center text-sm text-body ${tier.recommended ? 'bg-primary/5 font-semibold text-heading' : ''}`}
                          >
                            <Cell value={tier.compare[row.key]} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="text-xs text-body text-center mt-4 max-w-2xl mx-auto">
              Channel availability and automation depth depend on platform/API capabilities and business requirements.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
