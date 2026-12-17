import { Outlet } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import PageVoiceConcierge from './PageVoiceConcierge';
import ScrollManager from '../ScrollManager';
import { useCms } from '@/context/CmsContext';
import { SmartLink } from '@/puck/components/helpers';
import { cn } from '@/lib/utils';

export default function Layout() {
  const { globalSettings } = useCms();
  const ann = globalSettings.announcement;

  const annTone =
    ann.variant === 'cobalt'
      ? 'bg-[#0284C7] text-white border-[#0369A1]'
      : ann.variant === 'dark'
        ? 'bg-[#075985] text-white border-[#0369A1]'
        : 'bg-[#CEFB3D] text-heading border-lime-400';

  return (
    <div className="min-h-screen flex flex-col font-sans overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-primary focus:text-white focus:px-4 focus:py-2.5 focus:rounded-full focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>
      <ScrollManager />

      {ann.enabled && ann.text && (
        <div className={cn('w-full border-b px-4 py-2 text-center relative z-50', annTone)}>
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-semibold">
            {ann.badge && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider',
                  ann.variant === 'lime' ? 'bg-[#075985] text-[#CEFB3D]' : 'bg-[#CEFB3D] text-heading'
                )}
              >
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                {ann.badge}
              </span>
            )}
            <span>{ann.text}</span>
            {ann.ctaLabel && (
              <SmartLink
                href={ann.ctaHref}
                className={cn(
                  'inline-flex items-center gap-1 font-extrabold underline underline-offset-4',
                  ann.variant === 'lime' ? 'text-[#075985]' : 'text-[#CEFB3D]'
                )}
              >
                <span>{ann.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </SmartLink>
            )}
          </div>
        </div>
      )}

      <div className="relative flex-1 flex flex-col">
        <Navbar />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          <Outlet />
        </main>
        <Footer />
      </div>
      <PageVoiceConcierge />
    </div>
  );
}
