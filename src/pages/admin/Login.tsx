import { useEffect, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Loader2, ArrowLeft, ShieldCheck, AlertTriangle, ArrowRight } from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  ALLOWED_ADMIN_EMAILS,
  isAuthorizedAdminUser,
  OperationType,
  handleFirestoreError,
} from '@/lib/firebase';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';

async function syncVerifiedOwnerProfile(user: User) {
  if (!db || !user.email) return;
  try {
    await setDoc(
      doc(db, 'users', user.uid),
      {
        email: user.email.toLowerCase(),
        displayName: user.displayName || user.email.split('@')[0],
        role: 'admin',
        lastLoginAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
  }
}

export default function Login() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/admin';

  useEffect(() => {
    if (!auth) {
      setCheckingSession(false);
      return;
    }

    const authInstance = auth;
    let active = true;

    async function completeAuthCheck(user: User | null) {
      if (!active) return;
      if (user) {
        if (!user.emailVerified) {
          await signOut(authInstance);
          if (active) {
            setError('Your Google account email is not verified. Access denied.');
            setCheckingSession(false);
          }
          return;
        }
        if (!isAuthorizedAdminUser(user)) {
          const attemptedEmail = user.email || 'unknown account';
          await signOut(authInstance);
          if (active) {
            setError(`Access restricted. "${attemptedEmail}" is not one of the two owner accounts.`);
            setCheckingSession(false);
          }
          return;
        }

        await syncVerifiedOwnerProfile(user);
        if (active) {
          navigate(from, { replace: true });
        }
        return;
      }
      if (active) {
        setCheckingSession(false);
      }
    }

    getRedirectResult(authInstance)
      .then((res) => {
        if (res?.user) {
          return completeAuthCheck(res.user);
        }
        return undefined;
      })
      .catch((err: unknown) => {
        if (active && err instanceof Error) {
          setError(err.message);
        }
      });

    const unsubscribe = onAuthStateChanged(authInstance, (user) => {
      void completeAuthCheck(user);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [from, navigate]);

  const handleGoogleSignIn = async () => {
    setError('');

    if (!auth || !db) {
      setError('Firebase Authentication is not configured in this environment.');
      return;
    }

    setLoading(true);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const signedInUser = credential.user;

      if (!signedInUser.emailVerified) {
        await signOut(auth);
        setError('Your Google account email is not verified. Access denied.');
        return;
      }

      if (!isAuthorizedAdminUser(signedInUser)) {
        const attemptedEmail = signedInUser.email || 'unknown account';
        await signOut(auth);
        setError(`Access restricted. "${attemptedEmail}" is not one of the two owner accounts.`);
        return;
      }

      await syncVerifiedOwnerProfile(signedInUser);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr: unknown) {
          setError(redirectErr instanceof Error ? redirectErr.message : 'Unable to redirect to Google sign-in.');
        }
      } else if (code === 'auth/popup-closed-by-user') {
        setError('Google sign-in popup was closed before completing login.');
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          'Add this domain under Firebase Console -> Authentication -> Settings -> Authorized domains.'
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Unable to sign in with Google.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center sky-hero text-white font-semibold">
        <div className="inline-flex items-center gap-2.5 bg-white text-heading px-6 py-3.5 rounded-full shadow-[0_14px_34px_rgba(3,105,161,0.2)] text-sm">
          <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" />
          <span>Checking owner session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen sky-hero flex flex-col justify-between py-10 px-4 sm:px-6 lg:px-8">
      <Seo
        title="Owner Login | Floraxen Labs"
        description="Protected Floraxen Labs Google-only owner login."
        path="/admin/login"
        noindex
      />

      {/* Top Brand Bar matching real website */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-2 sm:gap-4">
        <Link to="/" aria-label="Return to Floraxen Labs homepage" className="inline-flex items-center shrink-0">
          <Logo className="w-8 h-8 sm:w-9 sm:h-9" light />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/95 hover:bg-white text-heading px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-bold shadow-sm transition-all whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Live Website</span>
        </Link>
      </div>

      {/* Main Centered Studio Card */}
      <div className="w-full max-w-md mx-auto my-8">
        <div className="text-center mb-6">
          <h1 className="font-sugo text-4xl min-[380px]:text-5xl sm:text-6xl font-black uppercase text-white leading-[0.88] tracking-tight [text-wrap:balance]">
            Floraxen Admin{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
              studio
            </span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/92 font-medium max-w-sm mx-auto leading-relaxed">
            Sign in with Google to visually edit pages, manage SEO &amp; media, and review client inquiries.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-[0_20px_50px_rgba(3,105,161,0.22)] space-y-5">
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#F4F9FD] border border-sky-200/70">
            <div className="w-9 h-9 rounded-xl bg-[#0284C7] text-[#CEFB3D] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="text-xs text-body leading-relaxed space-y-1.5 min-w-0">
              <p className="font-bold text-heading">Authorized Co-Owners Only</p>
              <p>Equal full permissions are enabled exclusively for:</p>
              <ul className="font-mono text-[11px] text-[#075985] font-semibold space-y-0.5 break-all">
                {ALLOWED_ADMIN_EMAILS.map((email) => (
                  <li key={email}>• {email}</li>
                ))}
              </ul>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 bg-red-50 text-red-700 p-4 rounded-2xl text-xs sm:text-sm border border-red-200"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-between gap-3 pl-5 pr-2 py-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading font-extrabold text-sm shadow-[0_8px_22px_rgba(3,105,161,0.14)] hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0284C7] disabled:opacity-50 cursor-pointer min-h-[52px]"
          >
            <span className="inline-flex items-center gap-3">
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
              <span>{loading ? 'Signing in with Google...' : 'Continue with Google'}</span>
            </span>

            <span className="w-9 h-9 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>

      <p className="text-center text-xs font-semibold text-heading/70">
        © {new Date().getFullYear()} Floraxen Labs · Protected Owner Workspace
      </p>
    </div>
  );
}
