import { motion } from 'motion/react';
import { Clock, Filter, Headphones, TrendingDown, Zap, TrendingUp } from 'lucide-react';

const reasons = [
  {
    icon: Clock,
    title: 'Save Hundreds of Hours',
    description: 'Eliminate repetitive manual tasks and let AI handle your daily operations while you focus on growth.'
  },
  {
    icon: Filter,
    title: 'Never Miss a Lead',
    description: 'AI instantly captures, qualifies, and routes leads into your CRM 24/7 without delays.'
  },
  {
    icon: Headphones,
    title: '24/7 Customer Support',
    description: 'Provide instant, intelligent responses to customer inquiries on WhatsApp, web, and social media.'
  },
  {
    icon: TrendingDown,
    title: 'Reduce Operational Costs',
    description: 'Lower your overhead by automating workflows that would traditionally require a large team.'
  },
  {
    icon: Zap,
    title: 'Faster Response Times',
    description: 'Reply to customers in seconds, not hours, dramatically improving conversion rates and satisfaction.'
  },
  {
    icon: TrendingUp,
    title: 'Scale Without Hiring',
    description: 'Grow your business revenue and handle 10x volume without proportionally increasing your headcount.'
  }
];

export default function WhyAutomation() {
  return (
    <section id="why" className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-6">
            Why Businesses Are Switching to AI
          </h2>
          <p className="text-lg text-body">
            Automation isn't just about cutting costs—it's about unlocking unprecedented scale and providing a flawless customer experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {reasons.map((reason, index) => {
            const Icon = reason.icon;
            // Handle missing icon gracefully (e.g. Scaling doesn't exist, let's substitute later if needed, but imported correctly above... actually wait, 'Scaling' might not be in lucide-react. Let's fix that import in the actual file.)
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="glass p-8 rounded-2xl border border-border shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-semibold text-heading mb-3">{reason.title}</h3>
                <p className="text-body leading-relaxed">{reason.description}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  );
}
