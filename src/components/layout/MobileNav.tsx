import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { ArrowRight, Facebook, Mail, Instagram, MessageSquare, UserCheck, X } from 'lucide-react';
import Logo from '../Logo';
import { CONTACT_INFO, buildMailtoUrl } from '@/config/contact';
import { warmupPublishedProjectsShowcase } from '@/lib/projectsPrefetch';

const mainLinks = [
  { name: 'Home', href: '/' },
  { name: 'AI Automation', href: '/ai-automation' },
  { name: 'Voice Agents', href: '/voice-agents' },
  { name: 'All Capabilities', href: '/services' },
  { name: 'AI Solutions', href: '/solutions' },
  { name: 'Web Development', href: '/web-development' },
  { name: 'Social Media', href: '/social-media' },
  { name: 'Logo & Branding', href: '/logo-branding' },
  { name: 'Consulting', href: '/book' },
  { name: 'Pricing', href: '/pricing' },
  { name: 'Projects', href: '/projects' },
  { name: 'Portfolio', href: '/portfolio' },
  { name: 'Affiliate Program', href: '/affiliate' },
  { name: 'Careers', href: '/careers' },
  { name: 'Apply', href: '/apply' },
  { name: 'About', href: '/about' },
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

  useEffect(() => {
    if (!isOpen) return;
    warmupPublishedProjectsShowcase();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const socials = [
    {
      name: 'Facebook',
      icon: Facebook,
      link: CONTACT_INFO.facebookUrl,
      color: 'text-[#1877F2]',
      isMailto: false,
    },
    {
      name: 'Email Us',
      icon: Mail,
      link: buildMailtoUrl('Contact Floraxen Labs'),
      color: 'text-primary',
      isMailto: true,
    },
    {
      name: 'Instagram',
      icon: Instagram,
      link: CONTACT_INFO.instagramUrl,
      color: 'text-[#E1306C]',
      isMailto: false,
    },
    {
      name: 'WhatsApp',
      icon: MessageSquare,
      link: CONTACT_INFO.whatsappUrl,
      color: 'text-emerald-700',
      isMailto: false,
    },
  ];

  return (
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
          className="fixed inset-0 z-50 bg-[#FFFFFF] lg:hidden overflow-y-auto h-[100dvh] pt-[max(1rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]"
        >
          <div className="flex flex-col px-4 min-[360px]:px-5 max-w-lg mx-auto">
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

            <nav aria-label="Mobile" className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2.5 mb-6">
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
                className="w-full min-h-[50px] flex items-center justify-between gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-2 rounded-full font-extrabold text-sm shadow-[0_6px_18px_rgba(7,89,133,0.14)] transition-all"
              >
                <span>Book Free Consultation</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>

              <Link
                to="/audit"
                onClick={onClose}
                className="w-full min-h-[48px] flex items-center justify-center bg-[#E0F2FE] text-heading border border-sky-200 px-6 py-3.5 rounded-full font-bold text-sm hover:bg-[#BAE6FD] transition-all"
              >
                Request Free AI Audit
              </Link>

              <Link
                to="/apply"
                onClick={onClose}
                className="w-full min-h-[48px] flex items-center justify-center gap-2 bg-white text-heading border border-sky-300 px-6 py-3.5 rounded-full font-bold text-sm hover:bg-[#F4F9FD] transition-all"
              >
                <span>Apply as Employee</span>
              </Link>

              <Link
                to="/employee/login"
                onClick={onClose}
                className="w-full min-h-[48px] flex items-center justify-center gap-2 bg-[#075985] hover:bg-[#0369A1] text-white px-6 py-3.5 rounded-full font-bold text-sm shadow-xs transition-all"
              >
                <UserCheck className="w-4 h-4 text-[#CEFB3D] shrink-0" aria-hidden="true" />
                <span>Employee Portal Login</span>
              </Link>
            </div>

            <div className="pt-5 border-t border-slate-200/90">
              <div className="flex items-center justify-center gap-3.5">
                {socials.map((social) => {
                  const Icon = social.icon;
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
  );
}
