import { motion } from 'motion/react';

const steps = [
  { id: 1, title: 'Free Consultation', desc: 'We discuss your bottlenecks and goals.' },
  { id: 2, title: 'Business Analysis', desc: 'We map out your current workflows.' },
  { id: 3, title: 'Automation Planning', desc: 'Design the ideal AI architecture.' },
  { id: 4, title: 'Development', desc: 'We build your custom AI agents.' },
  { id: 5, title: 'Testing', desc: 'Rigorous QA to ensure flawless execution.' },
  { id: 6, title: 'Deployment', desc: 'Go live and watch the magic happen.' },
  { id: 7, title: 'Optimization', desc: 'Monthly tweaks to maximize ROI.' },
];

export default function HowItWorks() {
  return (
    <section className="py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-20">
          <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
            How It Works
          </h2>
          <p className="text-lg text-body">
            A seamless, done-for-you process from concept to deployment.
          </p>
        </div>

        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-border -translate-x-1/2" />
          
          <div className="space-y-12">
            {steps.map((step, idx) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`relative flex items-center ${idx % 2 === 0 ? 'md:flex-row-reverse' : ''}`}
              >
                {/* Number Circle */}
                <div className="absolute left-4 md:left-1/2 w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg border-4 border-bg shadow-sm -translate-x-1/2 z-10">
                  {step.id}
                </div>
                
                {/* Content */}
                <div className={`ml-12 md:ml-0 md:w-1/2 ${idx % 2 === 0 ? 'md:pl-12' : 'md:pr-12 md:text-right'}`}>
                  <div className="glass p-6 rounded-2xl border border-border shadow-sm hover:shadow-md transition-shadow">
                    <h3 className="text-xl font-bold text-heading mb-2">{step.title}</h3>
                    <p className="text-body">{step.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
