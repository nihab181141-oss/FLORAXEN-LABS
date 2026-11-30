import { motion } from 'motion/react';
import { X, Check } from 'lucide-react';

const cases = [
  {
    before: [
      'Manual, delayed email replies',
      'Missed leads during off-hours',
      'Long response times hurting conversion'
    ],
    after: [
      'Instant AI replies on all channels',
      'Automated lead capture 24/7',
      'Flawless, immediate customer support'
    ]
  },
  {
    before: [
      'Manual calendar coordination',
      'Scattered client data in spreadsheets',
      'High no-show rates for meetings'
    ],
    after: [
      'AI handles end-to-end booking',
      'Data auto-syncs directly to CRM',
      'Automated smart reminder sequences'
    ]
  }
];

export default function CaseExamples() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
            The Automation Impact
          </h2>
          <p className="text-lg text-body">
            See the concrete difference between manual operations and an intelligent AI system.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {cases.map((c, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.2 }}
              className="bg-surface rounded-3xl border border-border shadow-sm overflow-hidden flex flex-col sm:flex-row"
            >
              {/* Before */}
              <div className="flex-1 p-8 bg-surface-secondary border-b sm:border-b-0 sm:border-r border-border">
                <h3 className="text-sm font-bold text-body uppercase tracking-wider mb-6">Before AI</h3>
                <ul className="space-y-4">
                  {c.before.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-body">
                      <div className="w-5 h-5 rounded-full bg-red-100 text-red-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <X className="w-3 h-3" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              
              {/* After */}
              <div className="flex-1 p-8 bg-primary/5">
                <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-6">After Floraxen Labs</h3>
                <ul className="space-y-4">
                  {c.after.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-heading font-medium">
                      <div className="w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                        <Check className="w-3 h-3" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
