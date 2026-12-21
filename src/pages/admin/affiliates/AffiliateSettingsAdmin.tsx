import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { User } from 'firebase/auth';
import { Save } from 'lucide-react';
import {
  AFFILIATE_CURRENCIES,
  DEFAULT_AFFILIATE_SETTINGS,
  type AffiliateCurrency,
  type AffiliateEarningExample,
} from '@/types/affiliate';
import { saveAffiliateSettings, subscribeAffiliateSettings } from '@/lib/affiliateService';
import {
  BTN_PRIMARY,
  INPUT_CLASS,
  LABEL_CLASS,
  PortalNotice,
  PortalPageHeader,
} from '@/components/portal/PortalUi';

export default function AffiliateSettingsAdmin() {
  const { user } = useOutletContext<{ user: User }>();
  const [programName, setProgramName] = useState(DEFAULT_AFFILIATE_SETTINGS.programName);
  const [headline, setHeadline] = useState(DEFAULT_AFFILIATE_SETTINGS.headline);
  const [subheadline, setSubheadline] = useState(DEFAULT_AFFILIATE_SETTINGS.subheadline);
  const [defaultCurrency, setDefaultCurrency] = useState<AffiliateCurrency>(
    DEFAULT_AFFILIATE_SETTINGS.defaultDisplayCurrency
  );
  const [exchangeRates, setExchangeRates] = useState<Record<AffiliateCurrency, number>>(
    DEFAULT_AFFILIATE_SETTINGS.exchangeRates
  );
  const [examples, setExamples] = useState<AffiliateEarningExample[]>(
    DEFAULT_AFFILIATE_SETTINGS.earningExamples
  );
  const [guideline, setGuideline] = useState(DEFAULT_AFFILIATE_SETTINGS.defaultCommissionGuideline);
  const [payoutSchedule, setPayoutSchedule] = useState(DEFAULT_AFFILIATE_SETTINGS.payoutSchedule);
  const [minPayoutNote, setMinPayoutNote] = useState(DEFAULT_AFFILIATE_SETTINGS.minimumPayoutNote);
  const [termsText, setTermsText] = useState(DEFAULT_AFFILIATE_SETTINGS.termsText);
  const [registrationOpen, setRegistrationOpen] = useState(
    DEFAULT_AFFILIATE_SETTINGS.registrationOpen
  );

  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const unsub = subscribeAffiliateSettings((data) => {
      setProgramName(data.programName);
      setHeadline(data.headline);
      setSubheadline(data.subheadline);
      setDefaultCurrency(data.defaultDisplayCurrency);
      setExchangeRates(data.exchangeRates);
      setExamples(data.earningExamples);
      setGuideline(data.defaultCommissionGuideline);
      setPayoutSchedule(data.payoutSchedule);
      setMinPayoutNote(data.minimumPayoutNote);
      setTermsText(data.termsText);
      setRegistrationOpen(data.registrationOpen);
    });
    return () => unsub();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await saveAffiliateSettings(
        {
          programName,
          headline,
          subheadline,
          defaultDisplayCurrency: defaultCurrency,
          exchangeRates,
          earningExamples: examples,
          defaultCommissionGuideline: guideline,
          payoutSchedule,
          minimumPayoutNote: minPayoutNote,
          termsText,
          registrationOpen,
        },
        user.email || 'admin'
      );
      setNotice({
        type: 'success',
        message: 'Program settings saved and published live to /affiliate and /affiliate/register.',
      });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow="Live Public Configuration"
        title="Program"
        accent="settings"
        subtitle="Changes saved here update the public /affiliate program page, currency converter, earning examples, and registration availability immediately."
      />

      {notice && (
        <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
      )}

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#F4F9FD] border border-sky-200/70">
          <div>
            <p className="font-bold text-sm text-heading">Accept New Affiliate Registrations</p>
            <p className="text-xs text-slate-600">
              Toggle off to temporarily pause instant account creation on /affiliate/register.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-sm text-heading shrink-0">
            <input
              type="checkbox"
              checked={registrationOpen}
              onChange={(e) => setRegistrationOpen(e.target.checked)}
              className="w-5 h-5 accent-[#0284C7]"
            />
            <span>{registrationOpen ? 'Open' : 'Paused'}</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Program Name</label>
            <input
              type="text"
              value={programName}
              onChange={(e) => setProgramName(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Hero Headline</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Hero Supporting Description</label>
            <textarea
              rows={2}
              value={subheadline}
              onChange={(e) => setSubheadline(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Default Public Display Currency</label>
            <select
              value={defaultCurrency}
              onChange={(e) => setDefaultCurrency(e.target.value as AffiliateCurrency)}
              className={INPUT_CLASS}
            >
              {AFFILIATE_CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Exchange Rates */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <h2 className="font-krisha text-2xl text-heading">Reference Exchange Rates (1 USD equals)</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {AFFILIATE_CURRENCIES.map((cur) => (
              <div key={cur}>
                <label className={LABEL_CLASS}>{cur}</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  disabled={cur === 'USD'}
                  value={exchangeRates[cur]}
                  onChange={(e) =>
                    setExchangeRates((prev) => ({ ...prev, [cur]: Number(e.target.value) || 1 }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Illustrative Earning Examples */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <h2 className="font-krisha text-2xl text-heading">Illustrative Earning Examples (USD Base / Project)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {examples.map((ex, idx) => (
              <div key={idx} className="rounded-2xl border border-slate-200 p-3.5 grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-500">Label</label>
                  <input
                    type="text"
                    value={ex.label}
                    onChange={(e) => {
                      const next = [...examples];
                      next[idx] = { ...ex, label: e.target.value };
                      setExamples(next);
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-500">USD / Deal</label>
                  <input
                    type="number"
                    min="1"
                    value={ex.sampleCommissionUsd}
                    onChange={(e) => {
                      const next = [...examples];
                      next[idx] = { ...ex, sampleCommissionUsd: Number(e.target.value) || 0 };
                      setExamples(next);
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Copy & Terms */}
        <div className="space-y-4 pt-2 border-t border-slate-100">
          <div>
            <label className={LABEL_CLASS}>Commission Guideline Note</label>
            <textarea
              rows={2}
              value={guideline}
              onChange={(e) => setGuideline(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Payout Schedule Description</label>
            <textarea
              rows={2}
              value={payoutSchedule}
              onChange={(e) => setPayoutSchedule(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Minimum Payout Note</label>
            <input
              type="text"
              value={minPayoutNote}
              onChange={(e) => setMinPayoutNote(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Terms &amp; Conditions</label>
            <textarea
              rows={8}
              value={termsText}
              onChange={(e) => setTermsText(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className={BTN_PRIMARY}>
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Program Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
