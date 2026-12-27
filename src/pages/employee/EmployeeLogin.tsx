import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Search,
  ShieldCheck,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { auth, db, googleProvider, isAuthorizedAdminUser } from '@/lib/firebase';
import {
  claimEmployeeInviteIfExists,
  getEmployeeByUid,
  recordEmployeeLogin,
} from '@/lib/portalService';
import { getAffiliateByUid, recordAffiliateLogin } from '@/lib/affiliateService';
import { lookupApplicationStatusByEmail } from '@/lib/applicationService';
import { sendEmployeePasswordReset } from '@/lib/portalAuth';
import type { ApplicationEmailStatusRecord } from '@/types/application';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';
import GoogleSignInButton from '@/components/portal/GoogleSignInButton';

export default function EmployeeLogin() {
  const [googleLoading, setGoogleLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [unlinkedUser, setUnlinkedUser] = useState<User | null>(null);
  const [pendingApp, setPendingApp] = useState<ApplicationEmailStatusRecord | null>(null);
  const [ownerUser, setOwnerUser] = useState<User | null>(null);

  // Legacy email/password toggle (collapsed by default)
  const [showLegacy, setShowLegacy] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [legacyLoading, setLegacyLoading] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const requestedPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
  const routingRef = useRef<string | null>(null);

  const routeAuthenticatedUser = useCallback(
    async (user: User, isInteractive: boolean) => {
      if (!auth) return;
      if (routingRef.current === user.uid && !isInteractive) return;
      routingRef.current = user.uid;

      if (user.emailVerified && isAuthorizedAdminUser(user)) {
        setOwnerUser(user);
        setUnlinkedUser(null);
        setChecking(false);
        return;
      }

      try {
        // 1. Existing employee account
        const emp = await getEmployeeByUid(user.uid);
        if (emp) {
          if (emp.status === 'active') {
            if (isInteractive) await recordEmployeeLogin(emp.id);
            const target =
              requestedPath && requestedPath.startsWith('/employee') ? requestedPath : '/employee';
            navigate(target, { replace: true });
            return;
          }
          await signOut(auth);
          setUnlinkedUser(null);
          setError(
            `Your employee account is currently "${emp.status}". Please contact Floraxen Labs management.`
          );
          setChecking(false);
          return;
        }

        // 2. Pending Google employee invite (created by Admin)
        if (user.emailVerified) {
          const claimed = await claimEmployeeInviteIfExists(user);
          if (claimed) {
            const target =
              requestedPath && requestedPath.startsWith('/employee') ? requestedPath : '/employee';
            navigate(target, { replace: true });
            return;
          }
        }

        // 3. Existing affiliate account
        const aff = await getAffiliateByUid(user.uid);
        if (aff) {
          if (aff.status === 'active') {
            if (isInteractive) await recordAffiliateLogin(aff.id);
            const target =
              requestedPath && requestedPath.startsWith('/affiliate/dashboard')
                ? requestedPath
                : '/affiliate/dashboard';
            navigate(target, { replace: true });
            return;
          }
          await signOut(auth);
          setUnlinkedUser(null);
          setError(
            `Your affiliate account is currently "${aff.status}". Please contact Floraxen Labs management.`
          );
          setChecking(false);
          return;
        }

        // 4. Submitted job application status (via zero-PII SHA-256 email hash)
        if (user.email) {
          const appStatus = await lookupApplicationStatusByEmail(user.email);
          if (appStatus) {
            setPendingApp(appStatus);
            setUnlinkedUser(user);
            setOwnerUser(null);
            setChecking(false);
            return;
          }
        }

        // 5. Signed in with Google, not yet linked to employee, affiliate, or application
        setPendingApp(null);
        setUnlinkedUser(user);
        setOwnerUser(null);
      } catch (err: unknown) {
        console.error('Portal login routing error:', err);
        setPendingApp(null);
        setUnlinkedUser(user);
        setError(
          err instanceof Error && err.message.toLowerCase().includes('permission')
            ? 'Could not activate your employee workspace yet. Please ask management to re-enable Google login for your email.'
            : 'Unable to verify your workspace access right now. Please try again.'
        );
      } finally {
        routingRef.current = null;
        setChecking(false);
      }
    },
    [navigate, requestedPath]
  );

  useEffect(() => {
    if (!auth || !db) {
      setChecking(false);
      return;
    }

    const authInstance = auth;
    let active = true;

    getRedirectResult(authInstance)
      .then((res) => {
        if (active && res?.user) {
          return routeAuthenticatedUser(res.user, true);
        }
        return undefined;
      })
      .catch((err: unknown) => {
        if (active && err instanceof Error) {
          setError(err.message);
        }
      });

    const unsub = onAuthStateChanged(authInstance, (user) => {
      if (!active) return;
      if (user) {
        void routeAuthenticatedUser(user, false);
      } else {
        setUnlinkedUser(null);
        setPendingApp(null);
        setOwnerUser(null);
        setChecking(false);
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, [routeAuthenticatedUser]);

  const handleGoogleSignIn = async () => {
    setError('');
    setSuccess('');
    if (!auth || !db) {
      setError('Firebase Authentication is not configured.');
      return;
    }

    setGoogleLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!cred.user.emailVerified) {
        await signOut(auth);
        setError('Your Google account email is not verified.');
        return;
      }
      await routeAuthenticatedUser(cred.user, true);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr: unknown) {
          setError(
            redirectErr instanceof Error
              ? redirectErr.message
              : 'Unable to open Google sign-in.'
          );
        }
      } else if (code === 'auth/popup-closed-by-user') {
        setError('Google sign-in popup was closed before completing login.');
      } else if (code === 'auth/unauthorized-domain') {
        setError(
          'This domain is not yet authorized in Firebase Console -> Authentication -> Settings -> Authorized domains.'
        );
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    if (!auth) return;
    setError('');
    setSuccess('');
    await signOut(auth);
    setUnlinkedUser(null);
    setPendingApp(null);
    setOwnerUser(null);
  };

  const handleLegacyLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      setError('Firebase Authentication is not configured.');
      return;
    }
    setError('');
    setSuccess('');
    setLegacyLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await routeAuthenticatedUser(cred.user, true);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setError('Incorrect email or password. Try "Continue with Google" instead.');
      } else if (code === 'auth/operation-not-allowed') {
        setError('Email/Password sign-in is disabled. Please use "Continue with Google".');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a few minutes or use Google Sign-In.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in.');
      }
    } finally {
      setLegacyLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLegacyLoading(true);
    try {
      const res = await sendEmployeePasswordReset(email);
      if (res.ok) {
        setSuccess(
          'If this is a legacy employee email account, password reset instructions have been sent.'
        );
      } else {
        setError(res.error || 'Could not send reset email.');
      }
    } finally {
      setLegacyLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center sky-hero">
        <div className="inline-flex items-center gap-2.5 bg-white text-heading px-6 py-3.5 rounded-full shadow-md text-sm font-semibold">
          <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" aria-hidden="true" />
          <span>Checking portal session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen sky-hero flex flex-col justify-between py-10 px-4 sm:px-6 lg:px-8">
      <Seo
        title="Employee & Affiliate Portal Login | Floraxen Labs"
        description="Sign in to the Floraxen Labs Employee Workspace or Global Affiliate Partner Dashboard with Google."
        path="/employee/login"
        noindex
      />

      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-2 sm:gap-4">
        <Link to="/" aria-label="Floraxen Labs Home" className="inline-flex items-center shrink-0">
          <Logo className="w-8 h-8 sm:w-9 sm:h-9" light />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/95 hover:bg-white text-heading px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-bold shadow-sm transition-all whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Public Website</span>
        </Link>
      </div>

      <div className="w-full max-w-md mx-auto my-8">
        <div className="text-center mb-6">
          <h1 className="font-sugo text-4xl min-[380px]:text-5xl sm:text-6xl font-black uppercase text-white leading-[0.88] tracking-tight">
            Partner{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
              workspace
            </span>
          </h1>
          <p className="mt-3 text-sm text-white/92 font-medium max-w-sm mx-auto">
            One-click Google Sign-In for Floraxen Labs Employees and Global Affiliate Partners.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-[0_20px_50px_rgba(3,105,161,0.22)] space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 bg-red-50 text-red-700 p-3.5 rounded-2xl text-xs sm:text-sm border border-red-200"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2.5 bg-emerald-50 text-emerald-800 p-3.5 rounded-2xl text-xs sm:text-sm border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{success}</span>
            </div>
          )}

          {ownerUser ? (
            <div className="space-y-4 text-center">
              <div className="rounded-2xl bg-[#F4F9FD] border border-sky-200/80 p-4 space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#075985]">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Owner Account Signed In</span>
                </div>
                <p className="text-sm font-bold text-heading break-all">{ownerUser.email}</p>
              </div>
              <Link
                to="/admin"
                className="studio-btn-lime w-full min-h-[50px]"
              >
                <span>Open Admin Dashboard</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
              <button
                type="button"
                onClick={handleSwitchAccount}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Use a Different Google Account</span>
              </button>
            </div>
          ) : unlinkedUser && pendingApp ? (
            <div className="space-y-4">
              {pendingApp.status === 'Rejected' ? (
                <div className="rounded-2xl bg-red-50/80 border border-red-200 p-4 space-y-2 text-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-extrabold">
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Application Not Selected</span>
                  </div>
                  <p className="text-sm font-extrabold text-heading break-all">
                    {unlinkedUser.email}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Your application for <strong className="text-heading">{pendingApp.positionApplied}</strong> was not selected at this time. You can view the full decision letter or apply again anytime.
                  </p>
                  <p className="text-[11px] font-mono font-bold text-slate-500 pt-1">
                    Tracking ID: {pendingApp.trackingCode}
                  </p>
                </div>
              ) : pendingApp.status === 'Accepted' ? (
                <div className="rounded-2xl bg-emerald-50/90 border border-emerald-200 p-4 space-y-2 text-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Application Approved</span>
                  </div>
                  <p className="text-sm font-extrabold text-heading break-all">
                    {unlinkedUser.email}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    Your application for <strong className="text-heading">{pendingApp.positionApplied}</strong> has been approved! Your workspace invite is being finalized — please refresh and sign in again shortly or contact management.
                  </p>
                  <p className="text-[11px] font-mono font-bold text-slate-500 pt-1">
                    Tracking ID: {pendingApp.trackingCode}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl bg-amber-50/85 border border-amber-200 p-4 space-y-2 text-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {pendingApp.status === 'Under Review'
                        ? 'Application Under Review'
                        : 'Application Pending Review'}
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-heading break-all">
                    {unlinkedUser.email}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    We received your application for{' '}
                    <strong className="text-heading">{pendingApp.positionApplied}</strong>. It is currently{' '}
                    <strong className="text-heading">{pendingApp.status.toLowerCase()}</strong> by Floraxen Labs management. As soon as your application is approved, you will be able to sign in directly with this Google account.
                  </p>
                  <p className="text-[11px] font-mono font-bold text-slate-500 pt-1">
                    Tracking ID: {pendingApp.trackingCode}
                  </p>
                </div>
              )}

              <Link
                to={`/apply/form?track=${encodeURIComponent(pendingApp.trackingCode)}`}
                className="studio-btn-lime w-full min-h-[50px]"
              >
                <span className="inline-flex items-center gap-2">
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Check Live Status</span>
                </span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>

              {pendingApp.status === 'Accepted' && (
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setChecking(true);
                    void routeAuthenticatedUser(unlinkedUser, true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-800 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Try Entering Portal Again</span>
                </button>
              )}

              {pendingApp.status === 'Rejected' && (
                <Link
                  to="/apply/form"
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full border border-sky-200 bg-[#F4F9FD] hover:bg-sky-100 text-xs font-bold text-[#075985]"
                >
                  <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Submit a New Application</span>
                </Link>
              )}

              <button
                type="button"
                onClick={handleSwitchAccount}
                className="w-full inline-flex items-center justify-center gap-1.5 py-3 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Use a Different Google Account</span>
              </button>
            </div>
          ) : unlinkedUser ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#F4F9FD] border border-sky-200/80 p-4 space-y-1.5 text-center">
                <p className="text-sm font-extrabold text-heading">
                  No workspace linked to {unlinkedUser.email} yet
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Want to join our team as an employee? Apply first and wait for management approval. Or join our free affiliate program right now!
                </p>
              </div>

              <Link
                to="/apply"
                className="studio-btn-lime w-full min-h-[50px]"
              >
                <span className="inline-flex items-center gap-2">
                  <Briefcase className="w-4 h-4" aria-hidden="true" />
                  <span>Apply as Employee</span>
                </span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>

              <Link
                to="/affiliate/register"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full border border-sky-200 bg-[#F4F9FD] hover:bg-sky-100 text-xs font-bold text-[#075985]"
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Join Affiliate Program (Free)</span>
              </Link>

              <button
                type="button"
                onClick={handleSwitchAccount}
                className="w-full inline-flex items-center justify-center gap-1.5 py-3 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Use a Different Google Account</span>
              </button>
            </div>
          ) : (
            <>
              {/* Primary 1-Click Google Sign-In */}
              <GoogleSignInButton
                onClick={handleGoogleSignIn}
                loading={googleLoading}
                label="Continue with Google"
                loadingLabel="Signing in with Google..."
              />

              <p className="text-center text-xs text-slate-500">
                No password required. Employees and affiliates are routed automatically.
              </p>

              <div className="pt-3 border-t border-slate-100 text-center">
                <p className="text-xs text-slate-600">
                  Want to earn by referring clients?{' '}
                  <Link
                    to="/affiliate/register"
                    className="text-[#0284C7] font-bold hover:underline"
                  >
                    Join Affiliate Program
                  </Link>
                </p>
              </div>

              {/* Collapsed Legacy Email/Password Option */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowLegacy((prev) => !prev);
                    setError('');
                    setSuccess('');
                  }}
                  className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-heading cursor-pointer py-1"
                >
                  {showLegacy ? (
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Have an older email &amp; password account?</span>
                </button>

                {showLegacy && (
                  <div className="mt-4 space-y-4">
                    {resetMode ? (
                      <form onSubmit={handleReset} className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Legacy Employee Email
                          </label>
                          <input
                            required
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-heading focus:outline-none focus:border-[#0284C7]"
                            placeholder="you@gmail.com"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={legacyLoading}
                          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-xs cursor-pointer disabled:opacity-50"
                        >
                          <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{legacyLoading ? 'Sending...' : 'Send Reset Email'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetMode(false);
                            setError('');
                            setSuccess('');
                          }}
                          className="w-full text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
                        >
                          Back to password sign-in
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handleLegacyLogin} className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Email Address
                          </label>
                          <input
                            required
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-heading focus:outline-none focus:border-[#0284C7]"
                            placeholder="you@gmail.com"
                          />
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-bold text-slate-700">Password</label>
                            <button
                              type="button"
                              onClick={() => {
                                setResetMode(true);
                                setError('');
                                setSuccess('');
                              }}
                              className="text-[11px] font-bold text-[#0284C7] hover:underline cursor-pointer"
                            >
                              Forgot?
                            </button>
                          </div>
                          <input
                            required
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-heading focus:outline-none focus:border-[#0284C7]"
                            placeholder="Enter your password"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={legacyLoading}
                          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
                        >
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{legacyLoading ? 'Signing in...' : 'Sign In with Password'}</span>
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <p className="text-center text-xs font-semibold text-heading/70">
        © {new Date().getFullYear()} Floraxen Labs · Employee &amp; Affiliate Portal
      </p>
    </div>
  );
}
