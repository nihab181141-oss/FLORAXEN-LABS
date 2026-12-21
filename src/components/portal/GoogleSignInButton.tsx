import { ArrowRight, Loader2 } from 'lucide-react';

interface GoogleSignInButtonProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  label?: string;
  loadingLabel?: string;
  className?: string;
}

/**
 * Reusable studio pill "Continue with Google" button matching the owner login design.
 */
export default function GoogleSignInButton({
  onClick,
  loading = false,
  disabled = false,
  label = 'Continue with Google',
  loadingLabel = 'Signing in with Google...',
  className = '',
}: GoogleSignInButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className={`w-full flex items-center justify-between gap-3 pl-4 pr-2 py-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading font-extrabold text-sm shadow-[0_8px_22px_rgba(3,105,161,0.14)] hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0284C7] disabled:opacity-50 disabled:hover:translate-y-0 cursor-pointer min-h-[52px] ${className}`}
    >
      <span className="inline-flex items-center gap-3 min-w-0">
        <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 shadow-xs">
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" aria-label="Signing in" />
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
          )}
        </span>
        <span className="truncate">{loading ? loadingLabel : label}</span>
      </span>

      <span className="w-9 h-9 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </span>
    </button>
  );
}
