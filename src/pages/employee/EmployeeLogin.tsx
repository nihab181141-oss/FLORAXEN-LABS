import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Loader2, Lock } from 'lucide-react';
import { auth, db, isAuthorizedAdminUser } from '@/lib/firebase';
import { getEmployeeByUid, recordEmployeeLogin } from '@/lib/portalService';
import { getAffiliateByUid, recordAffiliateLogin } from '@/lib/affiliateService';
import { sendEmployeePasswordReset } from '@/lib/portalAuth';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';

export default function EmployeeLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const requestedPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  useEffect(() => {
    if (!auth || !db) {
      setChecking(false);
      return;
    }
    const authInstance = auth;
    let active = true;
    const unsub = onAuthStateChanged(authInstance, async (user) => {
      if (!active) return;
      if (user) {
        // Don't auto-redirect owners into the employee/affiliate shell
        if (isAuthorizedAdminUser(user)) {
          setChecking(false);
          return;
        }
        try {
          const emp = await getEmployeeByUid(user.uid);
          if (emp) {
            if (emp.status === 'active') {
              const target = requestedPath && requestedPath.startsWith('/employee') ? requestedPath : '/employee';
              if (active) navigate(target, { replace: true });
              return;
            }
            await signOut(authInstance);
            if (active) {
              setError(`Your employee account is currently "${emp.status}". Please contact Floraxen Labs management.`);
            }
            if (active) setChecking(false);
            return;
          }

          const aff = await getAffiliateByUid(user.uid);
          if (aff) {
            if (aff.status === 'active') {
              const target =
                requestedPath && requestedPath.startsWith('/affiliate/dashboard')
                  ? requestedPath
                  : '/affiliate/dashboard';
              if (active) navigate(target, { replace: true });
              return;
            }
            await signOut(authInstance);
            if (active) {
              setError(`Your affiliate account is currently "${aff.status}". Please contact Floraxen Labs management.`);
            }
            if (active) setChecking(false);
            return;
          }

          await signOut(authInstance);
          if (active) {
            setError('No active employee or affiliate account is linked to this login.');
          }
        } catch {
          await signOut(authInstance);
        }
      }
      if (active) setChecking(false);
    });
    return () => {
      active = false;
      unsub();
    };
  }, [navigate, requestedPath]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      setError('Firebase Authentication is not configured.');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const emp = await getEmployeeByUid(cred.user.uid);
      if (emp) {
        if (emp.status !== 'active') {
          await signOut(auth);
          setError(`Your employee account status is "${emp.status}". Portal access is currently disabled.`);
          return;
        }
        await recordEmployeeLogin(emp.id);
        const target = requestedPath && requestedPath.startsWith('/employee') ? requestedPath : '/employee';
        navigate(target, { replace: true });
        return;
      }

      const aff = await getAffiliateByUid(cred.user.uid);
      if (aff) {
        if (aff.status !== 'active') {
          await signOut(auth);
          setError(`Your affiliate account status is "${aff.status}". Please contact Floraxen Labs management.`);
          return;
        }
        await recordAffiliateLogin(aff.id);
        const target =
          requestedPath && requestedPath.startsWith('/affiliate/dashboard')
            ? requestedPath
            : '/affiliate/dashboard';
        navigate(target, { replace: true });
        return;
      }

      await signOut(auth);
      setError('No employee or affiliate profile is linked to this account. Contact management.');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError('Incorrect email or password. Please try again.');
      } else if (code === 'auth/operation-not-allowed') {
        setError('Email/Password sign-in is not yet enabled in Firebase Console. Ask your administrator to enable it.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a few minutes and try again.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await sendEmployeePasswordReset(email);
      if (res.ok) {
        setSuccess('If this is an active employee email, password reset instructions have been sent. (Affiliate partners must contact Floraxen Labs Admin for password recovery.)');
      } else {
        setError(res.error || 'Could not send reset email.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center sky-hero">
        <div className="inline-flex items-center gap-2.5 bg-white text-heading px-6 py-3.5 rounded-full shadow-md text-sm font-semibold">
          <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" />
          <span>Checking portal session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen sky-hero flex flex-col justify-between py-10 px-4 sm:px-6 lg:px-8">
      <Seo
        title="Employee & Affiliate Portal Login | Floraxen Labs"
        description="Sign in to the Floraxen Labs Employee Workspace or Global Affiliate Partner Dashboard."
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
            {resetMode
              ? 'Employee password reset only. Affiliate partners must contact Admin for password recovery.'
              : 'Unified sign-in for Floraxen Labs Employees and Global Affiliate Partners.'}
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-[0_20px_50px_rgba(3,105,161,0.22)] space-y-5">
          {error && (
            <div role="alert" className="flex items-start gap-2.5 bg-red-50 text-red-700 p-3.5 rounded-2xl text-xs sm:text-sm border border-red-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2.5 bg-emerald-50 text-emerald-800 p-3.5 rounded-2xl text-xs sm:text-sm border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {resetMode ? (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                <strong>Affiliate Partners:</strong> Self-service password renewal is disabled for affiliate accounts. Please message Floraxen Labs management if you lose your credentials.
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Official Employee Email</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-heading focus:outline-none focus:border-[#0284C7]"
                  placeholder="you@company.com"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
              >
                <KeyRound className="w-4 h-4" />
                <span>{loading ? 'Sending Reset Link...' : 'Send Employee Reset Email'}</span>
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
                Back to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Email / Gmail Address</label>
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-heading focus:outline-none focus:border-[#0284C7]"
                  placeholder="you@gmail.com"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(true);
                      setError('');
                      setSuccess('');
                    }}
                    className="text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
                  >
                    Employee reset?
                  </button>
                </div>
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-heading focus:outline-none focus:border-[#0284C7]"
                  placeholder="Enter your password"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-between gap-3 pl-5 pr-2 py-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading font-extrabold text-sm shadow-sm transition-all disabled:opacity-50 cursor-pointer min-h-[50px]"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-[#075985]" />
                  <span>{loading ? 'Signing in...' : 'Sign In to Portal'}</span>
                </span>
                <span className="w-9 h-9 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                </span>
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-slate-100 text-center space-y-1.5">
            <p className="text-xs text-slate-600">
              Want to earn by referring clients?{' '}
              <Link to="/affiliate/register" className="text-[#0284C7] font-bold hover:underline">
                Join Affiliate Program
              </Link>
            </p>
            <p className="text-[11px] text-slate-500">
              Your workspace is routed automatically based on your account type.
            </p>
          </div>
        </div>
      </div>

      <p className="text-center text-xs font-semibold text-heading/70">
        © {new Date().getFullYear()} Floraxen Labs · Employee &amp; Affiliate Portal
      </p>
    </div>
  );
}
