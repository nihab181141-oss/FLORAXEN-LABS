import { motion, AnimatePresence } from 'motion/react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Facebook, Mail, Instagram, MessageSquare } from 'lucide-react';
import { useState } from 'react';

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
  { name: 'Contact', href: '/contact' },
];

export default function MobileNav({
  isOpen,
  onClose
}: {
  isOpen: boolean;
  onClose: () => void
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [modalContent, setModalContent] = useState<string | null>(null);

  const handleLinkClick = (href: string) => {
    navigate(href);
    onClose();
  };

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
      link: 'https://www.instagram.com/floraxenlabs?igsi=Y3FhNWFyNWpydms1',
      color: 'text-[#E1306C]',
      bgHover: 'hover:bg-pink-50',
      isComingSoon: false,
      isMailto: false,
    },
    {
      name: 'WhatsApp',
      icon: MessageSquare,
      message: 'Official WhatsApp support is coming soon.',
      color: 'text-[#25D366]',
      bgHover: 'hover:bg-green-50',
      isComingSoon: true,
      isMailto: false,
    }
  ];

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 pt-[90px] bg-bg/95 backdrop-blur-2xl lg:hidden overflow-y-auto pb-10"
          >
            <div className="flex flex-col px-6 space-y-1 max-w-md mx-auto">
              {mainLinks.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.name}
                    onClick={() => handleLinkClick(item.href)}
                    className={cn(
                      "w-full py-4 px-5 rounded-2xl text-left font-semibold text-lg transition-all duration-300",
                      isActive 
                        ? "text-primary bg-primary/5 shadow-sm" 
                        : "text-heading hover:bg-surface-secondary"
                    )}
                  >
                    {item.name}
                  </button>
                );
              })}

              <div className="pt-8 pb-4 flex flex-col gap-3">
                <button
                  onClick={() => handleLinkClick('/book')}
                  className="w-full text-center bg-primary text-white px-6 py-4 rounded-2xl font-bold shadow-[0_4px_14px_0_rgba(59,91,255,0.39)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.23)] active:scale-[0.98] transition-all duration-300"
                >
                  Book Free Consultation
                </button>
                
                <button
                  onClick={() => handleLinkClick('/audit')}
                  className="w-full text-center bg-surface text-heading border border-border px-6 py-4 rounded-2xl font-bold hover:bg-surface-secondary active:scale-[0.98] transition-all duration-300 shadow-sm"
                >
                  Get Free AI Audit
                </button>
              </div>

              <div className="pt-6 border-t border-border/50">
                <div className="flex items-center justify-center gap-4">
                  {socials.map((social) => (
                    <button
                      key={social.name}
                      onClick={() => {
                        if (social.isComingSoon) {
                          setModalContent(social.message || '');
                        } else if (social.isMailto && social.link) {
                          window.location.href = social.link;
                        } else if (social.link) {
                          window.open(social.link, '_blank', 'noopener,noreferrer');
                        }
                      }}
                      className={cn(
                        "w-12 h-12 rounded-full bg-surface border border-border flex items-center justify-center shadow-sm transition-all duration-300 active:scale-95 group",
                        social.bgHover
                      )}
                      aria-label={social.name}
                    >
                      <social.icon className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", social.color)} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modalContent && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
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
              <div className="w-12 h-12 rounded-full bg-blue-50 text-primary flex items-center justify-center mb-6">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-heading mb-3">Coming Soon</h3>
              <p className="text-body leading-relaxed">{modalContent}</p>
              
              <button 
                onClick={() => setModalContent(null)}
                className="mt-8 w-full py-4 bg-primary hover:bg-primary-hover text-white rounded-2xl font-semibold transition-all active:scale-[0.98]"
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
