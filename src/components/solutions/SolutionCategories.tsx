import { motion } from 'motion/react';
import { Headphones, TrendingUp, Megaphone, Settings, BarChart, Building, CheckCircle2 } from 'lucide-react';

const solutions = [
  {
    icon: Headphones,
    title: 'Customer Support AI',
    features: ['24/7 instant replies', 'Up to 80% ticket reduction', 'Seamless human handoff', 'Automated FAQ resolution'],
    color: 'bg-blue-500',
    illustration: '/assets/aistudio/Online_world-cuate_fcf422fa.svg',
    illustrationAlt: 'Omnichannel customer support across global messaging channels',
  },
  {
    icon: TrendingUp,
    title: 'Sales Automation',
    features: ['Intelligent lead qualification', 'Automated CRM updates', 'Smart email follow-ups', 'End-to-end pipeline automation'],
    color: 'bg-primary',
    steps: [
      { label: 'Inbound Inquiry Captured', detail: 'Website, WhatsApp, or Instagram DM logged automatically' },
      { label: 'AI Qualification & Scoring', detail: 'Intent, budget, and timeline extracted in under 2 seconds' },
      { label: 'CRM & Follow-Up Synced', detail: 'Deal created and personalized reply scheduled' },
    ],
  },
  {
    icon: Megaphone,
    title: 'Marketing Automation',
    features: ['Personalized email campaigns', 'Social media automation', 'Automated lead nurturing', 'Marketing performance analytics'],
    color: 'bg-purple-500',
    steps: [
      { label: 'Audience Segmentation', detail: 'Contacts grouped by behavior and service interest' },
      { label: 'Multi-Channel Nurture', detail: 'Coordinated sequences across email and social DMs' },
      { label: 'Conversion Attribution', detail: 'Campaign engagement synced back to your reporting view' },
    ],
  },
  {
    icon: Settings,
    title: 'Operations Automation',
    features: ['Streamlined internal workflows', 'Automated daily reporting', 'Standardized employee processes', 'Real-time notifications'],
    color: 'bg-orange-500',
    illustration: '/assets/aistudio/Data_extraction-bro_76953182.svg',
    illustrationAlt: 'Automated document extraction and workflow orchestration robot',
  },
  {
    icon: BarChart,
    title: 'AI Analytics',
    features: ['Custom interactive dashboards', 'Automated insights reports', 'Real-time KPI tracking', 'Actionable business intelligence'],
    color: 'bg-accent',
    illustration: '/assets/aistudio/Server-cuate_de5c251b.svg',
    illustrationAlt: 'Specialist monitoring cloud analytics and reporting servers',
  },
  {
    icon: Building,
    title: 'Enterprise AI',
    features: ['Large-scale secure deployment', 'Enterprise-grade architecture', 'Custom API development', 'Multi-team management systems'],
    color: 'bg-heading',
    illustration: '/assets/aistudio/Server-rafiki_410210a5.svg',
    illustrationAlt: 'Enterprise cloud server infrastructure and API deployment',
  }
];

export default function SolutionCategories() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="space-y-24">
          {solutions.map((solution, idx) => {
            const Icon = solution.icon;
            const isReversed = idx % 2 !== 0;
            return (
              <div key={idx} className={`flex flex-col ${isReversed ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-12 lg:gap-20`}>
                
                {/* Content Side */}
                <motion.div 
                  initial={{ opacity: 0, x: isReversed ? 30 : -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="w-full lg:w-1/2"
                >
                  <div className={`w-16 h-16 rounded-2xl ${solution.color} text-white flex items-center justify-center mb-8 shadow-lg`}>
                    <Icon className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-heading mb-6">{solution.title}</h2>
                  
                  <div className="space-y-4">
                    {solution.features.map((feature, i) => (
                      <div key={i} className="flex items-center gap-4 bg-surface-secondary p-4 rounded-xl border border-border">
                        <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                        <span className="font-medium text-heading">{feature}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
                
                {/* Visual Side */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="w-full lg:w-1/2 relative"
                >
                  {solution.illustration ? (
                    <div className="flex items-center justify-center">
                      <img
                        src={solution.illustration}
                        alt={solution.illustrationAlt}
                        width={448}
                        height={336}
                        loading="lazy"
                        decoding="async"
                        className="w-full max-w-md h-auto"
                      />
                    </div>
                  ) : (
                    <div className="bg-surface rounded-3xl border border-border shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] p-8 flex flex-col justify-center overflow-hidden relative group">
                      <div className="absolute inset-0 bg-gradient-to-br from-surface-secondary to-white opacity-60 -z-10" />
                      <div className="space-y-5 relative">
                        <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-border -z-10" />
                        {solution.steps?.map((step, i) => (
                          <div key={step.label} className="flex items-start gap-5 transform group-hover:translate-x-1 transition-transform duration-300" style={{ transitionDelay: `${i * 50}ms` }}>
                            <div className="w-12 h-12 rounded-2xl bg-surface shadow-sm flex items-center justify-center border border-border text-primary flex-shrink-0 z-10">
                              <CheckCircle2 className="w-5 h-5" />
                            </div>
                            <div className="flex-1 bg-surface p-4 rounded-2xl border border-border">
                              <div className="font-semibold text-heading text-sm mb-1">{step.label}</div>
                              <div className="text-xs text-body leading-relaxed">{step.detail}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
                
              </div>
            )
          })}
        </div>

      </div>
    </section>
  );
}
