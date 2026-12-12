import { useEffect, useMemo, useState } from 'react';
import { normalizeShareImageUrl } from '@/lib/projectUrl';

interface SmartProjectImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  onStatusChange?: (status: 'loading' | 'loaded' | 'failed', message?: string) => void;
  onResolvedUrl?: (resolvedUrl: string) => void;
}

type LoadStage = 'direct-no-ref' | 'direct-with-ref' | 'resolving' | 'resolved-direct' | 'proxied' | 'failed';

export default function SmartProjectImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
  onStatusChange,
  onResolvedUrl,
}: SmartProjectImageProps) {
  const normalizedInitial = useMemo(() => normalizeShareImageUrl(src), [src]);

  const [stage, setStage] = useState<LoadStage>('direct-no-ref');
  const [activeSrc, setActiveSrc] = useState<string>(normalizedInitial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    if (!normalizedInitial) {
      setStage('failed');
      setActiveSrc('');
      onStatusChange?.('failed');
      return;
    }

    setStage('direct-no-ref');
    setActiveSrc(normalizedInitial);
    onStatusChange?.('loading');
  }, [normalizedInitial]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (stage !== 'resolving' || !normalizedInitial) return;

    const controller = new AbortController();
    let cancelled = false;

    async function resolveRemote() {
      try {
        const res = await fetch(
          `/api/resolve-thumbnail?url=${encodeURIComponent(normalizedInitial)}`,
          { signal: controller.signal }
        );
        if (cancelled) return;
        const data = (await res.json()) as {
          ok?: boolean;
          imageUrl?: string;
          resolvedFromPage?: boolean;
          needsProxy?: boolean;
          error?: string;
        };
        if (cancelled) return;

        if (data.ok && data.imageUrl) {
          if (data.resolvedFromPage) {
            onResolvedUrl?.(data.imageUrl);
          }
          if (data.needsProxy) {
            setActiveSrc(`/api/image-proxy?url=${encodeURIComponent(data.imageUrl)}`);
            setStage('proxied');
          } else {
            setActiveSrc(data.imageUrl);
            setStage('resolved-direct');
          }
          return;
        }

        setStage('failed');
        onStatusChange?.(
          'failed',
          data.error || 'Could not load an image from this link. Use a direct image URL or upload one.'
        );
      } catch {
        if (cancelled) return;
        setActiveSrc(`/api/image-proxy?url=${encodeURIComponent(normalizedInitial)}`);
        setStage('proxied');
      }
    }

    void resolveRemote();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [stage, normalizedInitial]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!activeSrc || stage === 'failed') {
    return null;
  }

  const handleLoad = () => {
    setLoaded(true);
    onStatusChange?.('loaded');
  };

  const handleError = () => {
    setLoaded(false);
    if (stage === 'direct-no-ref') {
      setStage('direct-with-ref');
    } else if (stage === 'direct-with-ref') {
      setStage('resolving');
    } else if (stage === 'resolved-direct') {
      setActiveSrc(`/api/image-proxy?url=${encodeURIComponent(activeSrc)}`);
      setStage('proxied');
    } else {
      setStage('failed');
      onStatusChange?.(
        'failed',
        'Could not load an image from this link. Please paste a direct image URL or upload a thumbnail.'
      );
    }
  };

  const referrerPolicy =
    stage === 'direct-no-ref' ? 'no-referrer' : 'strict-origin-when-cross-origin';

  return (
    <div className="relative w-full h-full">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#E0F2FE]/60 via-[#F4F9FD] to-[#E0F2FE]/40 animate-pulse"
        />
      )}

      {stage !== 'resolving' && (
        <img
          src={activeSrc}
          alt={alt}
          loading={loading}
          decoding="async"
          referrerPolicy={referrerPolicy}
          onLoad={handleLoad}
          onError={handleError}
          className={`${className} transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}
