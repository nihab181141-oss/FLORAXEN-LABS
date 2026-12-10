import { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import MobileNav from './MobileNav';
import Logo from '../Logo';
import { useCms } from '@/context/CmsContext';
import { sanitizeUrl } from '@/lib/sanitize';

const lightPagePrefixes = ['/admin'];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { globalSettings } = useCms();

  const navLinks = globalSettings.navigation.links;
  const ctaLabel = globalSettings.navigation.ctaLabel || 'Get Started';
  const ctaHref = sanitizeUrl(globalSettings.navigation.ctaHref, '/book');

  const isLightStart = lightPagePrefixes.some((prefix) => location.pathname.startsWith(prefix));
  const useLightText = !isLightStart;

  return (
    <>
      <header
        className={cn(
          'absolute top-0 left-0 right-0 z-40 py-2.5 sm:py-3.5',
          isLightStart && 'bg-white border-b border-slate-200/80'
        )}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="grid grid-cols-[1fr_auto] lg:grid-cols-[1fr_auto_1fr] items-center gap-4 lg:gap-8 px-2 sm:px-3 py-1.5 sm:py-2">
            {/* Zone 1: Official Floraxen Labs Lockup */}
            <Link to="/" className="justify-self-start flex items-center shrink-0 whitespace-nowrap" aria-label="Floraxen Labs Home">
              <Logo className="w-8 h-8 sm:w-9 sm:h-9" light={useLightText} />
            </Link>

            {/* Zone 2: Centered Readable Single-Line Desktop Links */}
            <nav aria-label="Primary" className="hidden lg:flex justify-self-center items-center gap-7">
              {navLinks.map((link) => {
                const safeHref = sanitizeUrl(link.href, '/');
                const active = location.pathname === safeHref;
                return (
                  <Link
                    key={`${safeHref}-${link.name}`}
                    to={safeHref}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative text-sm font-bold transition-colors whitespace-nowrap shrink-0 py-1.5',
                      useLightText
                        ? active
                          ? 'text-[#CEFB3D]'
                          : 'text-white/95 hover:text-white'
                        : active
                          ? 'text-primary'
                          : 'text-black/80 hover:text-black'
                    )}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Zone 3: Single Acid-Lime Pill CTA */}
            <div className="hidden lg:flex justify-self-end items-center shrink-0">
              <Link
                to={ctaHref}
                className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-black pl-4 pr-1.5 py-1.5 rounded-full text-sm font-extrabold shadow-sm hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0"
              >
                <span>{ctaLabel}</span>
                <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            </div>

            {/* Mobile Controls: Compact Quick CTA + Accessible Menu Button */}
            <div className="lg:hidden justify-self-end flex items-center gap-2 shrink-0">
              <Link
                to={ctaHref}
                className="inline-flex items-center justify-center bg-[#CEFB3D] text-black px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap min-h-[40px]"
              >
                {ctaLabel}
              </Link>
              <button
                type="button"
                aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-navigation"
                className={cn(
                  'min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full transition-colors cursor-pointer',
                  useLightText
                    ? 'text-white hover:bg-white/15'
                    : 'text-heading hover:bg-slate-100'
                )}
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileNav isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
    </>
  );
}
