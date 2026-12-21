import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Loader2,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import Logo from '@/components/Logo';
import Seo from '@/components/Seo';
import { CONTACT_INFO } from '@/config/contact';
import {
  DEFAULT_AFFILIATE_SETTINGS,
  PAYOUT_METHODS,
  type AffiliateRecord,
  type AffiliateSettingsRecord,
} from '@/types/affiliate';
import { registerAffiliateAccount, subscribeAffiliateSettings } from '@/lib/affiliateService';
import { generateAffiliateCredentialsPdf } from '@/lib/affiliatePdf';
import { BTN_ACCENT, BTN_OUTLINE, INPUT_CLASS, LABEL_CLASS } from '@/components/portal/PortalUi';

interface IssuedCredentials {
  affiliate: AffiliateRecord;
  initialPassword: string;
}

export default function AffiliateRegister() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<AffiliateSettingsRecord>({
    ...DEFAULT_AFFILIATE_SETTINGS,
    updatedAt: null,
  });

  // Mandatory fields
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [country, setCountry] = useState('Bangladesh');
  const [email, setEmail] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [bkashNumber, setBkashNumber] = useState('');

  // Optional fields
  const [altContact, setAltContact] = useState('');
  const [altPaymentMethod, setAltPaymentMethod] = useState('');
  const [altPaymentAccount, setAltPaymentAccount] = useState('');
  const [experience, setExperience] = useState('');
  const [clientPlan, setClientPlan] = useState('');
  const [notes, setNotes] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [issued, setIssued] = useState<IssuedCredentials | null>(null);
  const [copiedField, setCopiedField] = useState<string>('');

  useEffect(() => {
    const unsub = subscribeAffiliateSettings((data) => setSettings(data));
    return () => unsub();
  }, []);

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      window.setTimeout(() => setCopiedField(''), 1800);
    } catch {
      // Fallback ignored cleanly
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanWhatsapp = whatsapp.trim();
    const cleanCountry = country.trim();
    const cleanFacebook = facebookUrl.trim();
    const cleanBkash = bkashNumber.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanWhatsapp.length < 5) {
      setError('Please provide a valid WhatsApp number with country code.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid Gmail address.');
      return;
    }
    if (!cleanEmail.endsWith('@gmail.com') && !cleanEmail.endsWith('@googlemail.com')) {
      setError('Please register using your Gmail address (e.g., name@gmail.com).');
      return;
    }
    if (cleanFacebook.length < 4) {
      setError('Please enter your Facebook profile URL.');
      return;
    }
    if (cleanBkash.length < 4) {
      setError('Please enter your bKash account number (or primary payout identifier).');
      return;
    }
    if (!acceptedTerms) {
      setError('Please confirm that you agree to the Affiliate Program Terms & Conditions.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerAffiliateAccount({
        fullName: cleanName,
        whatsapp: cleanWhatsapp,
        country: cleanCountry,
        email: cleanEmail,
        facebookUrl: cleanFacebook,
        bkashNumber: cleanBkash,
        altContact,
        altPaymentMethod: altPaymentMethod || undefined,
        altPaymentAccount: altPaymentAccount || undefined,
        experience,
        clientPlan,
        notes,
      });
      setIssued(result);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/email-already-in-use') {
        setError(
          'An account with this Gmail address already exists. Please sign in at the Portal Login page or contact Floraxen Labs support.'
        );
      } else if (code === 'auth/operation-not-allowed') {
        setError(
          'Email/Password registration is not currently enabled in authentication settings. Please contact Floraxen Labs support.'
        );
      } else if (code === 'auth/invalid-email') {
        setError('Please provide a valid Gmail address.');
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to complete registration right now. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const loginUrl = `${CONTACT_INFO.websiteUrl.replace(/\/+$/, '')}/employee/login`;

  return (
    <div className="min-h-screen bg-[#F4F9FD] flex flex-col">
      <Seo
        title="Register as Global Affiliate | Floraxen Labs"
        description="Join the Floraxen Labs Global Client Referral & Affiliate Program free with instant account creation and dashboard access."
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

          {!issued && settings.registrationOpen && (
            <div className="text-center mt-6 sm:mt-8 max-w-4xl mx-auto">
              <h1 className="font-sugo text-[2.75rem] sm:text-6xl lg:text-[4.5rem] font-black uppercase text-white leading-[0.98] sm:leading-[0.94] tracking-tight mb-4 [text-wrap:balance]">
                Affiliate{' '}
                <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                  registration
                </span>
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-white/92 font-medium max-w-2xl mx-auto leading-relaxed">
                Complete the form below to receive your unique FLX Affiliate ID, login password, and partner dashboard instantly.
              </p>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {issued ? (
          /* ONE-TIME INSTANT CREDENTIALS CARD */
          <div className="bg-white rounded-[32px] border border-slate-200/90 shadow-[0_18px_42px_rgba(30,73,99,0.12)] overflow-hidden">
            <div className="bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] text-white p-7 sm:p-10">
              <h1 className="font-sugo text-3xl sm:text-5xl font-black uppercase leading-none">
                Welcome,{' '}
                <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                  {issued.affiliate.fullName}
                </span>
              </h1>
              <p className="text-sm sm:text-base text-sky-50/95 mt-2.5 max-w-xl">
                Your global affiliate partner account is ready. Save your credentials below or download your official PDF before leaving this screen.
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-900">
                <ShieldAlert className="w-5 h-5 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold">Save Your 1st Password Now — Shown Only Once</p>
                  <p className="mt-0.5">
                    For your security, passwords are never stored in our database and self-service password reset is disabled for affiliate accounts. Download the credentials PDF or copy your password to a safe place.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  { key: 'code', label: 'Affiliate ID', value: issued.affiliate.affiliateCode },
                  { key: 'email', label: 'Login Gmail', value: issued.affiliate.email },
                  { key: 'pass', label: '1st Password (Save Privately)', value: issued.initialPassword, mono: true },
                  { key: 'url', label: 'Portal Login URL', value: loginUrl },
                ].map((field) => (
                  <div
                    key={field.key}
                    className={`rounded-2xl border p-4 flex items-center justify-between gap-3 ${
                      field.key === 'pass'
                        ? 'bg-[#E0F2FE]/60 border-sky-300'
                        : 'bg-[#F4F9FD] border-slate-200/90'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {field.label}
                      </p>
                      <p
                        className={`text-sm sm:text-base font-extrabold text-heading mt-0.5 break-all ${
                          field.mono ? 'font-mono tracking-wide text-[#075985]' : ''
                        }`}
                      >
                        {field.value}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(field.key, field.value)}
                      className="p-2.5 rounded-xl border border-slate-200 bg-white hover:border-[#0284C7] text-slate-600 hover:text-[#0284C7] transition-colors shrink-0 cursor-pointer"
                      aria-label={`Copy ${field.label}`}
                    >
                      {copiedField === field.key ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    generateAffiliateCredentialsPdf(issued.affiliate, issued.initialPassword)
                  }
                  className={`${BTN_OUTLINE} flex-1 min-h-[48px]`}
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download Credentials PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/affiliate/dashboard', { replace: true })}
                  className="studio-btn-lime flex-1 min-h-[48px]"
                >
                  <span>Enter Affiliate Dashboard</span>
                  <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : !settings.registrationOpen ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-heading">
              Registrations Temporarily Paused
            </h1>
            <p className="text-sm text-body max-w-md mx-auto mt-2">
              New affiliate sign-ups are currently closed. Existing partners can still sign in to manage referrals and track payouts.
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
        ) : (
          /* INSTANT REGISTRATION FORM */
          <div className="space-y-6">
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
              className="bg-white rounded-[32px] border border-slate-200/90 p-5 sm:p-8 lg:p-10 shadow-[0_14px_38px_rgba(7,89,133,0.08)] space-y-7"
            >
              {/* Mandatory Details */}
              <div className="space-y-4">
                <div className="border-b border-slate-100 pb-2">
                  <h2 className="font-krisha text-2xl text-heading">Required Partner Details</h2>
                  <p className="text-xs text-slate-500">All fields in this section are mandatory.</p>
                </div>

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
                      WhatsApp Number (with country code) <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="aff-whatsapp"
                      required
                      type="tel"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className={INPUT_CLASS}
                      placeholder="e.g., +880 17XXXXXXXX"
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
                      placeholder="e.g., Bangladesh"
                    />
                  </div>

                  <div>
                    <label htmlFor="aff-email" className={LABEL_CLASS}>
                      Gmail Address (used for login) <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="aff-email"
                      required
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={INPUT_CLASS}
                      placeholder="yourname@gmail.com"
                    />
                  </div>

                  <div>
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

                  <div>
                    <label htmlFor="aff-bkash" className={LABEL_CLASS}>
                      bKash Account Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="aff-bkash"
                      required
                      type="text"
                      value={bkashNumber}
                      onChange={(e) => setBkashNumber(e.target.value)}
                      className={INPUT_CLASS}
                      placeholder="01XXXXXXXXX (or intl note if overseas)"
                    />
                  </div>
                </div>
              </div>

              {/* Optional Details */}
              <div className="space-y-4">
                <div className="border-b border-slate-100 pb-2">
                  <h2 className="font-krisha text-2xl text-heading">Optional Details</h2>
                  <p className="text-xs text-slate-500">
                    Add international payout preferences or tell us how you plan to introduce clients.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                      Alternative Payout Method (Optional)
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
                      Alternative Payout Account Details (Wise / Payoneer / Bank)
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
                      Prior Referral / Sales Experience (Optional)
                    </label>
                    <input
                      id="aff-exp"
                      type="text"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className={INPUT_CLASS}
                      placeholder="e.g., Local business network, student ambassador, freelancer"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="aff-plan" className={LABEL_CLASS}>
                      How Do You Plan to Bring Clients? (Optional)
                    </label>
                    <textarea
                      id="aff-plan"
                      rows={2}
                      value={clientPlan}
                      onChange={(e) => setClientPlan(e.target.value)}
                      className={INPUT_CLASS}
                      placeholder="e.g., Reaching out to clinics, restaurants, and online stores in my area"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="aff-notes" className={LABEL_CLASS}>
                      Additional Notes (Optional)
                    </label>
                    <textarea
                      id="aff-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className={INPUT_CLASS}
                      placeholder="Anything else you'd like Floraxen Labs to know"
                    />
                  </div>
                </div>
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
                    Floraxen Labs Global Affiliate Program Terms &amp; Conditions
                  </Link>
                  . I understand commissions are earned only on verified completed projects and duplicate/fraudulent leads are rejected.
                </span>
              </label>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="text-xs text-slate-500">
                  Already registered?{' '}
                  <Link to="/employee/login" className="text-[#0284C7] font-bold hover:underline">
                    Sign in here
                  </Link>
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="studio-btn-lime disabled:opacity-60 min-h-[48px]"
                >
                  <span>{submitting ? 'Creating Account...' : 'Create Free Affiliate Account'}</span>
                  <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <UserPlus className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>
                </button>
              </div>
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
