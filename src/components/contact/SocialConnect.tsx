import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Facebook, Mail, Instagram, MessageSquare, ArrowUpRight, X } from 'lucide-react';

const CONTACT_EMAIL = 'floraxen27@gmail.com';

export default function SocialConnect() {
  const [modalContent, setModalContent] = useState<string | null>(null);

  useEffect(() => {
    if (!modalContent) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalContent(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalContent]);

  const socials = [
    {
      title: 'Email Us',
      description: 'Reach the Floraxen Labs team directly — we typically reply within 24 hours.',
      icon: Mail,
      link: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Contact Floraxen Labs')}`,
      isMailto: true,
      cardStyle: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-sky-400/40 text-white',
      iconBox: 'bg-white/20 text-[#CEFB3D]',
      isComingSoon: false,
    },
    {
      title: 'Facebook',
      description: 'Follow Floraxen Labs for AI updates, automation insights, and announcements.',
      icon: Facebook,
      link: 'https://www.facebook.com/floraxenlabs',
      isMailto: false,
      cardStyle: 'bg-white border-sky-100 text-[#000000]',
      iconBox: 'bg-blue-50 text-[#1877F2]',
      isComingSoon: false,
    },
    {
      title: 'Instagram',
      description: 'Follow Floraxen Labs for AI content and behind-the-scenes builds.',
      icon: Instagram,
      link: 'https://www.instagram.com/floraxenlabs/',
      isMailto: false,
      cardStyle: 'bg-[#ECFCCB] border-lime-300/70 text-[#000000]',
      iconBox: 'bg-white text-[#E1306C]',
      isComingSoon: false,
    },
    {
      title: 'WhatsApp',
      description: 'Direct WhatsApp concierge for fast project questions.',
      icon: MessageSquare,
      modalMessage: 'Official WhatsApp support is coming soon.',
      isMailto: false,
      cardStyle: 'bg-[#075985] border-sky-800/40 text-white',
      iconBox: 'bg-white/15 text-[#CEFB3D]',
      isComingSoon: true,
    },
  ];

  return (
    <section className="py-12 sm:py-16 bg-surface relative overflow-hidden border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-9">
          <p className="font-ethno text-[11px] uppercase tracking-[0.2em] text-primary mb-2">
            Channels
          </p>
          <h2 className="font-sugo text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-heading mb-2">
            Connect With <span className="font-kage text-primary">Floraxen Labs</span>
          </h2>
          <p className="text-base text-body max-w-2xl mx-auto">
            Stay connected with our engineering studio and product releases across channels.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {socials.map((social, idx) => {
            const Icon = social.icon;
            const isLightText = social.cardStyle.includes('text-white');

            const CardContent = (
              <>
                <div className="flex items-start justify-between mb-5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${social.iconBox}`}>
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  {!social.isComingSoon ? (
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        isLightText
                          ? 'bg-white/15 text-white group-hover:bg-[#CEFB3D] group-hover:text-[#000000]'
                          : 'bg-sky-50 text-heading group-hover:bg-[#0284C7] group-hover:text-white'
                      }`}
                    >
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                  ) : (
                    <span className="font-ethno text-[10px] uppercase tracking-wider text-[#CEFB3D]">
                      Coming Soon
                    </span>
                  )}
                </div>

                <h3 className="font-motor text-xl font-bold mb-2">{social.title}</h3>
                <p className={`text-sm leading-relaxed ${isLightText ? 'text-sky-100/90' : 'text-body'}`}>
                  {social.description}
                </p>
              </>
            );

            const cardClasses = `group block text-left w-full h-full border rounded-3xl p-6 shadow-sm bento-tile cursor-pointer ${social.cardStyle}`;

            if (!social.isComingSoon && social.link) {
              return (
                <motion.a
                  key={social.title}
                  href={social.link}
                  {...(social.isMailto ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className={cardClasses}
                >
                  {CardContent}
                </motion.a>
              );
            }

            return (
              <motion.button
                type="button"
                key={social.title}
                onClick={() => setModalContent(social.modalMessage || '')}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className={cardClasses}
              >
                {CardContent}
              </motion.button>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {modalContent && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="social-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center px-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-sky-950/40 backdrop-blur-sm"
              onClick={() => setModalContent(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="bg-white rounded-3xl p-7 max-w-sm w-full relative z-10 shadow-2xl border border-sky-100"
            >
              <button
                type="button"
                onClick={() => setModalContent(null)}
                aria-label="Close announcement dialog"
                className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full bg-sky-50 text-body hover:text-heading hover:bg-sky-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="w-12 h-12 rounded-2xl bg-sky-100 text-[#0284C7] flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 id="social-modal-title" className="font-motor text-xl font-bold text-heading mb-2">
                Coming Soon
              </h3>
              <p className="text-body text-sm leading-relaxed">{modalContent}</p>

              <button
                type="button"
                onClick={() => setModalContent(null)}
                className="mt-6 w-full py-3 bg-[#0284C7] hover:bg-[#075985] text-white rounded-full font-motor text-xs tracking-wide transition-colors cursor-pointer"
              >
                Got it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
