import { Facebook, Instagram, Mail, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../Logo';
import { CONTACT_INFO } from '@/config/contact';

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
  return (
    <footer className="bg-[#F4F9FD] border-t border-slate-200/90 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-10">
          <div className="col-span-2">
            <Link to="/" className="inline-flex items-center mb-3" aria-label="Floraxen Labs Home">
              <Logo className="w-9 h-9" />
            </Link>
            <p className="text-body text-sm mb-5 max-w-sm leading-relaxed">
              Floraxen Labs builds custom websites, AI agents, and automated business workflows designed to save hours and accelerate client conversion.
            </p>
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

          <div>
            <h2 className="font-krisha text-xl text-black mb-3 tracking-wide">Company</h2>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="text-slate-700 hover:text-primary font-medium transition-colors">About</Link></li>
              <li><Link to="/founder" className="text-slate-700 hover:text-primary font-medium transition-colors">Meet the Founder</Link></li>
              <li><Link to="/portfolio" className="text-slate-700 hover:text-primary font-medium transition-colors">Portfolio &amp; Case Studies</Link></li>
              <li><Link to="/blog" className="text-slate-700 hover:text-primary font-medium transition-colors">Blog &amp; Insights</Link></li>
              <li><Link to="/careers" className="text-slate-700 hover:text-primary font-medium transition-colors">Careers</Link></li>
              <li><Link to="/contact" className="text-slate-700 hover:text-primary font-medium transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="font-krisha text-xl text-black mb-3 tracking-wide">Solutions</h2>
            <ul className="space-y-2 text-sm">
              <li><Link to="/services" className="text-slate-700 hover:text-primary font-medium transition-colors">All AI Services</Link></li>
              <li><Link to="/solutions" className="text-slate-700 hover:text-primary font-medium transition-colors">Business AI Solutions</Link></li>
              <li><Link to="/industries" className="text-slate-700 hover:text-primary font-medium transition-colors">Industries We Serve</Link></li>
              <li><Link to="/pricing" className="text-slate-700 hover:text-primary font-medium transition-colors">Plans &amp; Pricing</Link></li>
              <li><Link to="/audit" className="text-slate-700 hover:text-primary font-medium transition-colors">Free AI Audit</Link></li>
              <li><Link to="/book" className="text-slate-700 hover:text-primary font-medium transition-colors">Book Consultation</Link></li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <h2 className="font-krisha text-xl text-black mb-3 tracking-wide">Resources &amp; Legal</h2>
            <ul className="space-y-2 text-sm">
              <li><Link to="/sitemap" className="text-slate-700 hover:text-primary font-medium transition-colors">HTML Sitemap</Link></li>
              <li><a href="/sitemap.xml" className="text-slate-700 hover:text-primary font-medium transition-colors">XML Sitemap</a></li>
              <li><Link to="/privacy-policy" className="text-slate-700 hover:text-primary font-medium transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-slate-700 hover:text-primary font-medium transition-colors">Terms of Service</Link></li>
              <li><Link to="/cookie-policy" className="text-slate-700 hover:text-primary font-medium transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-body text-center sm:text-left">
          <p>© {new Date().getFullYear()} Floraxen Labs. All rights reserved.</p>
          <p className="flex flex-wrap items-center justify-center sm:justify-end gap-x-2 gap-y-1">
            <span>Remote-First Studio</span>
            <span>·</span>
            <a href={`mailto:${CONTACT_INFO.email}`} className="hover:text-primary transition-colors font-medium">
              {CONTACT_INFO.email}
            </a>
            <span>·</span>
            <a
              href={CONTACT_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors font-medium"
            >
              WhatsApp {CONTACT_INFO.whatsappDisplay}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
