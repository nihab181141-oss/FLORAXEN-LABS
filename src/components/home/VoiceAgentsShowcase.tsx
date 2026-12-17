import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, CalendarCheck, Database, PhoneCall, ShieldCheck } from 'lucide-react';
import VoiceWaveformVisualizer from '@/components/voice-agents/VoiceWaveformVisualizer';

const KEY_CAPABILITIES = [
  {
    icon: PhoneCall,
    title: '24/7 AI Call Answering',
    desc: 'Every incoming call is answered immediately with natural, responsive speech day and night.',
    surface: 'bg-[#F4F9FD] border-sky-200/80',
    iconCls: 'bg-[#0284C7] text-white',
  },
  {
    icon: CalendarCheck,
    title: 'Appointments & Reservations',
    desc: 'Handles bookings, rescheduling, table or room reservations, and qualification around your schedule.',
    surface: 'bg-[#ECFCCB] border-lime-300/80',
    iconCls: 'bg-[#075985] text-[#CEFB3D]',
  },
  {
    icon: Database,
    title: 'CRM Sync & Human Transfer',
    desc: 'Logs structured call outcomes to your CRM and seamlessly routes urgent calls to human staff.',
    surface: 'bg-white border-slate-200/90',
    iconCls: 'bg-[#E0F2FE] text-[#0284C7]',
  },
];

export default function VoiceAgentsShowcase() {
  return (
    <section
      id="voice-agents-showcase"
      className="py-14 sm:py-20 bg-[#FFFFFF] border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy & 3 Key Capabilities */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-6 min-w-0"
          >
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
              Voice Agents · Custom Voice Automation
            </p>
            <h2 className="font-sugo text-4xl sm:text-5xl lg:text-[3.5rem] font-black uppercase text-heading leading-[0.98] sm:leading-[0.94] mb-4 [text-wrap:balance]">
              Meet Your Business&apos;s{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">new voice.</span>
            </h2>
            <p className="text-base sm:text-lg text-heading font-semibold leading-relaxed mb-3">
              Intelligent AI voice agents that answer calls, assist customers and automate business conversations — 24/7.
            </p>
            <p className="text-sm sm:text-base text-body leading-relaxed mb-5">
              Floraxen Labs builds custom AI voice infrastructure tailored around your workflows across hospitality, healthcare, real estate, e-commerce, and professional services — never locked to one industry.
            </p>

            <div className="mb-6 rounded-2xl bg-[#075985] border border-sky-700/40 px-4 py-3.5 sm:px-5 sm:py-4 text-white shadow-sm">
              <p className="font-sugo text-lg sm:text-xl lg:text-2xl font-black uppercase tracking-wide text-[#CEFB3D] leading-tight mb-1 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Built Exclusively for Serious Clients &amp; Business Owners</span>
              </p>
              <p className="text-xs sm:text-sm text-sky-100/95 leading-relaxed">
                This is a powerful production AI system built strictly for committed business owners and serious leadership teams ready for custom deployment.
              </p>
            </div>

            <div className="space-y-3.5 mb-7">
              {KEY_CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className={`rounded-2xl border p-4 flex items-start gap-3.5 ${cap.surface}`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${cap.iconCls}`}
                    >
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-krisha text-lg sm:text-xl tracking-wide text-heading leading-tight mb-0.5">
                        {cap.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-body leading-relaxed">{cap.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <Link
                to="/voice-agents"
                className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-sm hover:-translate-y-0.5 transition-all min-h-[46px]"
              >
                <span>Explore Voice Agents</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
              <Link
                to="/voice-agents#voice-consultation"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-slate-300 bg-white hover:border-[#0284C7] hover:bg-[#F4F9FD] text-heading text-sm font-bold transition-colors min-h-[46px]"
              >
                <span>Book Strategy Meeting</span>
              </Link>
            </div>
          </motion.div>

          {/* Right Live Voice Flow Preview */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="lg:col-span-6 min-w-0"
          >
            <VoiceWaveformVisualizer compact darkSurface />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
