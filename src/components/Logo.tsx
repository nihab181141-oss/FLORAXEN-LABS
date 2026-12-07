import { useId } from 'react';
import { cn } from '@/lib/utils';

export default function Logo({
  className = 'w-8 h-8',
  hideText = false,
  light = false,
}: {
  className?: string;
  hideText?: boolean;
  light?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const strokeGradId = `floraxen-stroke-${uid}`;
  const dotGradId = `floraxen-dot-${uid}`;

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      <svg
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
        className={cn(className, 'shrink-0')}
      >
        <defs>
          {light ? (
            <>
              <linearGradient id={strokeGradId} x1="12%" y1="90%" x2="88%" y2="10%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#BAE6FD" />
              </linearGradient>
              <linearGradient id={dotGradId} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10E0A5" />
                <stop offset="100%" stopColor="#CEFB3D" />
              </linearGradient>
            </>
          ) : (
            <>
              <linearGradient id={strokeGradId} x1="12%" y1="90%" x2="88%" y2="10%">
                <stop offset="0%" stopColor="#0052FF" />
                <stop offset="55%" stopColor="#00A8FF" />
                <stop offset="100%" stopColor="#10E0A5" />
              </linearGradient>
              <linearGradient id={dotGradId} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00C4CC" />
                <stop offset="100%" stopColor="#10E0A5" />
              </linearGradient>
            </>
          )}
        </defs>

        {/* Official Open-Corner Speech Bubble */}
        <path
          d="M 52 18 H 25 Q 13 18 13 30 V 64 Q 13 76 23 76 V 90 L 38 76 H 66 Q 78 76 78 64 V 48"
          stroke={`url(#${strokeGradId})`}
          strokeWidth="7.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 3 Ascending Diagonal Launch Lines */}
        <path
          d="M 27 56 L 56 27"
          stroke={`url(#${strokeGradId})`}
          strokeWidth="7.8"
          strokeLinecap="round"
        />
        <path
          d="M 36 62 L 69 29"
          stroke={`url(#${strokeGradId})`}
          strokeWidth="7.8"
          strokeLinecap="round"
        />
        <path
          d="M 54 61 L 66 49"
          stroke={`url(#${strokeGradId})`}
          strokeWidth="7.8"
          strokeLinecap="round"
        />

        {/* Top-Right Emerald/Cyan Launch Dot */}
        <circle cx="81" cy="17" r="7.8" fill={`url(#${dotGradId})`} />
      </svg>

      {!hideText && (
        <div className="flex flex-col leading-none select-none">
          <span
            className={cn(
              'font-ethno text-base sm:text-lg font-extrabold tracking-[0.06em] uppercase',
              light ? 'text-white' : 'text-heading'
            )}
          >
            FLORAXEN
          </span>
          <span
            className={cn(
              'self-end font-sans text-[9px] sm:text-[10px] font-bold tracking-[0.38em] uppercase mt-0.5',
              light ? 'text-sky-100' : 'text-primary'
            )}
          >
            LABS
          </span>
        </div>
      )}
    </div>
  );
}
