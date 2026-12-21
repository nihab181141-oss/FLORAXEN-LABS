import { useState } from 'react';
import { Save, ShieldAlert } from 'lucide-react';
import { PAYOUT_METHODS } from '@/types/affiliate';
import { updateAffiliateSelf } from '@/lib/affiliateService';
import { formatShortDate } from '@/lib/portalFinance';
import {
  BTN_PRIMARY,
  INPUT_CLASS,
  LABEL_CLASS,
  PortalNotice,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';
import { useAffiliatePortal } from './AffiliateLayout';

export default function AffiliateAccount() {
  const { affiliate } = useAffiliatePortal();

  const [whatsapp, setWhatsapp] = useState(affiliate.whatsapp);
  const [facebookUrl, setFacebookUrl] = useState(affiliate.facebookUrl);
  const [altContact, setAltContact] = useState(affiliate.altContact || '');
  const [altPaymentMethod, setAltPaymentMethod] = useState(affiliate.altPaymentMethod || '');
  const [altPaymentAccount, setAltPaymentAccount] = useState(affiliate.altPaymentAccount || '');
  const [experience, setExperience] = useState(affiliate.experience || '');
  const [clientPlan, setClientPlan] = useState(affiliate.clientPlan || '');
  const [notes, setNotes] = useState(affiliate.notes || '');

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSaving(true);
    try {
      await updateAffiliateSelf(affiliate.id, {
        whatsapp,
        facebookUrl,
        altContact,
        altPaymentMethod,
        altPaymentAccount,
        experience,
        clientPlan,
        notes,
      });
      setNotice({ type: 'success', message: 'Your profile details have been updated.' });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save profile updates.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow={`Affiliate ID: ${affiliate.affiliateCode}`}
        title="Account"
        accent="info"
        subtitle="Review your verified affiliate identity, primary bKash payout account, and editable contact details."
      />

      {notice && (
        <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
      )}

      {/* Read-only Identity Card */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="font-krisha text-2xl text-heading">Registered Identity (Admin Managed)</h2>
          <StatusTag label={affiliate.status} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          {[
            { label: 'Full Name', value: affiliate.fullName },
            { label: 'Affiliate ID', value: affiliate.affiliateCode, mono: true },
            { label: 'Login Gmail', value: affiliate.email },
            { label: 'Country', value: affiliate.country },
            { label: 'Primary bKash Account', value: affiliate.bkashNumber, mono: true },
            { label: 'Joined Date', value: formatShortDate(affiliate.createdAt) },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl bg-[#F4F9FD] border border-slate-200/80 p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {item.label}
              </p>
              <p className={`font-bold text-heading mt-0.5 break-all ${item.mono ? 'font-mono' : ''}`}>
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-[#F4F9FD] border border-sky-200/80 p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
          <ShieldAlert className="w-5 h-5 shrink-0 text-[#0284C7] mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-bold text-heading">Google Sign-In Enabled — Zero Passwords Needed</p>
            <p className="mt-0.5">
              Your account is protected directly by Google Sign-In using <strong>{affiliate.email}</strong>. You never need to remember or reset a password. To update your primary bKash number or country, contact Floraxen Labs Admin.
            </p>
          </div>
        </div>
      </section>

      {/* Editable Contact Details */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4"
      >
        <h2 className="font-krisha text-2xl text-heading border-b border-slate-100 pb-3">
          Editable Contact &amp; Partner Preferences
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="acc-wa" className={LABEL_CLASS}>
              WhatsApp Number
            </label>
            <input
              id="acc-wa"
              required
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="acc-fb" className={LABEL_CLASS}>
              Facebook Profile URL
            </label>
            <input
              id="acc-fb"
              required
              type="text"
              value={facebookUrl}
              onChange={(e) => setFacebookUrl(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label htmlFor="acc-alt" className={LABEL_CLASS}>
              Alternative Contact
            </label>
            <input
              id="acc-alt"
              type="text"
              value={altContact}
              onChange={(e) => setAltContact(e.target.value)}
              className={INPUT_CLASS}
              placeholder="Telegram or secondary phone"
            />
          </div>

          <div>
            <label htmlFor="acc-pm" className={LABEL_CLASS}>
              Alternative Payout Method
            </label>
            <select
              id="acc-pm"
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
            <label htmlFor="acc-pa" className={LABEL_CLASS}>
              Alternative Payout Account
            </label>
            <input
              id="acc-pa"
              type="text"
              value={altPaymentAccount}
              onChange={(e) => setAltPaymentAccount(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="acc-exp" className={LABEL_CLASS}>
              Experience Summary
            </label>
            <input
              id="acc-exp"
              type="text"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="acc-plan" className={LABEL_CLASS}>
              Client Acquisition Plan
            </label>
            <textarea
              id="acc-plan"
              rows={2}
              value={clientPlan}
              onChange={(e) => setClientPlan(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="acc-notes" className={LABEL_CLASS}>
              Notes
            </label>
            <textarea
              id="acc-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className={BTN_PRIMARY}>
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
