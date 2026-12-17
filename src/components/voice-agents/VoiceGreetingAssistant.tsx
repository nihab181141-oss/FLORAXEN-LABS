import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { getVoiceGreetingForPath } from '@/config/voiceGreetings';
import { cn } from '@/lib/utils';

const VOICE_GREETING = getVoiceGreetingForPath('/voice-agents')!;

function speakFallbackFemale(text: string, onEnd: () => void) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const enPool = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    const pool = enPool.length > 0 ? enPool : voices;
    const preferred = pool.find((v) =>
      /ava|jenny|aria|samantha|victoria|sonia|google uk english female|zira|female/i.test(v.name)
    );
    if (preferred) utterance.voice = preferred;
    utterance.pitch = 1.05;
    utterance.rate = 0.96;
    utterance.onend = onEnd;
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd();
  }
}

export default function VoiceGreetingAssistant() {
  const [status, setStatus] = useState<'ready' | 'speaking' | 'blocked' | 'muted'>('ready');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isMutedRef = useRef(false);
  const hasPlayedRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  const stopPlayback = useCallback((markMuted: boolean) => {
    isMutedRef.current = markMuted;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStatus(markMuted ? 'muted' : 'ready');
  }, []);

  const playGreeting = useCallback(async (forceReplay = false) => {
    if (isMutedRef.current && !forceReplay) return;
    if (hasPlayedRef.current && !forceReplay) return;

    const audio = audioRef.current;
    if (!audio) return;

    try {
      isMutedRef.current = false;
      if (forceReplay) {
        audio.currentTime = 0;
      }
      await audio.play();
      hasPlayedRef.current = true;
      setStatus('speaking');
    } catch {
      if (!forceReplay) {
        setStatus('blocked');
      } else {
        setStatus('speaking');
        speakFallbackFemale(VOICE_GREETING.transcript, () => setStatus('ready'));
      }
    }
  }, []);

  useEffect(() => {
    const audio = new Audio(VOICE_GREETING.audioSrc);
    audio.preload = 'auto';
    audio.volume = 1;
    audioRef.current = audio;

    const handleEnded = () => {
      if (!isMutedRef.current) {
        setStatus('ready');
      }
    };
    const handleError = () => {
      setStatus('ready');
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    const startTimer = window.setTimeout(() => {
      void playGreeting(false);
    }, 220);

    const handleFirstInteraction = () => {
      if (!hasPlayedRef.current && !isMutedRef.current) {
        void playGreeting(false);
      }
    };
    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });

    return () => {
      window.clearTimeout(startTimer);
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [playGreeting]);

  return (
    <div className="mt-4 rounded-2xl bg-[#075985]/95 border border-sky-300/30 px-4 py-3.5 text-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={cn(
              'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors',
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
            <div className="flex items-center gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#CEFB3D]">
                Ava · Floraxen Voice Concierge
              </p>
              {status === 'speaking' && !prefersReducedMotion && (
                <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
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
            <p className="text-xs text-sky-100/90 mt-0.5">
              {status === 'speaking'
                ? 'Playing extended executive voice briefing...'
                : status === 'blocked'
                  ? 'Tap anywhere or press Listen Welcome to hear Ava’s executive briefing'
                  : status === 'muted'
                    ? 'Briefing paused — press Replay anytime'
                    : 'Extended studio voice briefing ready'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void playGreeting(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold transition-colors cursor-pointer min-h-[34px]"
          >
            {status === 'speaking' ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Replay</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Listen Welcome</span>
              </>
            )}
          </button>

          {status === 'speaking' && (
            <button
              type="button"
              onClick={() => stopPlayback(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors cursor-pointer min-h-[34px]"
            >
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Stop</span>
            </button>
          )}
        </div>
      </div>

      <p className="mt-2.5 pt-2.5 border-t border-white/12 text-xs text-sky-100/85 leading-relaxed">
        {VOICE_GREETING.transcript}
      </p>
    </div>
  );
}
