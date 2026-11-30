import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Facebook, Mail, Instagram, MessageSquare, X } from 'lucide-react';

const CONTACT_EMAIL = 'floraxen27@gmail.com';

const mainLinks = [
  { name: 'Home', href: '/' },
  { name: 'Services', href: '/services' },
  { name: 'Solutions', href: '/solutions' },
  { name: 'Industries', href: '/industries' },
  { name: 'Pricing', href: '/pricing' },
  { name: 'Portfolio', href: '/portfolio' },
  { name: 'About', href: '/about' },
  { name: 'Meet the Founder', href: '/founder' },
  { name: 'Blog', href: '/blog' },
  { name: 'Contact', href: '/contact' },
];

export default function MobileNav({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const location = useLocation();
  const [modalContent, setModalContent] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen && !modalContent) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (modalContent) setModalContent(null);
        else onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, modalContent, onClose]);

  const socials = [
    {
      name: 'Facebook',
      icon: Facebook,
      link: 'https://www.facebook.com/floraxenlabs',
      color: 'text-[#1877F2]',
      bgHover: 'hover:bg-blue-50',
      isComingSoon: false,
      isMailto: false,
    },
    {
      name: 'Email Us',
      icon: Mail,
      link: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Contact Floraxen Labs')}`,
      color: 'text-primary',
      bgHover: 'hover:bg-primary/5',
      isComingSoon: false,
      isMailto: true,
    },
    {
      name: 'Instagram',
      icon: Instagram,
      link: 'https://www.instagram.com/floraxenlabs/',
      color: 'text-[#E1306C]',
      bgHover: 'hover:bg-pink-50',
      isComingSoon: false,
      isMailto: false,
    },
    {
      name: 'WhatsApp',
      icon: MessageSquare,
      message: 'Official WhatsApp support is coming soon.',
      color: 'text-[#15803D]',
      bgHover: 'hover:bg-green-50',
      isComingSoon: true,
      isMailto: false,
    },
  ];

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 bg-bg/98 backdrop-blur-xl lg:hidden overflow-y-auto pt-6 pb-10"
          >
            <div className="flex flex-col px-6 space-y-1 max-w-md mx-auto">
              <div className="flex items-center justify-between pb-4 mb-2 border-b border-border/60">
                <span className="font-bold text-lg text-heading">Menu</span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full bg-surface border border-border text-heading"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav aria-label="Mobile" className="flex flex-col space-y-1">
                {mainLinks.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={onClose}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'w-full py-3.5 px-5 rounded-2xl text-left font-semibold text-base transition-colors',
                        isActive
                          ? 'text-primary bg-primary/8'
                          : 'text-heading hover:bg-surface-secondary'
                      )}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              <div className="pt-6 pb-4 flex flex-col gap-3">
                <Link
                  to="/book"
                  onClick={onClose}
                  className="w-full text-center bg-primary hover:bg-primary-hover text-white px-6 py-4 rounded-2xl font-bold shadow-[0_4px_14px_0_rgba(59,91,255,0.35)] transition-all"
                >
                  Book Free Consultation
                </Link>

                <Link
                  to="/audit"
                  onClick={onClose}
                  className="w-full text-center bg-surface text-heading border border-border px-6 py-4 rounded-2xl font-bold hover:bg-surface-secondary transition-all shadow-sm"
                >
                  Get Free AI Audit
                </Link>
              </div>

              <div className="pt-6 border-t border-border/50">
                <div className="flex items-center justify-center gap-4">
                  {socials.map((social) => {
                    const Icon = social.icon;
                    if (social.isComingSoon) {
                      return (
                        <button
                          key={social.name}
                          type="button"
                          onClick={() => setModalContent(social.message || '')}
                          className={cn(
                            'w-12 h-12 rounded-full bg-surface border border-border flex items-center justify-center shadow-sm transition-all group',
                            social.bgHover
                          )}
                          aria-label={social.name}
                        >
                          <Icon className={cn('w-5 h-5', social.color)} />
                        </button>
                      );
                    }
                    return (
                      <a
                        key={social.name}
                        href={social.link}
                        {...(social.isMailto ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                        className={cn(
                          'w-12 h-12 rounded-full bg-surface border border-border flex items-center justify-center shadow-sm transition-all group',
                          social.bgHover
                        )}
                        aria-label={social.name}
                      >
                        <Icon className={cn('w-5 h-5', social.color)} />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modalContent && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center px-4" role="dialog" aria-modal="true" aria-label="WhatsApp Support Status">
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
              className="bg-surface rounded-[24px] p-8 max-w-sm w-full relative z-10 shadow-2xl border border-border"
            >
              <button
                type="button"
                onClick={() => setModalContent(null)}
                aria-label="Close modal"
                className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-surface-secondary text-heading hover:bg-gray-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-12 h-12 rounded-full bg-blue-50 text-primary flex items-center justify-center mb-6">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-heading mb-3">Coming Soon</h3>
              <p className="text-body leading-relaxed">{modalContent}</p>

              <button
                type="button"
                onClick={() => setModalContent(null)}
                className="mt-8 w-full py-4 bg-primary hover:bg-primary-hover text-white rounded-2xl font-semibold transition-all"
              >
                Got it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
