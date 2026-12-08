import Seo from '@/components/Seo';
import Breadcrumbs from '@/components/Breadcrumbs';
import { motion } from 'motion/react';
import { Heart, Users, GraduationCap, MapPin, Send, Code2, Bot, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import FinalCTA from '@/components/home/FinalCTA';

const benefits = [
  { icon: Heart, title: 'Health & Wellness', desc: 'Comprehensive global health coverage for you and your family.', bg: 'bg-[#E0F2FE]', iconCls: 'bg-[#0284C7] text-white' },
  { icon: MapPin, title: 'Work From Anywhere', desc: 'Remote-first studio built for calm asynchronous focus across time zones.', bg: 'bg-[#ECFCCB]', iconCls: 'bg-[#075985] text-[#CEFB3D]' },
  { icon: GraduationCap, title: 'Learning Budget', desc: 'Annual stipend for AI engineering courses, research, and conferences.', bg: 'bg-white', iconCls: 'bg-[#0284C7] text-white' },
  { icon: Users, title: 'Deep Ownership', desc: 'Small autonomous engineering pods shipping production systems with founders.', bg: 'bg-[#F0F9FF]', iconCls: 'bg-[#075985] text-[#CEFB3D]' },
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

      <section className="relative pt-24 pb-11 sm:pt-28 sm:pb-14 overflow-hidden sky-hero-compact text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Breadcrumbs items={[{ label: 'Careers' }]} light className="mb-4" />
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <h1 className="font-sugo text-4xl sm:text-5xl lg:text-6xl font-black uppercase leading-[0.9] tracking-tight mb-4 [text-wrap:balance] text-white">
              Join the AI{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">engineering studio</span>
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-sky-50/95 leading-relaxed max-w-2xl mx-auto">
              Help us build the practical AI automation systems and high-converting websites that power modern growing businesses worldwide.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-[#FFFFFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-9 max-w-3xl mx-auto">
            <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9] mb-2">
              Our Culture &amp;{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">benefits</span>
            </h2>
            <p className="text-sm sm:text-base text-body">
              We empower engineers and builders to ship reliable client outcomes without unnecessary bureaucracy.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-14 sm:mb-16">
            {benefits.map((benefit, idx) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className={`bento-tile p-6 text-center ${benefit.bg}`}
              >
                <div className={`w-11 h-11 rounded-2xl mx-auto flex items-center justify-center mb-4 ${benefit.iconCls}`}>
                  <benefit.icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-krisha text-xl text-heading tracking-wide mb-2">{benefit.title}</h3>
                <p className="text-sm text-body leading-relaxed">{benefit.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="mb-14 sm:mb-16">
            <div className="text-center mb-9 max-w-2xl mx-auto">
              <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.9] mb-2">
                Disciplines We{' '}
                <span className="font-kage lowercase italic text-[#0284C7]">collaborate with</span>
              </h2>
              <p className="text-sm sm:text-base text-body">
                Whether full-time or project-based, these are the core capabilities behind every Floraxen Labs deployment.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {collaborationTracks.map((track) => (
                <div key={track.title} className="bento-tile bg-[#F4F9FD] p-6 sm:p-7">
                  <div className="w-11 h-11 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center mb-4">
                    <track.icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-krisha text-xl sm:text-2xl text-heading tracking-wide mb-2">{track.title}</h3>
                  <p className="text-sm text-body leading-relaxed">{track.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-[#075985] text-white p-7 sm:p-11 text-center max-w-4xl mx-auto shadow-[0_14px_32px_rgba(30,73,99,0.16)]">
            <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Send className="w-6 h-6 text-[#CEFB3D]" aria-hidden="true" />
            </div>
            <h2 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-white leading-[0.95] mb-3">
              Introduce Yourself{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">anytime</span>
            </h2>
            <p className="text-sm sm:text-base text-sky-100/90 mb-7 max-w-2xl mx-auto leading-relaxed">
              While we do not have fixed scheduled openings posted right now, we actively review portfolios, GitHub profiles, and automation demos year-round.
            </p>
            <div className="flex flex-wrap justify-center items-center gap-3">
              <a
                href="mailto:floraxenlabs@gmail.com?subject=General%20Application%20%E2%80%94%20Floraxen%20Labs"
                className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold transition-all shadow-md whitespace-nowrap min-h-[44px]"
              >
                <span>Send General Application</span>
                <span className="w-7 h-7 rounded-full bg-[#075985] text-white flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
              <Link
                to="/about"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-sky-50 text-[#000000] px-5 py-2.5 rounded-full text-sm font-extrabold transition-all whitespace-nowrap min-h-[44px]"
              >
                Learn About Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FinalCTA />
    </>
  );
}
