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
      glow: 'group-hover:shadow-[0_8px_30px_rgba(59,91,255,0.2)] group-hover:border-primary/30 group-hover:bg-primary/5',
      iconColor: 'text-primary',
      isComingSoon: false,
    },
    {
      title: 'Facebook',
      description: 'Follow Floraxen Labs for AI updates, automation insights, company news and announcements.',
      icon: Facebook,
      link: 'https://www.facebook.com/floraxenlabs',
      isMailto: false,
      glow: 'group-hover:shadow-[0_8px_30px_rgba(24,119,242,0.2)] group-hover:border-blue-200 group-hover:bg-blue-50/50',
      iconColor: 'text-[#1877F2]',
      isComingSoon: false,
    },
    {
      title: 'Instagram',
      description: 'Follow Floraxen Labs for AI content and behind-the-scenes updates.',
      icon: Instagram,
      link: 'https://www.instagram.com/floraxenlabs/',
      isMailto: false,
      glow: 'group-hover:shadow-[0_8px_30px_rgba(225,48,108,0.2)] group-hover:border-pink-200 group-hover:bg-pink-50/50',
      iconColor: 'text-[#E1306C]',
      isComingSoon: false,
    },
    {
      title: 'WhatsApp',
      description: 'Chat instantly with our automation experts.',
      icon: MessageSquare,
      modalMessage: 'Official WhatsApp support is coming soon.',
      isMailto: false,
      glow: 'group-hover:shadow-[0_8px_30px_rgba(37,211,102,0.2)] group-hover:border-green-200 group-hover:bg-green-50/50',
      iconColor: 'text-[#15803D]',
      isComingSoon: true,
    },
  ];

  return (
    <section className="py-24 bg-surface-secondary relative overflow-hidden border-t border-border">
      <div aria-hidden="true" className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-[500px] bg-primary/5 blur-[120px] rounded-full -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-heading mb-4">Connect With Floraxen Labs</h2>
          <p className="text-lg text-body max-w-2xl mx-auto">Join our community and stay updated with the latest in AI automation.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {socials.map((social, idx) => {
            const Icon = social.icon;

            const CardContent = (
              <>
                <div className="flex items-start justify-between mb-6">
                  <div className={`w-14 h-14 rounded-2xl bg-surface border border-border shadow-sm flex items-center justify-center ${social.iconColor} group-hover:scale-110 transition-transform duration-500`}>
                    <Icon className="w-7 h-7" aria-hidden="true" />
                  </div>
                  {!social.isComingSoon ? (
                    <div className="w-8 h-8 rounded-full bg-surface-secondary flex items-center justify-center text-body group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </div>
                  ) : (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-heading bg-surface-secondary px-2.5 py-1 rounded-full border border-border">
                      Coming Soon
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold text-heading mb-3">{social.title}</h3>
                <p className="text-body text-sm leading-relaxed">{social.description}</p>
              </>
            );

            const cardClasses = `group relative block text-left w-full h-full bg-surface/90 md:backdrop-blur-md border border-border rounded-[24px] p-8 transition-all duration-500 hover:-translate-y-2 cursor-pointer overflow-hidden ${social.glow}`;

            if (!social.isComingSoon && social.link) {
              return (
                <motion.a
                  key={idx}
                  href={social.link}
                  {...(social.isMailto ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className={cardClasses}
                >
                  {CardContent}
                </motion.a>
              );
            }

            return (
              <motion.button
                type="button"
                key={idx}
                onClick={() => setModalContent(social.modalMessage || '')}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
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
              className="absolute inset-0 bg-heading/40 backdrop-blur-sm"
              onClick={() => setModalContent(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-surface rounded-3xl p-8 max-w-sm w-full relative z-10 shadow-2xl border border-border"
            >
              <button
                type="button"
                onClick={() => setModalContent(null)}
                aria-label="Close announcement dialog"
                className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-surface-secondary text-body hover:text-heading hover:bg-gray-200 transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="w-12 h-12 rounded-full bg-blue-50 text-primary flex items-center justify-center mb-6">
                <MessageSquare className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 id="social-modal-title" className="text-xl font-bold text-heading mb-3">Coming Soon</h3>
              <p className="text-body leading-relaxed">{modalContent}</p>

              <button
                type="button"
                onClick={() => setModalContent(null)}
                className="mt-8 w-full py-3 bg-primary hover:bg-primary-hover text-white rounded-xl font-semibold transition-colors"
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
