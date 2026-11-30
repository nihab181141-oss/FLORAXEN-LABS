import { motion } from 'motion/react';
import { ArrowRight, Bot, CheckCircle2, Mail, MessageSquare, Zap } from 'lucide-react';
import WaveDivider from '@/components/ui/WaveDivider';

const HEADLINE_LINE_1 = "Automate Your Business.";
const HEADLINE_LINE_2 = "Grow While You Sleep.";

function AnimatedHeadline() {
  // Render word-by-word (not letter-by-letter across the whole line) so that
  // individual words never get split mid-word, but the browser can still
  // wrap between words on narrow screens. A real space (not \u00A0) sits
  // between word spans so mobile text wrapping works correctly.
  const renderWords = (text: string, startDelay: number) => {
    const words = text.split(" ");
    let letterIndex = 0;
    return words.map((word, wIdx) => {
      const wordSpan = (
        <span key={`word-${wIdx}`} className="inline-block whitespace-nowrap">
          {word.split("").map((char, i) => {
            const delay = startDelay + letterIndex * 0.02;
            letterIndex++;
            return (
              <motion.span
                key={`${char}-${i}`}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay, ease: "easeOut" }}
                className="inline-block"
              >
                {char}
              </motion.span>
            );
          })}
        </span>
      );
      letterIndex++; // account for the space between words
      return wIdx < words.length - 1 ? <span key={`pair-${wIdx}`}>{wordSpan} </span> : wordSpan;
    });
  };

  return (
    <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-heading leading-[1.15] sm:leading-[1.1] tracking-tight mb-6 [text-wrap:balance]">
      <span className="block">{renderWords(HEADLINE_LINE_1, 0)}</span>
      <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary via-violet to-accent bg-[length:200%_auto] animate-gradient-x">
        {renderWords(HEADLINE_LINE_2, 0.5)}
      </span>
    </h1>
  );
}

export default function Hero() {
  return (
    <section className="relative pt-28 pb-16 sm:pt-32 sm:pb-24 lg:pt-48 lg:pb-40 overflow-hidden wave-mesh">
      {/* Ambient floating gradient blobs */}
      <div className="absolute top-1/4 left-0 w-96 h-96 bg-primary/10 rounded-full blur-[128px] -z-10 animate-float-slow" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-violet/10 rounded-full blur-[128px] -z-10 animate-float-slow" />
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-accent/10 rounded-full blur-[100px] -z-10 animate-float" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          
          {/* Left Content */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <AnimatedHeadline />
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1 }}
              className="text-base sm:text-lg text-body mb-8 leading-relaxed max-w-xl">
              From AI-powered business automation to social media workflows and modern, affordable websites — Floraxen Labs builds the digital backbone that lets your business run itself, without the enterprise price tag.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.15 }}
              className="flex flex-col sm:flex-row gap-4">
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-full text-lg font-semibold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.35)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.3)] hover:-translate-y-0.5"
              >
                Book Consultation
                <ArrowRight className="w-5 h-5" />
              </a>
              <a
                href="#services"
                className="inline-flex items-center justify-center gap-2 bg-surface hover:bg-surface-secondary text-heading border border-border px-8 py-4 rounded-full text-lg font-semibold transition-all hover:border-gray-300"
              >
                Explore Services
              </a>
            </motion.div>
          </motion.div>

          {/* Right Content - Interactive Mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative lg:h-[600px] flex items-center justify-center"
          >
            <div className="relative w-full max-w-lg aspect-square lg:aspect-auto lg:h-[500px]">
              
              {/* Dashboard Base */}
              <div className="absolute inset-0 glass rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] border border-border overflow-hidden">
                <div className="h-12 border-b   flex items-center px-6 gap-2 bg-surface-secondary">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-blue-400" />
                </div>
                <div className="p-6">
                  <div className="h-4 w-32 bg-gray-100 rounded mb-8" />
                  <div className="space-y-4">
                    {[1,2,3].map((i) => (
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

              {/* Floating Cards */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-4 -left-3 sm:-top-6 sm:-left-8 lg:-left-12 glass rounded-2xl p-2.5 sm:p-4 flex items-center gap-2.5 sm:gap-4"
              >
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Bot className="w-4.5 h-4.5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-heading whitespace-nowrap">AI Agent Active</p>
                  <p className="text-[10px] sm:text-xs text-body whitespace-nowrap">Monitoring inquiries...</p>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute top-24 sm:top-32 -right-3 sm:-right-8 lg:-right-12 glass rounded-2xl p-2.5 sm:p-4 flex items-center gap-2.5 sm:gap-4"
              >
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
                  <MessageSquare className="w-4.5 h-4.5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-heading whitespace-nowrap">WhatsApp Reply</p>
                  <p className="text-[10px] sm:text-xs text-body whitespace-nowrap">Sent instantly</p>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="absolute bottom-16 sm:bottom-20 -left-2 sm:-left-6 lg:-left-10 glass rounded-2xl p-2.5 sm:p-4 flex items-center gap-2.5 sm:gap-4"
              >
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent shrink-0">
                  <Zap className="w-4.5 h-4.5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-heading whitespace-nowrap">Lead Captured</p>
                  <p className="text-[10px] sm:text-xs text-body whitespace-nowrap">CRM Updated</p>
                </div>
              </motion.div>
              
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                className="absolute -bottom-5 sm:-bottom-8 right-0 lg:-right-4 glass rounded-2xl p-2.5 sm:p-4 flex items-center gap-2.5 sm:gap-4"
              >
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <CheckCircle2 className="w-4.5 h-4.5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-heading whitespace-nowrap">Booking Confirmed</p>
                  <p className="text-[10px] sm:text-xs text-body whitespace-nowrap">Added to Calendar</p>
                </div>
              </motion.div>

            </div>
          </motion.div>

        </div>
      </div>

      <WaveDivider fill="#FDF8F3" className="absolute bottom-0 left-0" />
    </section>
  );
}
