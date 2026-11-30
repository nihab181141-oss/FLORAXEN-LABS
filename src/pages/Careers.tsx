import Seo from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import { motion } from 'motion/react';
import { Rocket, Heart, Users, GraduationCap, MapPin, Send, Code2, Bot, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const benefits = [
  { icon: Heart, title: 'Health & Wellness', desc: 'Comprehensive global health coverage for you and your family.' },
  { icon: MapPin, title: 'Work From Anywhere', desc: 'We are a remote-first studio built for asynchronous focus across time zones.' },
  { icon: GraduationCap, title: 'Learning Budget', desc: 'Annual stipend for AI engineering courses, research, and conferences.' },
  { icon: Users, title: 'Deep Ownership', desc: 'Small, autonomous engineering pods shipping production systems directly with founders.' },
];

const collaborationTracks = [
  {
    icon: Bot,
    title: 'AI Automation & Agent Engineers',
    desc: 'Design multi-channel AI agents, retrieval pipelines, CRM sync workflows, and reliable webhook orchestrations using n8n, LangChain, OpenAI, and Anthropic.',
  },
  {
    icon: Code2,
    title: 'Full-Stack Web Engineers',
    desc: 'Build fast, accessible, SEO-ready web applications and client portals in React, TypeScript, Tailwind CSS, Next.js, and Firebase.',
  },
  {
    icon: Sparkles,
    title: 'Solutions & Growth Strategists',
    desc: 'Partner with small and mid-market businesses to map operational bottlenecks and translate real workflows into measurable ROI.',
  },
];

export default function Careers() {
  return (
    <>
      <Seo
        title="Careers at Floraxen Labs | AI & Web Roles"
        description="Explore career opportunities and ways to work with Floraxen Labs on AI automation, chatbots, modern websites, and connected business systems."
        path="/careers"
      />

      <section className="relative pt-28 pb-16 lg:pt-40 lg:pb-24 overflow-hidden bg-surface-secondary text-heading border-b border-border text-center">
        <div aria-hidden="true" className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-full bg-primary/20 blur-[120px] -z-10" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex justify-center mb-8">
            <Breadcrumbs items={[{ label: 'Careers' }]} />
          </div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-border text-sm font-semibold mb-6">
              <Rocket className="w-4 h-4 text-primary" aria-hidden="true" /> Remote-First Studio
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-6 [text-wrap:balance]">
              Join the AI Revolution
            </h1>
            <p className="text-lg md:text-xl text-body leading-relaxed max-w-2xl mx-auto">
              Help us build the practical AI automation systems and high-converting websites that power modern growing businesses worldwide.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-24 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="text-center mb-16 max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-heading mb-4">Our Culture &amp; Benefits</h2>
            <p className="text-lg text-body">We believe in empowering engineers and builders to ship reliable client outcomes without unnecessary bureaucracy.</p>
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
                  <benefit.icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-bold text-heading mb-2">{benefit.title}</h3>
                <p className="text-sm text-body leading-relaxed">{benefit.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="mb-24">
            <div className="text-center mb-12 max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold text-heading mb-4">Disciplines We Hire &amp; Collaborate With</h2>
              <p className="text-body">Whether full-time or project-based, these are the core capabilities behind every Floraxen Labs deployment.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {collaborationTracks.map((track) => (
                <div key={track.title} className="bg-surface-secondary/60 border border-border rounded-3xl p-8">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5">
                    <track.icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-heading mb-3">{track.title}</h3>
                  <p className="text-sm text-body leading-relaxed">{track.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface-secondary border border-border rounded-3xl p-8 sm:p-12 text-center max-w-4xl mx-auto">
            <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <Send className="w-8 h-8 text-primary" aria-hidden="true" />
            </div>
            <h2 className="text-3xl font-bold text-heading mb-4">Introduce Yourself Anytime</h2>
            <p className="text-lg text-body mb-8 max-w-2xl mx-auto">
              While we do not have fixed scheduled openings posted right now, we actively review portfolios, GitHub profiles, and automation demos year-round.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <a
                href="mailto:floraxen27@gmail.com?subject=General%20Application%20%E2%80%94%20Floraxen%20Labs"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.39)]"
              >
                Send General Application
              </a>
              <Link
                to="/about"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-surface hover:bg-white text-heading border border-border px-8 py-4 rounded-full text-lg font-semibold transition-all"
              >
                Learn About Us
              </Link>
            </div>
          </div>

        </div>
      </section>
    </>
  );
}
