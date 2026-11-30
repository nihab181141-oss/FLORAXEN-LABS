import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Bot, MessageCircle, Share2, Mail, Calendar, Workflow, Users, Target } from 'lucide-react';

const services = [
  { icon: Bot, title: 'AI Chatbots', desc: 'Custom conversational agents for your website.' },
  { icon: Target, title: 'AI Agents', desc: 'Autonomous AI that performs complex business tasks.' },
  { icon: MessageCircle, title: 'WhatsApp Automation', desc: 'Automate sales & support on the most popular platform.' },
  { icon: Users, title: 'CRM Automation', desc: 'Sync data instantly across all your platforms.' },
  { icon: Workflow, title: 'Workflow Automation', desc: 'Connect apps to eliminate manual copy-pasting.' },
  { icon: Mail, title: 'Email Automation', desc: 'Smart follow-ups and personalized outbound campaigns.' },
  { icon: Share2, title: 'Lead Generation', desc: 'AI-driven systems to capture and qualify prospects.' },
  { icon: Calendar, title: 'Appointment Booking', desc: 'Automated scheduling integrated with your calendar.' },
];

export default function ServicesPreview() {
  return (
    <section id="services" className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold text-heading mb-4">
              Our AI Automation Services
            </h2>
            <p className="text-lg text-body">
              Enterprise-grade solutions tailored to solve your specific operational bottlenecks.
            </p>
          </div>
          <Link to="/services" className="inline-flex items-center gap-2 text-primary font-semibold hover:text-primary-hover transition-colors group">
            View All Services
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, idx) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="group relative p-8 rounded-2xl border border-border glass hover:border-primary/30 transition-all duration-300"
              >
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                
                <div className="relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-surface-secondary flex items-center justify-center text-heading mb-6 group-hover:text-mint group-hover:bg-primary/10 transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-heading mb-2">{service.title}</h3>
                  <p className="text-sm text-body mb-6 leading-relaxed">
                    {service.desc}
                  </p>
                  
                  <Link to="/services" className="inline-flex items-center gap-1 text-sm font-semibold text-heading group-hover:text-mint transition-colors">
                    Learn More
                    <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </Link>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  );
}
