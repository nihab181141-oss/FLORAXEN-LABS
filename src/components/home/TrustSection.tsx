import { motion } from 'motion/react';
import Counter from '../ui/Counter';
import WaveDivider from '../ui/WaveDivider';
import TechMarquee from './TechMarquee';

function StatItem({ end, suffix = '', label }: { end: number, suffix?: string, label: string }) {
  return (
    <div className="text-center">
      <div className="text-4xl md:text-5xl font-bold text-mint mb-2">
        <Counter end={end} suffix={suffix} />
      </div>
      <div className="text-body font-medium">{label}</div>
    </div>
  );
}

export default function TrustSection() {
  return (
    <section className="relative">
      <WaveDivider fill="#F5EBE0" flip />
      <div className="py-16 bg-surface-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <p className="text-sm font-semibold tracking-widest text-primary uppercase mb-6">
            Built With Best-In-Class AI &amp; Automation Technology
          </p>
        </motion.div>
        <div className="-mx-4 sm:-mx-6 lg:-mx-8 mb-16">
          <TechMarquee />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12 pt-12 border-t border-border/50"
        >
          <StatItem end={50} suffix="+" label="Projects Delivered" />
          <StatItem end={200} suffix="+" label="AI Automations Built" />
          <StatItem end={10} suffix="k+" label="Hours Saved" />
          <StatItem end={99} suffix="%" label="Client Satisfaction" />
        </motion.div>

      </div>
      </div>
      <WaveDivider fill="#FDF8F3" />
    </section>
  );
}
