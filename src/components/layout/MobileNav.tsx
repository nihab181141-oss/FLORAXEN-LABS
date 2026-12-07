import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { ArrowRight, Facebook, Mail, Instagram, MessageSquare, X } from 'lucide-react';
import Logo from '../Logo';

const CONTACT_EMAIL = 'floraxen27@gmail.com';

const mainLinks = [
  { name: 'Home', href: '/' },
  { name: 'Services', href: '/services' },
  { name: 'Solutions', href: '/solutions' },
  { name: 'Industries', href: '/industries' },
  { name: 'Pricing', href: '/pricing' },
  { name: 'Portfolio', href: '/portfolio' },
  { name: 'About', href: '/about' },
  { name: 'Founder', href: '/founder' },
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
      isComingSoon: false,
      isMailto: false,
    },
    {
      name: 'Email Us',
      icon: Mail,
      link: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Contact Floraxen Labs')}`,
      color: 'text-primary',
      isComingSoon: false,
      isMailto: true,
    },
    {
      name: 'Instagram',
      icon: Instagram,
      link: 'https://www.instagram.com/floraxenlabs/',
      color: 'text-[#E1306C]',
      isComingSoon: false,
      isMailto: false,
    },
    {
      name: 'WhatsApp',
      icon: MessageSquare,
      message: 'Official WhatsApp support is coming soon.',
      color: 'text-emerald-700',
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
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-[#FFFFFF] lg:hidden overflow-y-auto pt-4 pb-8"
          >
            <div className="flex flex-col px-5 max-w-lg mx-auto">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-200/90">
                <Link to="/" onClick={onClose} className="inline-flex items-center" aria-label="Floraxen Labs Home">
                  <Logo className="w-8 h-8" />
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full bg-slate-100 text-heading hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav aria-label="Mobile" className="grid grid-cols-2 gap-2.5 mb-6">
                {mainLinks.map((item) => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={onClose}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'min-h-[46px] px-4 py-2.5 rounded-2xl flex items-center font-semibold text-sm transition-colors border',
                        isActive
                          ? 'bg-[#0284C7] border-[#0284C7] text-white'
                          : 'bg-white border-slate-200/90 text-heading hover:border-[#38BDF8]'
                      )}
                    >
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              <div className="space-y-3 mb-7">
                <Link
                  to="/book"
                  onClick={onClose}
                  className="w-full min-h-[48px] flex items-center justify-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading px-6 py-3.5 rounded-full font-extrabold text-sm shadow-sm transition-all"
                >
                  <span>Book Free Consultation</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/audit"
                  onClick={onClose}
                  className="w-full min-h-[48px] flex items-center justify-center bg-[#E0F2FE] text-heading border border-sky-200 px-6 py-3.5 rounded-full font-bold text-sm hover:bg-[#BAE6FD] transition-all"
                >
                  Request Free AI Audit
                </Link>
              </div>

              <div className="pt-5 border-t border-slate-200/90">
                <div className="flex items-center justify-center gap-3.5">
                  {socials.map((social) => {
                    const Icon = social.icon;
                    if (social.isComingSoon) {
                      return (
                        <button
                          key={social.name}
                          type="button"
                          onClick={() => setModalContent(social.message || '')}
                          className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center hover:bg-sky-50 transition-colors cursor-pointer"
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
                        className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center hover:bg-sky-50 transition-colors"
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
              className="absolute inset-0 bg-sky-950/40 backdrop-blur-sm"
              onClick={() => setModalContent(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="bg-white rounded-3xl p-7 max-w-sm w-full relative z-10 shadow-xl border border-slate-200"
            >
              <button
                type="button"
                onClick={() => setModalContent(null)}
                aria-label="Close modal"
                className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 text-heading hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-12 h-12 rounded-2xl bg-sky-50 text-primary flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="font-krisha text-2xl tracking-wide text-heading mb-2">Coming Soon</h3>
              <p className="text-body text-sm leading-relaxed">{modalContent}</p>

              <button
                type="button"
                onClick={() => setModalContent(null)}
                className="mt-6 w-full py-3 bg-primary hover:bg-primary-hover text-white rounded-full font-semibold text-sm transition-colors cursor-pointer"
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
