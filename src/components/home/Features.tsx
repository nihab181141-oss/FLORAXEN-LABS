import { motion } from 'motion/react';
import { Clock, Code2, ShieldCheck, Zap, Cloud, BarChart3, LayoutTemplate, Headset } from 'lucide-react';
import WaveDivider from '../ui/WaveDivider';

const features = [
  { icon: Clock, title: '24/7 AI Availability', desc: 'Your business never sleeps. Engage customers anytime.' },
  { icon: Code2, title: 'Custom Solutions', desc: 'Tailor-made automations that fit your exact workflow.' },
  { icon: ShieldCheck, title: 'Enterprise Security', desc: 'Bank-grade encryption for all your data.' },
  { icon: Zap, title: 'Fast Deployment', desc: 'Go live in days, not months. Rapid implementation.' },
  { icon: Cloud, title: 'Cloud Ready', desc: 'Scalable infrastructure that grows with you.' },
  { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Real-time insights into your automation performance.' },
  { icon: LayoutTemplate, title: 'Scalable Architecture', desc: 'Built on modern, robust tech stacks.' },
  { icon: Headset, title: 'Dedicated Support', desc: 'Premium technical support when you need it.' },
];

export default function Features() {
  return (
    <section className="relative">
      <WaveDivider fill="#F5EBE0" flip />
      <div className="py-20 bg-surface-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
            Enterprise-Grade Infrastructure
          </h2>
          <p className="text-lg text-body">
            Built with modern technologies to ensure reliability, security, and scale.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-12">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            const staggerY = idx % 2 === 0 ? 'md:translate-y-0' : 'md:translate-y-6';
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className={`flex flex-col items-center text-center ${staggerY}`}
              >
                <div className="w-12 h-12 rounded-full bg-surface border border-border flex items-center justify-center text-primary mb-4 shadow-sm">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-heading mb-2">{feature.title}</h3>
                <p className="text-sm text-body leading-relaxed">{feature.desc}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
      </div>
      <WaveDivider fill="#FDF8F3" />
    </section>
  );
}
