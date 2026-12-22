import { Facebook, Instagram, Mail, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../Logo';
import { CONTACT_INFO } from '@/config/contact';
import { useCms } from '@/context/CmsContext';
import { sanitizeUrl } from '@/lib/sanitize';

const socialLinks = [
  {
    name: 'Floraxen Labs on Facebook',
    icon: Facebook,
    href: CONTACT_INFO.facebookUrl,
    cls: 'bg-white text-[#0284C7] hover:bg-[#0284C7] hover:text-white',
  },
  {
    name: 'Floraxen Labs on Instagram',
    icon: Instagram,
    href: CONTACT_INFO.instagramUrl,
    cls: 'bg-white text-rose-700 hover:bg-rose-700 hover:text-white',
  },
  {
    name: 'Chat with Floraxen Labs on WhatsApp',
    icon: MessageCircle,
    href: CONTACT_INFO.whatsappUrl,
    cls: 'bg-white text-emerald-700 hover:bg-emerald-600 hover:text-white',
  },
  {
    name: 'Email Floraxen Labs',
    icon: Mail,
    href: `mailto:${CONTACT_INFO.email}`,
    cls: 'bg-[#CEFB3D] text-heading hover:bg-[#BEF264]',
  },
];

export default function Footer() {
  const { globalSettings } = useCms();
  const columns = globalSettings.navigation.footerColumns;
  const description = globalSettings.navigation.footerDescription;

  return (
    <footer className="bg-[#F4F9FD] border-t border-slate-200/90 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-10">
          <div className="col-span-2">
            <Link to="/" className="inline-flex items-center mb-3" aria-label="Floraxen Labs Home">
              <Logo className="w-9 h-9" />
            </Link>
            <p className="text-body text-sm mb-5 max-w-sm leading-relaxed">{description}</p>
            <div className="flex items-center gap-2.5">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                const isExternal = social.href.startsWith('http');
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    aria-label={social.name}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className={`w-11 h-11 rounded-full flex items-center justify-center border border-slate-200/80 transition-colors ${social.cls}`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {columns.map((col, idx) => (
            <div key={col.title} className={idx === 2 ? 'col-span-2 md:col-span-1' : undefined}>
              <h2 className="font-krisha text-xl text-black mb-3 tracking-wide">{col.title}</h2>
              <ul className="space-y-2 text-sm">
                {col.links.map((item) => {
                  const safeHref = sanitizeUrl(item.href, '/');
                  const isXml = safeHref.endsWith('.xml');
                  return (
                    <li key={`${item.name}-${safeHref}`}>
                      {isXml ? (
                        <a href={safeHref} className="text-slate-700 hover:text-primary font-medium transition-colors">
                          {item.name}
                        </a>
                      ) : (
                        <Link to={safeHref} className="text-slate-700 hover:text-primary font-medium transition-colors">
                          {item.name}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-body text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-2">
            <p>
              © {new Date().getFullYear()}{' '}
              {globalSettings.navigation.copyrightText || 'Floraxen Labs. All rights reserved.'}
            </p>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">·</span>
            <Link
              to="/apply"
              className="inline-flex items-center gap-1.5 text-slate-700 hover:text-primary font-bold underline-offset-4 hover:underline transition-colors min-h-[32px]"
            >
              <span>Apply</span>
            </Link>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">·</span>
            <Link
              to="/affiliate"
              className="inline-flex items-center gap-1.5 text-slate-700 hover:text-primary font-bold underline-offset-4 hover:underline transition-colors min-h-[32px]"
            >
              <span>Affiliate Program</span>
            </Link>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">·</span>
            <Link
              to="/employee/login"
              className="inline-flex items-center gap-1.5 text-slate-700 hover:text-primary font-bold underline-offset-4 hover:underline transition-colors min-h-[32px]"
            >
              <span>Employee Portal</span>
            </Link>
          </div>
          <p className="flex flex-wrap items-center justify-center md:justify-end gap-x-2 gap-y-1">
            <span>Remote-First Studio</span>
            <span>·</span>
            <a href={`mailto:${CONTACT_INFO.email}`} className="hover:text-primary transition-colors font-medium break-all sm:break-normal">
              {CONTACT_INFO.email}
            </a>
            <span>·</span>
            <a
              href={CONTACT_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors font-medium whitespace-nowrap"
            >
              WhatsApp {CONTACT_INFO.whatsappDisplay}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
