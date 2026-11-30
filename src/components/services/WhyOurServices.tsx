import { motion } from 'motion/react';
import { Clock, TrendingUp, HeartHandshake, Zap, Expand, ShieldAlert } from 'lucide-react';

const benefits = [
  { icon: Clock, title: 'Save Time', desc: 'Automate repetitive tasks and free up hundreds of hours.' },
  { icon: TrendingUp, title: 'Increase Revenue', desc: 'Capture every lead and respond instantly to close more deals.' },
  { icon: HeartHandshake, title: 'Improve Customer Experience', desc: 'Provide 24/7 instant support that delights your customers.' },
  { icon: Zap, title: 'Reduce Costs', desc: 'Lower operational overhead by automating entire departments.' },
  { icon: Expand, title: 'Scale Faster', desc: 'Handle 10x the volume without hiring proportional staff.' },
  { icon: ShieldAlert, title: 'Reduce Human Error', desc: 'Ensure perfect accuracy in data entry and complex workflows.' }
];

export default function WhyOurServices() {
  return (
    <section className="py-24 bg-surface-secondary border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 text-center lg:text-left"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4 [text-wrap:balance]">
              More Than Automation — We Build Intelligent Business Systems
            </h2>
            <p className="text-lg text-body max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              We don't just connect tools; we architect scalable AI ecosystems that turn operational data into clear decisions and fundamentally change how your business operates.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 flex justify-center"
          >
            <img
              src="/assets/aistudio/Data_extraction-amico_f5b1d9f2.svg"
              alt="Isometric analytics dashboard and automated server data pipelines"
              width={500}
              height={400}
              loading="lazy"
              decoding="async"
              className="w-full max-w-sm h-auto"
            />
          </motion.div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, idx) => {
            const Icon = benefit.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="flex gap-4 p-6 bg-surface rounded-2xl border border-border shadow-sm"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-heading mb-2">{benefit.title}</h3>
                  <p className="text-sm text-body leading-relaxed">{benefit.desc}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  );
}
