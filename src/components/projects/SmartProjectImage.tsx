import { useEffect, useMemo, useRef, useState } from 'react';
import { normalizeShareImageUrl } from '@/lib/projectUrl';
import {
  buildImageProxyUrl,
  getCachedResolvedThumb,
  isImageMarkedLoaded,
  markImageLoaded,
  resolveThumbnailRemote,
  shouldResolvePageFirst,
} from '@/lib/projectsPrefetch';

interface SmartProjectImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  priority?: boolean;
  onStatusChange?: (status: 'loading' | 'loaded' | 'failed', message?: string) => void;
  onResolvedUrl?: (resolvedUrl: string) => void;
}

type LoadStage =
  | 'direct-no-ref'
  | 'direct-with-ref'
  | 'resolving'
  | 'resolved-direct'
  | 'proxied'
  | 'failed';

function computeInitialState(normalizedInitial: string): {
  stage: LoadStage;
  activeSrc: string;
  preloaded: boolean;
} {
  if (!normalizedInitial) {
    return { stage: 'failed', activeSrc: '', preloaded: false };
  }

  const cached = getCachedResolvedThumb(normalizedInitial);
  if (cached) {
    const resolvedSrc = cached.needsProxy
      ? buildImageProxyUrl(cached.imageUrl)
      : cached.imageUrl;
    return {
      stage: cached.needsProxy ? 'proxied' : 'resolved-direct',
      activeSrc: resolvedSrc,
      preloaded: isImageMarkedLoaded(resolvedSrc),
    };
  }

  if (shouldResolvePageFirst(normalizedInitial)) {
    return { stage: 'resolving', activeSrc: '', preloaded: false };
  }

  return {
    stage: 'direct-no-ref',
    activeSrc: normalizedInitial,
    preloaded: isImageMarkedLoaded(normalizedInitial),
  };
}

export default function SmartProjectImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
  priority = false,
  onStatusChange,
  onResolvedUrl,
}: SmartProjectImageProps) {
  const normalizedInitial = useMemo(() => normalizeShareImageUrl(src), [src]);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const lastInitialRef = useRef(normalizedInitial);

  const initialPlan = useMemo(
    () => computeInitialState(normalizedInitial),
    [normalizedInitial]
  );

  const [stage, setStage] = useState<LoadStage>(initialPlan.stage);
  const [activeSrc, setActiveSrc] = useState<string>(initialPlan.activeSrc);
  const [loaded, setLoaded] = useState<boolean>(initialPlan.preloaded);

  useEffect(() => {
    if (lastInitialRef.current === normalizedInitial) {
      if (initialPlan.preloaded) {
        onStatusChange?.('loaded');
      }
      return;
    }
    lastInitialRef.current = normalizedInitial;

    const plan = computeInitialState(normalizedInitial);
    setStage(plan.stage);
    setActiveSrc(plan.activeSrc);
    setLoaded(plan.preloaded);

    if (plan.stage === 'failed') {
      onStatusChange?.('failed');
    } else if (plan.preloaded) {
      onStatusChange?.('loaded');
    } else {
      onStatusChange?.('loading');
    }
  }, [normalizedInitial, initialPlan.preloaded]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (stage !== 'resolving' || !normalizedInitial) return;

    let cancelled = false;

    async function resolveRemote() {
      const resolved = await resolveThumbnailRemote(normalizedInitial);
      if (cancelled) return;

      if (resolved && resolved.imageUrl) {
        if (resolved.resolvedFromPage) {
          onResolvedUrl?.(resolved.imageUrl);
        }
        const targetSrc = resolved.needsProxy
          ? buildImageProxyUrl(resolved.imageUrl)
          : resolved.imageUrl;
        setActiveSrc(targetSrc);
        setStage(resolved.needsProxy ? 'proxied' : 'resolved-direct');
        if (isImageMarkedLoaded(targetSrc)) {
          setLoaded(true);
          onStatusChange?.('loaded');
        }
        return;
      }

      setStage('failed');
      onStatusChange?.(
        'failed',
        'Could not load an image from this link. Use a direct image URL or upload one.'
      );
    }

    void resolveRemote();

    return () => {
      cancelled = true;
    };
  }, [stage, normalizedInitial]); // eslint-disable-line react-hooks/exhaustive-deps

  // Catch instant memory/HTTP cache hits immediately
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      markImageLoaded(activeSrc);
      if (!loaded) {
        setLoaded(true);
        onStatusChange?.('loaded');
      }
    }
  }, [activeSrc, stage]); // eslint-disable-line react-hooks/exhaustive-deps

  if (stage === 'failed') {
    return null;
  }

  const handleLoad = () => {
    markImageLoaded(activeSrc);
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
      setActiveSrc(buildImageProxyUrl(activeSrc));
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

      {stage !== 'resolving' && activeSrc && (
        <img
          key={`${activeSrc}::${stage}`}
          ref={imgRef}
          src={activeSrc}
          alt={alt}
          loading={priority ? 'eager' : loading}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          referrerPolicy={referrerPolicy}
          onLoad={handleLoad}
          onError={handleError}
          className={`${className} ${loaded ? 'opacity-100' : 'opacity-0 transition-opacity duration-75'}`}
        />
      )}
    </div>
  );
}
