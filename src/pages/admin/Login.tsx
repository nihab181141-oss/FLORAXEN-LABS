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
import { Loader2, ArrowLeft, ShieldCheck, AlertTriangle } from 'lucide-react';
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
      <div className="min-h-screen flex items-center justify-center bg-surface text-body font-medium">
        <Loader2 className="w-5 h-5 animate-spin mr-2 text-primary" />
        Checking owner session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-secondary/50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Seo
        title="Owner Login | Floraxen Labs"
        description="Protected Floraxen Labs Google-only owner login."
        path="/admin/login"
        noindex
      />

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <Link to="/" aria-label="Return to Floraxen Labs homepage">
            <Logo className="w-12 h-12" hideText />
          </Link>
        </div>
        <h1 className="text-center text-3xl font-extrabold text-heading tracking-tight">
          Floraxen Admin Dashboard
        </h1>
        <p className="mt-2 text-center text-sm text-body">
          Sign in with an authorized Google owner account. No password required.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface py-8 px-6 shadow-sm rounded-3xl sm:px-10 border border-border space-y-6">
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/15">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs text-body leading-relaxed space-y-1.5">
              <p className="font-semibold text-heading">Authorized Co-Owners Only</p>
              <p>Equal editing &amp; publishing permissions are enabled exclusively for:</p>
              <ul className="font-mono text-[11px] text-heading space-y-0.5">
                {ALLOWED_ADMIN_EMAILS.map((email) => (
                  <li key={email}>• {email}</li>
                ))}
              </ul>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 bg-red-50 text-red-700 p-4 rounded-2xl text-sm border border-red-200"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3.5 px-5 rounded-xl border border-border bg-white hover:bg-surface-secondary text-heading font-semibold text-sm shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin text-primary" aria-label="Signing in" />
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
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
                <span>Continue with Google</span>
              </>
            )}
          </button>

          <div className="pt-4 border-t border-border text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-body hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to public website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
