import { Facebook, Instagram, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../Logo';

const socialLinks = [
  { name: 'Floraxen Labs on Facebook', icon: Facebook, href: 'https://www.facebook.com/floraxenlabs' },
  { name: 'Floraxen Labs on Instagram', icon: Instagram, href: 'https://www.instagram.com/floraxenlabs/' },
  { name: 'Email Floraxen Labs', icon: Mail, href: 'mailto:floraxen27@gmail.com' },
];

export default function Footer() {
  return (
    <footer className="bg-surface border-t border-border pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 mb-16">
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <Logo className="w-8 h-8" hideText />
              <span className="font-bold text-xl text-heading tracking-tight">Floraxen Labs</span>
            </Link>
            <p className="text-body mb-8 max-w-sm leading-relaxed">
              Automate Smarter. Scale Faster. Building practical AI agents, custom websites, and connected business systems.
            </p>
            <div className="flex items-center gap-4">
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
                    className="w-11 h-11 rounded-full bg-surface-secondary flex items-center justify-center text-body hover:bg-primary hover:text-white transition-colors"
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-heading mb-5">Company</h2>
            <ul className="space-y-3.5 text-sm">
              <li><Link to="/about" className="text-body hover:text-primary transition-colors">About</Link></li>
              <li><Link to="/founder" className="text-body hover:text-primary transition-colors">Meet the Founder</Link></li>
              <li><Link to="/portfolio" className="text-body hover:text-primary transition-colors">Portfolio &amp; Case Studies</Link></li>
              <li><Link to="/blog" className="text-body hover:text-primary transition-colors">Blog &amp; Insights</Link></li>
              <li><Link to="/careers" className="text-body hover:text-primary transition-colors">Careers</Link></li>
              <li><Link to="/contact" className="text-body hover:text-primary transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-heading mb-5">Solutions</h2>
            <ul className="space-y-3.5 text-sm">
              <li><Link to="/services" className="text-body hover:text-primary transition-colors">All AI Services</Link></li>
              <li><Link to="/solutions" className="text-body hover:text-primary transition-colors">Business AI Solutions</Link></li>
              <li><Link to="/industries" className="text-body hover:text-primary transition-colors">Industries We Serve</Link></li>
              <li><Link to="/pricing" className="text-body hover:text-primary transition-colors">Plans &amp; Pricing</Link></li>
              <li><Link to="/audit" className="text-body hover:text-primary transition-colors">Free AI Audit</Link></li>
              <li><Link to="/book" className="text-body hover:text-primary transition-colors">Book Consultation</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-heading mb-5">Resources &amp; Legal</h2>
            <ul className="space-y-3.5 text-sm">
              <li><Link to="/sitemap" className="text-body hover:text-primary transition-colors">HTML Sitemap</Link></li>
              <li><a href="/sitemap.xml" className="text-body hover:text-primary transition-colors">XML Sitemap</a></li>
              <li><Link to="/privacy-policy" className="text-body hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-body hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link to="/cookie-policy" className="text-body hover:text-primary transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-body">
          <p>
            © {new Date().getFullYear()} Floraxen Labs. All rights reserved.
          </p>
          <p>
            Remote-First Studio · <a href="mailto:floraxen27@gmail.com" className="hover:text-primary transition-colors">floraxen27@gmail.com</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
