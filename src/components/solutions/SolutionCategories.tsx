import { motion } from 'motion/react';
import { Headphones, TrendingUp, Megaphone, Settings, BarChart, Building, CheckCircle2 } from 'lucide-react';

const solutions = [
  {
    icon: Headphones,
    title: 'Customer Support AI',
    metric: '80% Ticket Deflection',
    features: ['24/7 instant replies', 'Up to 80% ticket reduction', 'Seamless human handoff', 'Automated FAQ resolution'],
    iconBg: 'bg-[#0284C7] text-white',
    cardSurface: 'bg-sky-50/80 border-sky-200 text-[#000000]',
    steps: [
      { label: 'Omnichannel Intake', detail: 'Website, WhatsApp, and Instagram DMs unified in real time' },
      { label: 'Knowledge-Grounded Reply', detail: 'Answers verified against your exact policies & catalog' },
      { label: 'Smart Escalation', detail: 'Complex requests routed to staff with full conversation summary' },
    ],
  },
  {
    icon: TrendingUp,
    title: 'Sales Automation',
    metric: '< 2s Lead Response',
    features: ['Intelligent lead qualification', 'Automated CRM updates', 'Smart email follow-ups', 'End-to-end pipeline automation'],
    iconBg: 'bg-[#CEFB3D] text-[#000000]',
    cardSurface: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
    steps: [
      { label: 'Inbound Inquiry Captured', detail: 'Every prospect lead captured and deduplicated automatically' },
      { label: 'AI Qualification & Scoring', detail: 'Intent, budget, and timeline extracted in under 2 seconds' },
      { label: 'CRM & Follow-Up Synced', detail: 'Deal created and personalized reply scheduled automatically' },
    ],
  },
  {
    icon: Megaphone,
    title: 'Marketing Automation',
    metric: '3.2x Campaign Velocity',
    features: ['Personalized email campaigns', 'Social media automation', 'Automated lead nurturing', 'Marketing performance analytics'],
    iconBg: 'bg-[#0284C7] text-white',
    cardSurface: 'bg-[#ECFCCB] border-lime-300/70 text-[#000000]',
    steps: [
      { label: 'Audience Segmentation', detail: 'Contacts grouped by behavior, stage, and service interest' },
      { label: 'Multi-Channel Nurture', detail: 'Coordinated sequences across email and social DMs' },
      { label: 'Conversion Attribution', detail: 'Campaign engagement synced back to your reporting view' },
    ],
  },
  {
    icon: Settings,
    title: 'Operations Automation',
    metric: '15+ hrs Saved Weekly',
    features: ['Streamlined internal workflows', 'Automated daily reporting', 'Standardized employee processes', 'Real-time notifications'],
    iconBg: 'bg-[#CEFB3D] text-[#000000]',
    cardSurface: 'bg-[#075985] border-sky-800/40 text-white',
    steps: [
      { label: 'Document Extraction', detail: 'Invoices, forms, and PDFs parsed into clean structured records' },
      { label: 'Cross-App Routing', detail: 'Approvals, Slack alerts, and task tickets triggered automatically' },
      { label: 'Exception Monitoring', detail: 'Edge cases flagged instantly so nothing falls through cracks' },
    ],
  },
  {
    icon: BarChart,
    title: 'AI Analytics',
    metric: 'Live Executive KPIs',
    features: ['Custom interactive dashboards', 'Automated insights reports', 'Real-time KPI tracking', 'Actionable business intelligence'],
    iconBg: 'bg-emerald-500 text-white',
    cardSurface: 'bg-white border-sky-100 text-[#000000]',
    steps: [
      { label: 'Unified Data Warehouse', detail: 'Sales, support, and ops metrics synced on live webhooks' },
      { label: 'Anomaly Detection', detail: 'Automated alerts whenever churn, cost, or conversion shifts' },
      { label: 'Weekly Executive Briefs', detail: 'Digestible summaries delivered straight to leadership' },
    ],
  },
  {
    icon: Building,
    title: 'Enterprise AI',
    metric: '99.9% SLA Architecture',
    features: ['Large-scale secure deployment', 'Enterprise-grade architecture', 'Custom API development', 'Multi-team management systems'],
    iconBg: 'bg-[#0284C7] text-white',
    cardSurface: 'bg-sky-50 border-sky-200 text-[#000000]',
    steps: [
      { label: 'Role-Based Access Control', detail: 'Department permissions and audit trails built from day one' },
      { label: 'Custom API Middleware', detail: 'Reliable connectors bridging ERPs, CRMs, and legacy databases' },
      { label: 'Dedicated Scaling', detail: 'Resilient pipelines engineered for high-throughput teams' },
    ],
  },
];

export default function SolutionCategories() {
  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {solutions.map((solution, idx) => {
          const Icon = solution.icon;
          const isDarkSurface = solution.cardSurface.includes('text-white');

          return (
            <motion.div
              key={solution.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: (idx % 3) * 0.05 }}
              className={`rounded-3xl border p-6 sm:p-8 shadow-sm bento-tile ${solution.cardSurface}`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                {/* Summary Side */}
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${solution.iconBg}`}>
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <span className={`text-xs font-extrabold uppercase tracking-[0.14em] ${isDarkSurface ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`}>
                      {solution.metric}
                    </span>
                  </div>

                  <h2 className="font-sugo text-3xl sm:text-4xl font-black uppercase leading-[0.95] mb-4">{solution.title}</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                    {solution.features.map((feature) => (
                      <div
                        key={feature}
                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-sm font-medium ${
                          isDarkSurface
                            ? 'bg-white/10 text-white border border-white/15'
                            : 'bg-white/90 text-[#000000] border border-sky-100'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 flex-shrink-0 ${isDarkSurface ? 'text-[#CEFB3D]' : 'text-[#0284C7]'}`}
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Live Workflow Side */}
                <div className="lg:col-span-7">
                  <div
                    className={`rounded-3xl p-5 sm:p-6 border ${
                      isDarkSurface
                        ? 'bg-white/10 border-white/20 backdrop-blur-md'
                        : 'bg-white border-sky-100 shadow-sm'
                    }`}
                  >
                    <div className="space-y-3">
                      {solution.steps.map((step, stepIdx) => (
                        <div
                          key={step.label}
                          className={`flex items-start gap-3.5 p-3.5 rounded-2xl border ${
                            isDarkSurface
                              ? 'bg-white/10 border-white/15'
                              : 'bg-sky-50/60 border-sky-100'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-full font-sugo text-base font-black flex items-center justify-center flex-shrink-0 tabular-nums ${
                              isDarkSurface ? 'bg-[#CEFB3D] text-[#000000]' : 'bg-[#0284C7] text-white'
                            }`}
                          >
                            0{stepIdx + 1}
                          </div>
                          <div>
                            <div className="text-sm font-extrabold mb-0.5">{step.label}</div>
                            <div className={`text-xs leading-relaxed ${isDarkSurface ? 'text-sky-100/90' : 'text-body'}`}>
                              {step.detail}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
