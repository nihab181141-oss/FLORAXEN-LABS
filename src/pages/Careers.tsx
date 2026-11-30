import Seo from '@/components/Seo';
import { motion } from 'motion/react';
import { Rocket, Heart, Users, GraduationCap, MapPin, Send } from 'lucide-react';
import { Link } from 'react-router-dom';

const benefits = [
  { icon: Heart, title: 'Health & Wellness', desc: 'Comprehensive global health coverage for you and your family.' },
  { icon: MapPin, title: 'Work From Anywhere', desc: 'We are a remote-first team. Work where you are happiest.' },
  { icon: GraduationCap, title: 'Learning Budget', desc: 'Annual stipend for courses, books, and conferences.' },
  { icon: Users, title: 'Retreats', desc: 'Annual company retreats to connect with the team in person.' }
];

export default function Careers() {
  return (
    <>
      <Seo
        title="Careers | Floraxen Labs"
        description="Explore career opportunities and ways to work with Floraxen Labs on AI automation, websites, and digital solutions."
        path="/careers"
      />

      <section className="relative pt-32 pb-16 lg:pt-48 lg:pb-24 overflow-hidden bg-surface-secondary text-heading border-b border-border text-center">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-full bg-primary/20 blur-[120px] -z-10" />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-border text-sm font-semibold mb-6">
              <Rocket className="w-4 h-4 text-primary" /> We're Growing
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6">
              Join the AI Revolution
            </h1>
            <p className="text-lg md:text-xl text-body leading-relaxed max-w-2xl mx-auto">
              Help us build the intelligent systems that will power the businesses of tomorrow.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-heading mb-4">Our Culture & Benefits</h2>
            <p className="text-lg text-body">We believe in empowering our team to do their best work, free from unnecessary bureaucracy.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-24">
            {benefits.map((benefit, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="bg-surface p-6 rounded-3xl border border-border text-center shadow-sm hover:border-primary/50 transition-colors"
              >
                <div className="w-12 h-12 rounded-2xl bg-surface-secondary text-primary mx-auto flex items-center justify-center mb-4">
                  <benefit.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-heading mb-2">{benefit.title}</h3>
                <p className="text-sm text-body">{benefit.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="bg-surface-secondary border border-border rounded-3xl p-12 text-center max-w-4xl mx-auto">
            <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <Send className="w-8 h-8 text-body" />
            </div>
            <h2 className="text-3xl font-bold text-heading mb-4">No Open Roles Currently</h2>
            <p className="text-lg text-body mb-8 max-w-2xl mx-auto">
              We are currently fully staffed, but we are always on the lookout for exceptional talent in AI Engineering, Automation, and Go-To-Market strategy.
            </p>
            <a 
              href="mailto:floraxen27@gmail.com" 
              className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.39)]"
            >
              Send General Application
            </a>
          </div>

        </div>
      </section>
    </>
  );
}
