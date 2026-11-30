import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import MobileNav from './MobileNav';
import Logo from '../Logo';

const navLinks = [
  { name: 'Services', href: '/services' },
  { name: 'Solutions', href: '/solutions' },
  { name: 'Portfolio', href: '/portfolio' },
  { name: 'Pricing', href: '/pricing' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
          isScrolled ? 'py-3' : 'py-5'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className={cn(
              'flex items-center justify-between gap-6 lg:gap-8 rounded-full px-4 sm:px-6 transition-all duration-300',
              isScrolled ? 'glass py-2.5' : 'py-2'
            )}
          >
            {/* Zone 1: Brand wordmark */}
            <Link to="/" className="flex items-center gap-2 shrink-0 whitespace-nowrap">
              <Logo className="w-8 h-8" hideText />
              <span className="font-bold text-lg sm:text-xl text-heading tracking-tight whitespace-nowrap">
                Floraxen Labs
              </span>
            </Link>

            {/* Zone 2: Concise single-line Desktop Nav */}
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 xl:gap-8">
              {navLinks.map((link) => {
                const active = location.pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    to={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1',
                      active
                        ? 'text-primary font-semibold'
                        : 'text-body hover:text-heading'
                    )}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="hidden lg:flex items-center shrink-0">
              <Link
                to="/book"
                className="bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.35)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.28)] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0"
              >
                Book Consultation
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
              className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full text-heading hover:bg-surface-secondary transition-colors"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav */}
      <MobileNav isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
    </>
  );
}
