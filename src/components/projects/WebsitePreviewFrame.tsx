import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Globe,
  Loader2,
  Monitor,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Tablet,
  UploadCloud,
} from 'lucide-react';
import { validateAndNormalizeProjectUrl } from '@/lib/projectUrl';
import {
  getCachedPreviewCompatibility,
  prefetchPreviewCompatibility,
} from '@/lib/projectsPrefetch';
import SmartProjectImage from '@/components/projects/SmartProjectImage';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

interface WebsitePreviewFrameProps {
  url: string;
  title?: string;
  thumbnail?: string;
  active?: boolean;
  defaultViewport?: PreviewViewport;
  showDeviceSwitcher?: boolean;
  showUploadOption?: boolean;
  onRequestThumbnailUpload?: () => void;
  heightClass?: string;
}

type PreviewStatus =
  | 'idle'
  | 'checking'
  | 'loading'
  | 'loaded'
  | 'blocked'
  | 'timeout'
  | 'invalid';

interface PreviewCheckApiResponse {
  ok?: boolean;
  embeddable?: 'likely' | 'blocked' | 'unknown';
  reason?: string;
}

export default function WebsitePreviewFrame({
  url,
  title = 'Website Preview',
  thumbnail = '',
  active = true,
  defaultViewport = 'desktop',
  showDeviceSwitcher = true,
  showUploadOption = false,
  onRequestThumbnailUpload,
  heightClass = 'h-[360px] sm:h-[440px]',
}: WebsitePreviewFrameProps) {
  const [viewport, setViewport] = useState<PreviewViewport>(defaultViewport);
  const [status, setStatus] = useState<PreviewStatus>('idle');
  const [blockReason, setBlockReason] = useState<string>('');
  const [reloadKey, setReloadKey] = useState(0);
  const timeoutRef = useRef<number | null>(null);

  const validation = useMemo(() => validateAndNormalizeProjectUrl(url), [url]);

  useEffect(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (!active) {
      setStatus('idle');
      return;
    }

    if (!url.trim()) {
      setStatus('idle');
      setBlockReason('');
      return;
    }

    if (!validation.valid) {
      setStatus('invalid');
      setBlockReason(validation.error || 'Invalid website URL.');
      return;
    }

    let cancelled = false;
    setBlockReason('');

    const cached = getCachedPreviewCompatibility(validation.normalizedUrl);
    if (cached) {
      if (cached.embeddable === 'blocked') {
        setStatus('blocked');
        setBlockReason(
          cached.reason ||
            'This website sends X-Frame-Options or Content-Security-Policy headers that disallow iframe embedding.'
        );
        return;
      }
      setStatus('loading');
      timeoutRef.current = window.setTimeout(() => {
        setStatus((curr) => {
          if (curr === 'loading') {
            setBlockReason(
              'The live preview took too long or was refused by the destination site’s frame security policy.'
            );
            return 'timeout';
          }
          return curr;
        });
      }, 9000);
      return () => {
        cancelled = true;
        if (timeoutRef.current !== null) {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
      };
    }

    setStatus('checking');

    async function inspectHeadersAndLoad() {
      const data = await prefetchPreviewCompatibility(validation.normalizedUrl);
      if (cancelled) return;
      if (data && data.embeddable === 'blocked') {
        setStatus('blocked');
        setBlockReason(
          data.reason ||
            'This website sends X-Frame-Options or Content-Security-Policy headers that disallow iframe embedding.'
        );
        return;
      }

      if (cancelled) return;
      setStatus('loading');
      timeoutRef.current = window.setTimeout(() => {
        setStatus((curr) => {
          if (curr === 'loading') {
            setBlockReason(
              'The live preview took too long or was refused by the destination site’s frame security policy.'
            );
            return 'timeout';
          }
          return curr;
        });
      }, 9000);
    }

    void inspectHeadersAndLoad();

    return () => {
      cancelled = true;
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [active, url, validation.valid, validation.normalizedUrl, validation.error, reloadKey]);

  const handleIframeLoad = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setStatus((curr) => (curr === 'blocked' || curr === 'invalid' ? curr : 'loaded'));
  };

  const handleIframeError = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setBlockReason('The target website refused embedded iframe loading.');
    setStatus('blocked');
  };

  const handleRetry = () => {
    setReloadKey((prev) => prev + 1);
  };

  const viewportContainerClass =
    viewport === 'mobile'
      ? 'w-full max-w-[390px] mx-auto border-x border-slate-200 shadow-sm'
      : viewport === 'tablet'
        ? 'w-full max-w-[768px] mx-auto border-x border-slate-200 shadow-sm'
        : 'w-full';

  const safeHref = validation.valid ? validation.normalizedUrl : '';

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden">
      {/* Browser Preview Chrome Toolbar */}
      <div className="px-3.5 sm:px-4 py-2.5 bg-[#F4F9FD] border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0 text-[#0284C7]">
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-heading truncate">
              {validation.valid ? validation.hostname : 'Live Website Preview'}
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              {validation.valid ? validation.normalizedUrl : 'Enter a valid https:// URL to preview'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {showDeviceSwitcher && (
            <div
              role="group"
              aria-label="Preview viewport size"
              className="inline-flex items-center p-0.5 rounded-full bg-white border border-slate-200"
            >
              {(
                [
                  { id: 'desktop', label: 'Desktop', icon: Monitor },
                  { id: 'tablet', label: 'Tablet', icon: Tablet },
                  { id: 'mobile', label: 'Mobile', icon: Smartphone },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const isSelected = viewport === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setViewport(item.id)}
                    aria-pressed={isSelected}
                    title={`${item.label} preview`}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap min-h-[32px] ${
                      isSelected
                        ? 'bg-[#0284C7] text-white'
                        : 'text-slate-600 hover:text-heading'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {validation.valid && (
            <>
              <button
                type="button"
                onClick={handleRetry}
                title="Reload preview"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-[#0284C7] hover:border-[#0284C7] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              {status === 'loaded' && (
                <button
                  type="button"
                  onClick={() => {
                    setBlockReason(
                      'If the frame looks blank, the target website blocks cross-origin embedding via X-Frame-Options or CSP.'
                    );
                    setStatus('blocked');
                  }}
                  className="px-2.5 py-1.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-600 hover:text-heading hover:border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Frame Blank?
                </button>
              )}

              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-[11px] font-extrabold transition-colors whitespace-nowrap"
              >
                <span>Open</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </>
          )}
        </div>
      </div>

      {/* Preview Stage */}
      <div className="bg-slate-100/75 relative">
        {status === 'idle' && (
          <div className={`${heightClass} flex flex-col items-center justify-center text-center p-6 bg-[#F4F9FD]/60`}>
            <div className="w-12 h-12 rounded-2xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mb-3">
              <Globe className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="font-krisha text-xl text-heading tracking-wide">
              Automatic Live Preview
            </p>
            <p className="text-xs sm:text-sm text-body max-w-sm mt-1">
              Enter a public website URL above (like <span className="font-semibold text-heading">https://example.com</span>) to render an interactive live preview automatically.
            </p>
          </div>
        )}

        {status === 'invalid' && (
          <div className={`${heightClass} flex flex-col items-center justify-center text-center p-6 bg-amber-50/60`}>
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="font-bold text-sm text-heading">Invalid Website URL</p>
            <p className="text-xs text-amber-800 max-w-md mt-1">{blockReason}</p>
          </div>
        )}

        {(status === 'blocked' || status === 'timeout') && (
          <div className={`${heightClass} flex flex-col items-center justify-center text-center p-6 bg-[#F4F9FD] relative overflow-hidden`}>
            {thumbnail ? (
              <div className="w-full max-w-md mb-4 rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xs h-36">
                <SmartProjectImage
                  src={thumbnail}
                  alt={title}
                  loading="eager"
                  className="w-full h-36 object-cover"
                />
              </div>
            ) : null}

            <div className="w-11 h-11 rounded-2xl bg-sky-100 text-[#0284C7] flex items-center justify-center mb-3">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="font-krisha text-xl sm:text-2xl text-heading tracking-wide">
              Live Preview Unavailable
            </p>
            <p className="text-xs sm:text-sm text-body max-w-md mt-1.5 leading-relaxed">
              {blockReason ||
                'This website enforces X-Frame-Options or Content-Security-Policy restrictions that block embedding. The project can still be published and opened directly.'}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {safeHref && (
                <a
                  href={safeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold transition-colors min-h-[40px]"
                >
                  <span>Open Website</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}

              {showUploadOption && onRequestThumbnailUpload && (
                <button
                  type="button"
                  onClick={onRequestThumbnailUpload}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold transition-colors cursor-pointer min-h-[40px]"
                >
                  <UploadCloud className="w-3.5 h-3.5 text-[#075985]" aria-hidden="true" />
                  <span>{thumbnail ? 'Change Thumbnail' : 'Upload Thumbnail'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-slate-200 hover:border-[#0284C7] text-heading text-xs font-bold transition-colors cursor-pointer min-h-[40px]"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        )}

        {(status === 'checking' || status === 'loading' || status === 'loaded') && (
          <div className={`${viewportContainerClass} ${heightClass} bg-white relative transition-all duration-200`}>
            {(status === 'checking' || status === 'loading') && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/95 p-6 text-center">
                <Loader2 className="w-7 h-7 animate-spin text-[#0284C7] mb-3" aria-hidden="true" />
                <p className="text-sm font-bold text-heading">
                  {status === 'checking' ? 'Verifying embed compatibility...' : 'Loading live website preview...'}
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs truncate">
                  {validation.hostname}
                </p>
              </div>
            )}

            {(status === 'loading' || status === 'loaded') && safeHref && (
              <iframe
                key={`${safeHref}-${reloadKey}`}
                src={safeHref}
                title={`Live preview of ${title}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                onLoad={handleIframeLoad}
                onError={handleIframeError}
                className="w-full h-full border-0 bg-white"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
