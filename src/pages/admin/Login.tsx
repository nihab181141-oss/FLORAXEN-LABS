import { useEffect, useState } from 'react';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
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

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        if (isAuthorizedAdminUser(user)) {
          navigate(from, { replace: true });
          return;
        }
        await signOut(auth);
      }
      setCheckingSession(false);
    });

    return () => unsubscribe();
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
        setError(
          `Access restricted. "${attemptedEmail}" is not an authorized Floraxen Labs administrator.`
        );
        return;
      }

      try {
        await setDoc(
          doc(db, 'users', signedInUser.uid),
          {
            email: signedInUser.email!.toLowerCase(),
            displayName: signedInUser.displayName || signedInUser.email!.split('@')[0],
            role: 'admin',
            lastLoginAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${signedInUser.uid}`);
      }

      navigate(from, { replace: true });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setError('Google sign-in popup was closed before completing login.');
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          'This domain is not yet listed in Firebase Console > Authentication > Settings > Authorized domains.'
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
        Verifying session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-secondary/50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Seo
        title="Admin Login | Floraxen Labs"
        description="Protected Floraxen Labs visual CMS login."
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
          Floraxen Visual Studio
        </h1>
        <p className="mt-2 text-center text-sm text-body">
          Authorized administrator Google sign-in only.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface py-8 px-6 shadow-sm rounded-3xl sm:px-10 border border-border space-y-6">
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/15">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs text-body leading-relaxed">
              <p className="font-semibold text-heading mb-1">Verified Allowlist Protected</p>
              <p>
                Access is restricted server-side to authorized Floraxen Labs Google accounts ({ALLOWED_ADMIN_EMAILS.length} approved administrators). Public registration is disabled.
              </p>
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
