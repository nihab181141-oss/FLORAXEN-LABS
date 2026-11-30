import { motion } from 'motion/react';
import { Headphones, TrendingUp, Megaphone, Settings, BarChart, Building } from 'lucide-react';

const solutions = [
  {
    icon: Headphones,
    title: 'Customer Support AI',
    features: ['24/7 instant replies', 'Up to 80% ticket reduction', 'Seamless human handoff', 'Automated FAQ resolution'],
    color: 'bg-blue-500'
  },
  {
    icon: TrendingUp,
    title: 'Sales Automation',
    features: ['Intelligent lead qualification', 'Automated CRM updates', 'Smart email follow-ups', 'End-to-end pipeline automation'],
    color: 'bg-primary'
  },
  {
    icon: Megaphone,
    title: 'Marketing Automation',
    features: ['Personalized email campaigns', 'Social media automation', 'Automated lead nurturing', 'Marketing performance analytics'],
    color: 'bg-purple-500'
  },
  {
    icon: Settings,
    title: 'Operations Automation',
    features: ['Streamlined internal workflows', 'Automated daily reporting', 'Standardized employee processes', 'Real-time notifications'],
    color: 'bg-orange-500'
  },
  {
    icon: BarChart,
    title: 'AI Analytics',
    features: ['Custom interactive dashboards', 'Automated insights reports', 'Real-time KPI tracking', 'Actionable business intelligence'],
    color: 'bg-accent'
  },
  {
    icon: Building,
    title: 'Enterprise AI',
    features: ['Large-scale secure deployment', 'Enterprise-grade architecture', 'Custom API development', 'Multi-team management systems'],
    color: 'bg-heading'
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
              <div key={idx} className={`flex flex-col ${isReversed ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-12 lg:gap-24`}>
                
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
                
                {/* Visual / Diagram Side */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="w-full lg:w-1/2 relative"
                >
                  <div className="aspect-square md:aspect-[4/3] bg-surface rounded-3xl border border-border shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] p-8 flex flex-col justify-between overflow-hidden relative group">
                    {/* Abstract Diagram Representation */}
                    <div className="absolute inset-0 bg-gradient-to-br from-surface-secondary to-white opacity-50 -z-10" />
                    
                    <div className="flex justify-between items-center mb-8">
                      <div className="w-32 h-4 bg-gray-100 rounded" />
                      <div className={`w-12 h-12 rounded-full ${solution.color} opacity-20`} />
                    </div>
                    
                    <div className="space-y-4 flex-1 flex flex-col justify-center relative">
                      {/* Connection lines */}
                      <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-gray-100 -z-10" />
                      
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-6 transform group-hover:translate-x-2 transition-transform duration-300" style={{ transitionDelay: `${i * 50}ms` }}>
                          <div className={`w-16 h-16 rounded-2xl bg-surface shadow-md flex items-center justify-center border border-border flex-shrink-0 z-10`}>
                            <div className="w-6 h-6 bg-gray-200 rounded-sm" />
                          </div>
                          <div className="flex-1 space-y-2">
                            <div className="h-3 w-1/2 bg-gray-200 rounded" />
                            <div className="h-2 w-3/4 bg-gray-100 rounded" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
                
              </div>
            )
          })}
        </div>

      </div>
    </section>
  );
}
