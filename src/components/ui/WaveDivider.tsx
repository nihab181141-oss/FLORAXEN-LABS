interface WaveDividerProps {
  /** Background color the wave flows INTO (i.e. the next section's bg) */
  fill?: string;
  flip?: boolean;
  className?: string;
}

/**
 * A soft, organic wave divider used between sections instead of hard
 * straight edges — this is Floraxen's signature layout motif.
 */
export default function WaveDivider({ fill = "#FDF8F3", flip = false, className = "" }: WaveDividerProps) {
  return (
    <div
      className={`relative w-full overflow-hidden leading-none pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        className={`w-full h-[70px] md:h-[110px] ${flip ? "rotate-180" : ""}`}
        viewBox="0 0 1440 110"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,32 C240,90 480,0 720,28 C960,56 1200,10 1440,40 L1440,110 L0,110 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}
