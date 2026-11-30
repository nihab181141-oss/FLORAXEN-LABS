import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Bot, CheckCircle2, MessageSquare, Zap } from 'lucide-react';
import WaveDivider from '@/components/ui/WaveDivider';

export default function Hero() {
  return (
    <section className="relative pt-24 pb-16 sm:pt-32 sm:pb-24 lg:pt-44 lg:pb-36 overflow-hidden wave-mesh">
      {/* Ambient floating gradient blobs */}
      <div aria-hidden="true" className="hidden md:block absolute top-1/4 left-0 w-96 h-96 bg-primary/10 rounded-full blur-[128px] -z-10 animate-float-slow" />
      <div aria-hidden="true" className="hidden md:block absolute bottom-0 right-0 w-[500px] h-[500px] bg-violet/10 rounded-full blur-[128px] -z-10 animate-float-slow" />
      <div aria-hidden="true" className="hidden md:block absolute top-0 right-1/4 w-72 h-72 bg-accent/10 rounded-full blur-[100px] -z-10 animate-float" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">

          {/* Left Content — paints immediately for optimal mobile/desktop LCP */}
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary text-xs sm:text-sm font-semibold mb-5">
              AI Automation &amp; Digital Systems Studio
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-heading leading-[1.12] sm:leading-[1.08] tracking-tight mb-6 [text-wrap:balance]">
              <span className="block">Automate Your Business.</span>
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary via-violet to-sky-600 bg-[length:200%_auto] animate-gradient-x">
                Grow While You Sleep.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-body mb-8 leading-relaxed max-w-xl">
              From AI-powered business automation to social media workflows and modern, affordable websites — Floraxen Labs builds the digital backbone that lets your business run itself, without the enterprise price tag.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/book"
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.35)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.3)] hover:-translate-y-0.5"
              >
                Book Consultation
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <a
                href="#services"
                className="inline-flex items-center justify-center gap-2 bg-surface hover:bg-surface-secondary text-heading border border-border px-8 py-4 rounded-full text-lg font-semibold transition-all hover:border-gray-300"
              >
                Explore Services
              </a>
            </div>
          </div>

          {/* Right Content - Interactive Mockup */}
          <div className="relative lg:h-[560px] flex items-center justify-center px-2 sm:px-6 lg:px-0">
            <div className="relative w-full max-w-lg min-h-[340px] sm:aspect-square lg:aspect-auto lg:h-[480px]">

              {/* Dashboard Base */}
              <div className="absolute inset-0 glass rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-border overflow-hidden">
                <div aria-hidden="true" className="h-12 border-b border-border/50 flex items-center px-6 gap-2 bg-surface-secondary">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-blue-400" />
                </div>
                <div aria-hidden="true" className="p-6">
                  <div className="h-4 w-32 bg-gray-100 rounded mb-8" />
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-surface-secondary flex items-center justify-center">
                          <div className="w-5 h-5 bg-gray-200 rounded-sm" />
                        </div>
                        <div className="flex-1">
                          <div className="h-2 w-24 bg-gray-100 rounded mb-2" />
                          <div className="h-2 w-full max-w-[200px] bg-surface-secondary rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating Cards — constrained safely within viewport on small mobile */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-3 left-1 sm:-top-5 sm:-left-6 lg:-left-10 glass rounded-2xl p-2.5 sm:p-4 flex items-center gap-2.5 sm:gap-4"
              >
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Bot className="w-4 h-4 sm:w-6 sm:h-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-heading whitespace-nowrap">AI Agent Active</p>
                  <p className="text-[11px] sm:text-xs text-body whitespace-nowrap">Monitoring inquiries...</p>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                className="absolute top-20 sm:top-28 right-1 sm:-right-6 lg:-right-10 glass rounded-2xl p-2.5 sm:p-4 flex items-center gap-2.5 sm:gap-4"
              >
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                  <MessageSquare className="w-4 h-4 sm:w-6 sm:h-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-heading whitespace-nowrap">WhatsApp Reply</p>
                  <p className="text-[11px] sm:text-xs text-body whitespace-nowrap">Sent instantly</p>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                className="absolute bottom-14 sm:bottom-20 left-1 sm:-left-6 lg:-left-10 glass rounded-2xl p-2.5 sm:p-4 flex items-center gap-2.5 sm:gap-4"
              >
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-orange-50 flex items-center justify-center text-mint shrink-0">
                  <Zap className="w-4 h-4 sm:w-6 sm:h-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-heading whitespace-nowrap">Lead Captured</p>
                  <p className="text-[11px] sm:text-xs text-body whitespace-nowrap">CRM Updated</p>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 9, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
                className="absolute -bottom-4 right-1 sm:-bottom-6 sm:-right-4 glass rounded-2xl p-2.5 sm:p-4 flex items-center gap-2.5 sm:gap-4"
              >
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <CheckCircle2 className="w-4 h-4 sm:w-6 sm:h-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-heading whitespace-nowrap">Booking Confirmed</p>
                  <p className="text-[11px] sm:text-xs text-body whitespace-nowrap">Added to Calendar</p>
                </div>
              </motion.div>

            </div>
          </div>

        </div>
      </div>

      <WaveDivider fill="#FDF8F3" className="absolute bottom-0 left-0" />
    </section>
  );
}
