import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { getVoiceGreetingForPath } from '@/config/voiceGreetings';
import { cn } from '@/lib/utils';

export default function PageVoiceConcierge() {
  const { pathname } = useLocation();
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const greeting = normalizedPath === '/voice-agents' ? null : getVoiceGreetingForPath(normalizedPath);

  const [status, setStatus] = useState<'ready' | 'speaking' | 'blocked' | 'muted'>('ready');
  const [expandedTranscript, setExpandedTranscript] = useState(false);
  const [minimized, setMinimized] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userSilencedRef = useRef(false);
  const playedRouteRef = useRef<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const stopAudio = useCallback((markSilenced: boolean) => {
    if (markSilenced) {
      userSilencedRef.current = true;
    }
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setStatus(markSilenced ? 'muted' : 'ready');
  }, []);

  const playRouteAudio = useCallback(
    async (forceManual = false) => {
      if (!greeting) return;
      if (userSilencedRef.current && !forceManual) return;
      if (playedRouteRef.current === greeting.route && !forceManual) return;

      const audio = audioRef.current;
      if (!audio) return;

      try {
        if (forceManual) {
          userSilencedRef.current = false;
          audio.currentTime = 0;
        }
        await audio.play();
        playedRouteRef.current = greeting.route;
        setStatus('speaking');
      } catch {
        if (!forceManual) {
          setStatus('blocked');
        }
      }
    },
    [greeting]
  );

  useEffect(() => {
    if (!greeting) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      playedRouteRef.current = null;
      return;
    }

    const audio = new Audio(greeting.audioSrc);
    audio.preload = 'auto';
    audio.volume = 1;
    audioRef.current = audio;
    setStatus(userSilencedRef.current ? 'muted' : 'ready');

    const handleEnded = () => {
      if (!userSilencedRef.current) {
        setStatus('ready');
      }
    };
    const handleError = () => {
      setStatus('ready');
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    const bootTimer = window.setTimeout(() => {
      void playRouteAudio(false);
    }, 260);

    const handleFirstInteraction = () => {
      if (!userSilencedRef.current && playedRouteRef.current !== greeting.route) {
        void playRouteAudio(false);
      }
    };
    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });

    return () => {
      window.clearTimeout(bootTimer);
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.src = '';
      if (audioRef.current === audio) {
        audioRef.current = null;
      }
    };
  }, [greeting, playRouteAudio]);

  if (!greeting) return null;

  if (minimized) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={() => setMinimized(false)}
          aria-label={`Open Ava Voice Guide for ${greeting.pageLabel}`}
          className="inline-flex items-center gap-2 rounded-full bg-[#075985] hover:bg-[#0284C7] text-white border border-sky-300/35 px-4 py-2.5 text-xs font-extrabold shadow-lg transition-all cursor-pointer min-h-[44px]"
        >
          <Volume2 className="w-4 h-4 text-[#CEFB3D] shrink-0" aria-hidden="true" />
          <span>Ava · {greeting.pageLabel}</span>
          {status === 'speaking' && !prefersReducedMotion && (
            <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
              {[0.5, 1, 0.7].map((scale, i) => (
                <motion.span
                  key={i}
                  className="w-0.5 h-full rounded-full bg-[#CEFB3D] origin-bottom"
                  animate={{ scaleY: [0.3, scale, 0.35] }}
                  transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.12 }}
                />
              ))}
            </span>
          )}
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label={`Ava Voice Assistant for ${greeting.pageLabel}`}
      className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-[350px] rounded-2xl bg-[#075985]/95 backdrop-blur-md border border-sky-300/30 p-3.5 text-white shadow-[0_14px_34px_rgba(7,89,133,0.34)]"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={cn(
              'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors',
              status === 'speaking' ? 'bg-[#CEFB3D] text-heading' : 'bg-white/15 text-[#CEFB3D]'
            )}
          >
            {status === 'muted' ? (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#CEFB3D] truncate">
                Ava · {greeting.pageLabel}
              </p>
              {status === 'speaking' && !prefersReducedMotion && (
                <span className="inline-flex items-end gap-0.5 h-2.5 shrink-0" aria-hidden="true">
                  {[0.5, 1, 0.7, 0.9].map((scale, i) => (
                    <motion.span
                      key={i}
                      className="w-0.5 h-full rounded-full bg-[#CEFB3D] origin-bottom"
                      animate={{ scaleY: [0.3, scale, 0.35] }}
                      transition={{ duration: 0.75, repeat: Infinity, delay: i * 0.12 }}
                    />
                  ))}
                </span>
              )}
            </div>
            <p className="text-[11px] text-sky-100/90 leading-snug truncate">
              {status === 'speaking'
                ? 'Speaking page welcome guide...'
                : status === 'blocked'
                  ? 'Tap Listen or page to play greeting'
                  : status === 'muted'
                    ? 'Voice guide paused'
                    : 'Dedicated page voice ready'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMinimized(true)}
          aria-label="Minimize voice concierge"
          className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-sky-100 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {expandedTranscript && (
        <p className="mt-2.5 pt-2.5 border-t border-white/15 text-xs text-sky-50/90 leading-relaxed max-h-28 overflow-y-auto">
          {greeting.transcript}
        </p>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void playRouteAudio(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold transition-colors cursor-pointer min-h-[32px]"
          >
            {status === 'speaking' ? (
              <>
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Replay</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3" aria-hidden="true" />
                <span>Listen</span>
              </>
            )}
          </button>

          {status === 'speaking' && (
            <button
              type="button"
              onClick={() => stopAudio(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors cursor-pointer min-h-[32px]"
            >
              <Pause className="w-3 h-3" aria-hidden="true" />
              <span>Stop</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setExpandedTranscript((v) => !v)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-100 hover:text-[#CEFB3D] transition-colors cursor-pointer py-1"
        >
          <span>{expandedTranscript ? 'Hide Script' : 'Read Script'}</span>
          {expandedTranscript ? (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </aside>
  );
}
