import { motion } from 'motion/react';
import { Activity, RefreshCcw, ShieldCheck, Zap, Settings, TrendingUp } from 'lucide-react';

const reasons = [
  { icon: Activity, title: 'Continuous Monitoring', desc: 'We monitor your AI 24/7 to ensure it never misses a beat.' },
  { icon: RefreshCcw, title: 'Model Updates', desc: 'As AI models improve, we update your systems to the latest versions.' },
  { icon: Settings, title: 'Ongoing Optimization', desc: 'We refine the AI based on real customer interactions to improve accuracy.' },
  { icon: ShieldCheck, title: 'Security Improvements', desc: 'Constant security patches to keep your business data safe.' },
  { icon: Zap, title: 'New Feature Integration', desc: 'Add new capabilities to your AI as your business scales.' },
  { icon: TrendingUp, title: 'Performance Tracking', desc: 'Monthly reports showing exactly how much time and money the AI saved you.' }
];

export default function WhySubscribe() {
  return (
    <section className="py-24 bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
            Why Do AI Systems Need a Subscription?
          </h2>
          <p className="text-lg text-body">
            AI isn't "set it and forget it." It requires ongoing maintenance, prompt refinement, and updates to stay accurate and effective.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {reasons.map((reason, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="p-6 bg-surface rounded-2xl border border-border shadow-sm flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-full bg-surface-secondary flex items-center justify-center text-heading flex-shrink-0">
                <reason.icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-heading mb-2">{reason.title}</h3>
                <p className="text-sm text-body leading-relaxed">{reason.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
