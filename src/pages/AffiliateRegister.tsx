import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';
import GoogleSignInButton from '@/components/portal/GoogleSignInButton';
import { CONTACT_INFO } from '@/config/contact';
import { auth, googleProvider, isAuthorizedAdminUser } from '@/lib/firebase';
import {
  DEFAULT_AFFILIATE_SETTINGS,
  PAYOUT_METHODS,
  type AffiliateSettingsRecord,
} from '@/types/affiliate';
import {
  getAffiliateByUid,
  registerAffiliateWithGoogle,
  subscribeAffiliateSettings,
} from '@/lib/affiliateService';
import { sendAffiliateWelcomeEmail } from '@/lib/emailNotifyClient';
import { claimEmployeeInviteIfExists, getEmployeeByUid } from '@/lib/portalService';
import { BTN_ACCENT, BTN_OUTLINE, INPUT_CLASS, LABEL_CLASS } from '@/components/portal/PortalUi';

export default function AffiliateRegister() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<AffiliateSettingsRecord>({
    ...DEFAULT_AFFILIATE_SETTINGS,
    updatedAt: null,
  });

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Ultra-short required fields (no email, no password!)
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [country, setCountry] = useState('Bangladesh');
  const [bkashNumber, setBkashNumber] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');

  // Optional fields collapsed by default
  const [showOptional, setShowOptional] = useState(false);
  const [altContact, setAltContact] = useState('');
  const [altPaymentMethod, setAltPaymentMethod] = useState('');
  const [altPaymentAccount, setAltPaymentAccount] = useState('');
  const [experience, setExperience] = useState('');
  const [clientPlan, setClientPlan] = useState('');
  const [notes, setNotes] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const unsub = subscribeAffiliateSettings((data) => setSettings(data));
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!auth) {
      setCheckingAuth(false);
      return;
    }

    const authInstance = auth;
    let active = true;

    async function inspectUser(user: User | null) {
      if (!active) return;
      if (!user) {
        setGoogleUser(null);
        setCheckingAuth(false);
        return;
      }

      if (!user.emailVerified || !user.email) {
        await signOut(authInstance);
        if (active) {
          setGoogleUser(null);
          setError('Please sign in with a verified Google account.');
          setCheckingAuth(false);
        }
        return;
      }

      // If this user is already registered as an affiliate or employee, take them straight in.
      if (!isAuthorizedAdminUser(user)) {
        try {
          const existingAffiliate = await getAffiliateByUid(user.uid);
          if (existingAffiliate) {
            if (existingAffiliate.status === 'active') {
              if (active) navigate('/affiliate/dashboard', { replace: true });
              return;
            }
            if (active) {
              setError(`Your affiliate account is currently "${existingAffiliate.status}". Please contact Floraxen Labs management.`);
              setGoogleUser(null);
              setCheckingAuth(false);
            }
            return;
          }

          const existingEmployee = await getEmployeeByUid(user.uid);
          if (existingEmployee && existingEmployee.status === 'active') {
            if (active) navigate('/employee', { replace: true });
            return;
          }

          const claimedEmployee = await claimEmployeeInviteIfExists(user);
          if (claimedEmployee) {
            if (active) navigate('/employee', { replace: true });
            return;
          }
        } catch {
          // Proceed to onboarding form cleanly
        }
      }

      if (active) {
        setGoogleUser(user);
        setFullName((prev) => prev || user.displayName || '');
        setCheckingAuth(false);
      }
    }

    getRedirectResult(authInstance)
      .then((res) => {
        if (res?.user) return inspectUser(res.user);
        return undefined;
      })
      .catch((err: unknown) => {
        if (active && err instanceof Error) {
          setError(err.message);
        }
      });

    const unsubAuth = onAuthStateChanged(authInstance, (user) => {
      void inspectUser(user);
    });

    return () => {
      active = false;
      unsubAuth();
    };
  }, [navigate]);

  const handleGoogleContinue = async () => {
    setError('');
    if (!auth) {
      setError('Authentication is not configured in this environment.');
      return;
    }

    setGoogleLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!cred.user.emailVerified || !cred.user.email) {
        await signOut(auth);
        setError('Please choose a verified Google account.');
        return;
      }
      // onAuthStateChanged will route existing users or show Step 2 form
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr: unknown) {
          setError(
            redirectErr instanceof Error
              ? redirectErr.message
              : 'Unable to open Google Sign-In.'
          );
        }
      } else if (code === 'auth/popup-closed-by-user') {
        setError('Google sign-in popup was closed before completing.');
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
    await signOut(auth);
    setGoogleUser(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!googleUser || !googleUser.email) {
      setError('Please continue with Google first.');
      return;
    }

    const cleanName = fullName.trim();
    const cleanWhatsapp = whatsapp.trim();
    const cleanCountry = country.trim();
    const cleanBkash = bkashNumber.trim();
    const cleanFacebook = facebookUrl.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanWhatsapp.length < 5) {
      setError('Please enter a valid WhatsApp number with country code.');
      return;
    }
    if (cleanCountry.length < 2) {
      setError('Please enter your country.');
      return;
    }
    if (cleanBkash.length < 4) {
      setError('Please enter your bKash number or primary payout account.');
      return;
    }
    if (cleanFacebook.length < 4) {
      setError('Please enter your Facebook profile link.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please agree to the Affiliate Program Terms & Conditions.');
      return;
    }

    setSubmitting(true);
    try {
      const { affiliate } = await registerAffiliateWithGoogle(googleUser, {
        fullName: cleanName,
        whatsapp: cleanWhatsapp,
        country: cleanCountry,
        bkashNumber: cleanBkash,
        facebookUrl: cleanFacebook,
        altContact,
        altPaymentMethod: altPaymentMethod || undefined,
        altPaymentAccount: altPaymentAccount || undefined,
        experience,
        clientPlan,
        notes,
      });

      // Dispatch branded welcome email + admin copy from floraxenlabs@gmail.com (non-blocking)
      try {
        await Promise.race([
          sendAffiliateWelcomeEmail(googleUser, {
            fullName: cleanName,
            email: affiliate.email,
            affiliateCode: affiliate.affiliateCode,
            country: cleanCountry,
            whatsapp: cleanWhatsapp,
            bkashNumber: cleanBkash,
            altPaymentMethod: altPaymentMethod || undefined,
            altPaymentAccount: altPaymentAccount || undefined,
          }),
          new Promise((resolve) => window.setTimeout(resolve, 4500)),
        ]);
      } catch {
        // Never block affiliate onboarding if email delivery is unconfigured or slow
      }

      navigate('/affiliate/dashboard', { replace: true });
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to activate your affiliate account right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const userInitial = (googleUser?.displayName || googleUser?.email || 'G')[0].toUpperCase();

  return (
    <div className="min-h-screen bg-[#F4F9FD] flex flex-col">
      <Seo
        title="Join Affiliate Program | Floraxen Labs"
        description="Join the Floraxen Labs Global Affiliate Program free in seconds using Google Sign-In — no password needed."
        path="/affiliate/register"
      />

      {/* Unified Studio Header Banner */}
      <header className="relative overflow-hidden sky-hero-compact text-white pt-[env(safe-area-inset-top)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 sm:pt-5 sm:pb-10">
          <div className="flex items-center justify-between gap-3">
            <Link to="/" aria-label="Floraxen Labs Home" className="inline-flex items-center shrink-0">
              <Logo className="w-8 h-8 sm:w-9 sm:h-9" light />
            </Link>
            <div className="flex items-center gap-2">
              <Link
                to="/affiliate"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white bg-white/15 hover:bg-white/25 border border-white/20 px-3.5 py-2 rounded-full transition-colors whitespace-nowrap min-h-[38px]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Program Details</span>
              </Link>
              <Link
                to="/employee/login"
                className="inline-flex items-center justify-center bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs sm:text-sm font-extrabold px-4 py-2 rounded-full transition-colors whitespace-nowrap min-h-[38px] shadow-xs"
              >
                Login
              </Link>
            </div>
          </div>

          {settings.registrationOpen && (
            <div className="text-center mt-6 sm:mt-8 max-w-4xl mx-auto">
              <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase text-white leading-[0.98] sm:leading-[0.94] tracking-tight mb-4 [text-wrap:balance]">
                Affiliate{' '}
                <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                  registration
                </span>
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium max-w-2xl mx-auto leading-relaxed">
                {googleUser
                  ? 'Almost done — just add your contact and payout details to enter your dashboard immediately.'
                  : 'Sign in once with Google to create your free affiliate account. No password needed.'}
              </p>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {!settings.registrationOpen ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-heading">
              Registrations Temporarily Paused
            </h2>
            <p className="text-sm text-body max-w-md mx-auto mt-2">
              New affiliate sign-ups are currently closed. Existing partners can still sign in with Google to manage referrals and track payouts.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to="/employee/login" className={BTN_ACCENT}>
                <span>Affiliate Login</span>
              </Link>
              <Link to="/affiliate" className={BTN_OUTLINE}>
                <span>Back to Program</span>
              </Link>
            </div>
          </div>
        ) : checkingAuth ? (
          <div className="bg-white rounded-[32px] border border-slate-200/90 p-10 text-center shadow-[0_14px_38px_rgba(7,89,133,0.08)]">
            <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-heading">
              <Loader2 className="w-5 h-5 animate-spin text-[#0284C7]" aria-hidden="true" />
              <span>Checking your Google session...</span>
            </div>
          </div>
        ) : !googleUser ? (
          /* STEP 1: ONE-CLICK GOOGLE SIGN-IN */
          <div className="max-w-md mx-auto bg-white rounded-[32px] border border-slate-200/90 p-7 sm:p-9 shadow-[0_18px_42px_rgba(7,89,133,0.1)] space-y-6">
            <div className="text-center space-y-2">
              <h2 className="font-krisha text-3xl text-heading">Get Started in 30 Seconds</h2>
              <p className="text-sm text-body leading-relaxed">
                No password to remember or lose. Continue with your Google account to register or jump right back into your dashboard.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 bg-red-50 text-red-800 p-4 rounded-2xl text-xs sm:text-sm border border-red-200 font-medium"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <GoogleSignInButton
              onClick={handleGoogleContinue}
              loading={googleLoading}
              label="Continue with Google"
              loadingLabel="Connecting Google..."
            />

            <div className="rounded-2xl bg-[#F4F9FD] border border-sky-200/70 p-4 flex items-start gap-3 text-xs text-slate-600">
              <ShieldCheck className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Your Gmail is verified automatically by Google. Existing affiliates and employees are routed straight to their dashboard.
              </span>
            </div>

            <p className="text-center text-xs text-slate-500">
              Already an affiliate or employee?{' '}
              <Link to="/employee/login" className="text-[#0284C7] font-bold hover:underline">
                Sign in here
              </Link>
            </p>
          </div>
        ) : (
          /* STEP 2: ULTRA-SHORT ONBOARDING FORM (NO EMAIL / NO PASSWORD) */
          <div className="space-y-5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 bg-red-50 text-red-800 p-4 rounded-2xl text-xs sm:text-sm border border-red-200 font-medium"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-[32px] border border-slate-200/90 p-5 sm:p-8 lg:p-9 shadow-[0_14px_38px_rgba(7,89,133,0.08)] space-y-6"
            >
              {/* Verified Google User Chip */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F4F9FD] border border-sky-200/80">
                <div className="flex items-center gap-3 min-w-0">
                  {googleUser.photoURL ? (
                    <img
                      src={googleUser.photoURL}
                      alt=""
                      className="w-10 h-10 rounded-full object-cover border border-white shadow-xs shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#0284C7] text-white font-bold flex items-center justify-center shrink-0">
                      {userInitial}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-heading truncate">
                      {googleUser.displayName || 'Google Account Verified'}
                    </p>
                    <p className="text-xs text-[#075985] font-medium truncate">
                      {googleUser.email}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSwitchAccount}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Switch account</span>
                </button>
              </div>

              {/* 5 Essential Fields Only */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="aff-name" className={LABEL_CLASS}>
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="aff-name"
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={INPUT_CLASS}
                    placeholder="e.g., Tanvir Ahmed"
                  />
                </div>

                <div>
                  <label htmlFor="aff-whatsapp" className={LABEL_CLASS}>
                    WhatsApp Number <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="aff-whatsapp"
                    required
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className={INPUT_CLASS}
                    placeholder="+880 17XXXXXXXX"
                  />
                </div>

                <div>
                  <label htmlFor="aff-country" className={LABEL_CLASS}>
                    Country <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="aff-country"
                    required
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className={INPUT_CLASS}
                    placeholder="Bangladesh"
                  />
                </div>

                <div>
                  <label htmlFor="aff-bkash" className={LABEL_CLASS}>
                    bKash Number (or payout account) <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="aff-bkash"
                    required
                    type="text"
                    value={bkashNumber}
                    onChange={(e) => setBkashNumber(e.target.value)}
                    className={INPUT_CLASS}
                    placeholder="01XXXXXXXXX"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="aff-fb" className={LABEL_CLASS}>
                    Facebook Profile URL <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="aff-fb"
                    required
                    type="text"
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                    className={INPUT_CLASS}
                    placeholder="https://facebook.com/yourprofile"
                  />
                </div>
              </div>

              {/* Collapsible Optional Details */}
              <div className="border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowOptional((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0284C7] hover:text-[#075985] cursor-pointer"
                >
                  {showOptional ? (
                    <ChevronUp className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{showOptional ? 'Hide optional details' : '+ Add optional details'}</span>
                </button>

                {showOptional && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div>
                      <label htmlFor="aff-alt-contact" className={LABEL_CLASS}>
                        Alternative Contact (Telegram / Phone)
                      </label>
                      <input
                        id="aff-alt-contact"
                        type="text"
                        value={altContact}
                        onChange={(e) => setAltContact(e.target.value)}
                        className={INPUT_CLASS}
                        placeholder="@username or phone number"
                      />
                    </div>

                    <div>
                      <label htmlFor="aff-alt-method" className={LABEL_CLASS}>
                        Alternative Payout Method
                      </label>
                      <select
                        id="aff-alt-method"
                        value={altPaymentMethod}
                        onChange={(e) => setAltPaymentMethod(e.target.value)}
                        className={INPUT_CLASS}
                      >
                        <option value="">None (bKash primary)</option>
                        {PAYOUT_METHODS.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="aff-alt-account" className={LABEL_CLASS}>
                        Alternative Payout Account Details
                      </label>
                      <input
                        id="aff-alt-account"
                        type="text"
                        value={altPaymentAccount}
                        onChange={(e) => setAltPaymentAccount(e.target.value)}
                        className={INPUT_CLASS}
                        placeholder="Account email, IBAN, or number"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="aff-exp" className={LABEL_CLASS}>
                        Referral / Sales Experience
                      </label>
                      <input
                        id="aff-exp"
                        type="text"
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        className={INPUT_CLASS}
                        placeholder="e.g., Local business network, student ambassador"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="aff-plan" className={LABEL_CLASS}>
                        How Do You Plan to Bring Clients?
                      </label>
                      <textarea
                        id="aff-plan"
                        rows={2}
                        value={clientPlan}
                        onChange={(e) => setClientPlan(e.target.value)}
                        className={INPUT_CLASS}
                        placeholder="e.g., Clinics, restaurants, online stores"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="aff-notes" className={LABEL_CLASS}>
                        Additional Notes
                      </label>
                      <textarea
                        id="aff-notes"
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className={INPUT_CLASS}
                        placeholder="Anything else you'd like us to know"
                      />
                    </div>
                  </div>
                )}
              </div>

              <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#F4F9FD] border border-sky-200/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#0284C7] shrink-0"
                  required
                />
                <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  I agree to the{' '}
                  <Link to="/affiliate" className="text-[#0284C7] font-bold underline">
                    Affiliate Program Terms &amp; Conditions
                  </Link>
                  . Commissions apply to verified completed projects only.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="studio-btn-lime w-full disabled:opacity-60 min-h-[52px]"
              >
                <span>{submitting ? 'Activating Account...' : 'Activate My Affiliate Account'}</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  )}
                </span>
              </button>
            </form>
          </div>
        )}
      </main>

      <footer className="py-6 text-center text-xs text-slate-500 px-4">
        © {new Date().getFullYear()} Floraxen Labs · Official Site:{' '}
        <a
          href={CONTACT_INFO.websiteUrl}
          className="text-[#0284C7] font-semibold hover:underline"
        >
          {CONTACT_INFO.websiteUrl.replace(/^https?:\/\//, '')}
        </a>
      </footer>
    </div>
  );
}
