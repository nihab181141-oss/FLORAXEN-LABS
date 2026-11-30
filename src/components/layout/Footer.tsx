import { Facebook, Instagram, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../Logo';

export default function Footer() {
  return (
    <footer className="bg-surface border-t border-border pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-6">
              <Logo className="w-8 h-8" hideText />
              <span className="font-bold text-xl text-heading tracking-tight">Floraxen Labs</span>
            </Link>
            <p className="text-body mb-8 max-w-sm">
              Automate Smarter. Scale Faster. Building Intelligent Businesses with AI.
            </p>
            <div className="flex items-center gap-4">
              {[
                { icon: Facebook, href: 'https://www.facebook.com/floraxenlabs' },
                { icon: Instagram, href: 'https://www.instagram.com/floraxenlabs?igsi=Y3FhNWFyNWpydms1' },
                { icon: Mail, href: 'mailto:floraxen27@gmail.com' },
              ].map((social, idx) => {
                const Icon = social.icon;
                const isExternal = social.href.startsWith('http');
                return (
                  <a
                    key={idx}
                    href={social.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="w-10 h-10 rounded-full bg-surface-secondary flex items-center justify-center text-body hover:bg-primary hover:text-white transition-colors"
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-heading mb-6">Company</h3>
            <ul className="space-y-4">
              <li><Link to="/about" className="text-body hover:text-primary transition-colors">About</Link></li>
              <li><Link to="/founder" className="text-body hover:text-primary transition-colors">Meet the Founder</Link></li>
              <li><Link to="/careers" className="text-body hover:text-primary transition-colors">Careers (Coming Soon)</Link></li>
              <li><Link to="/contact" className="text-body hover:text-primary transition-colors">Contact</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-heading mb-6">Services</h3>
            <ul className="space-y-4">
              <li><Link to="/services" className="text-body hover:text-primary transition-colors">AI Chatbots</Link></li>
              <li><Link to="/services" className="text-body hover:text-primary transition-colors">Workflow Automation</Link></li>
              <li><Link to="/services" className="text-body hover:text-primary transition-colors">Lead Generation Systems</Link></li>
              <li><Link to="/services" className="text-body hover:text-primary transition-colors">Custom AI Solutions</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-heading mb-6">Legal</h3>
            <ul className="space-y-4">
              <li><Link to="/privacy-policy" className="text-body hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-body hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link to="/cookie-policy" className="text-body hover:text-primary transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-body text-sm">
            © {new Date().getFullYear()} Floraxen Labs. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
