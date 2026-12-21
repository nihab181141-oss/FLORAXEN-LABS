import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { saveSystemSettings, subscribeSystemSettings, writePortalAuditLog } from '@/lib/portalService';
import { DEFAULT_SYSTEM_SETTINGS, type PortalCurrency } from '@/types/portal';
import {
  BTN_PRIMARY,
  INPUT_CLASS,
  LABEL_CLASS,
  PortalNotice,
  PortalPageHeader,
} from '@/components/portal/PortalUi';

export default function PortalSettings() {
  const [companyName, setCompanyName] = useState(DEFAULT_SYSTEM_SETTINGS.companyName);
  const [companyEmail, setCompanyEmail] = useState(DEFAULT_SYSTEM_SETTINGS.companyEmail || '');
  const [companyPhone, setCompanyPhone] = useState(DEFAULT_SYSTEM_SETTINGS.companyPhone || '');
  const [companyWebsite, setCompanyWebsite] = useState(DEFAULT_SYSTEM_SETTINGS.companyWebsite || '');
  const [companyAddress, setCompanyAddress] = useState(DEFAULT_SYSTEM_SETTINGS.companyAddress || '');
  const [defaultCurrency, setDefaultCurrency] = useState<PortalCurrency>(DEFAULT_SYSTEM_SETTINGS.defaultCurrency);
  const [usdToBdt, setUsdToBdt] = useState(String(DEFAULT_SYSTEM_SETTINGS.exchangeRates.USD_TO_BDT));
  const [eurToBdt, setEurToBdt] = useState(String(DEFAULT_SYSTEM_SETTINGS.exchangeRates.EUR_TO_BDT));
  const [defaultComm, setDefaultComm] = useState(String(DEFAULT_SYSTEM_SETTINGS.defaultCommissionRate));
  const [payrollDay, setPayrollDay] = useState(String(DEFAULT_SYSTEM_SETTINGS.payrollDay));
  const [workStartTime, setWorkStartTime] = useState(DEFAULT_SYSTEM_SETTINGS.workStartTime);
  const [designationsText, setDesignationsText] = useState(DEFAULT_SYSTEM_SETTINGS.designations.join('\n'));
  const [departmentsText, setDepartmentsText] = useState(DEFAULT_SYSTEM_SETTINGS.departments.join('\n'));
  const [servicesText, setServicesText] = useState(DEFAULT_SYSTEM_SETTINGS.serviceCategories.join('\n'));
  const [portalAnnouncement, setPortalAnnouncement] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    return subscribeSystemSettings((s) => {
      setCompanyName(s.companyName);
      setCompanyEmail(s.companyEmail || '');
      setCompanyPhone(s.companyPhone || '');
      setCompanyWebsite(s.companyWebsite || '');
      setCompanyAddress(s.companyAddress || '');
      setDefaultCurrency(s.defaultCurrency);
      setUsdToBdt(String(s.exchangeRates?.USD_TO_BDT ?? 120));
      setEurToBdt(String(s.exchangeRates?.EUR_TO_BDT ?? 130));
      setDefaultComm(String(s.defaultCommissionRate ?? 10));
      setPayrollDay(String(s.payrollDay ?? 5));
      setWorkStartTime(s.workStartTime || '10:00');
      setDesignationsText((s.designations || []).join('\n'));
      setDepartmentsText((s.departments || []).join('\n'));
      setServicesText((s.serviceCategories || []).join('\n'));
      setPortalAnnouncement(s.portalAnnouncement || '');
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const adminUser = auth?.currentUser;
    if (!adminUser?.email) return;
    setSaving(true);
    setNotice(null);
    try {
      const parseLines = (txt: string, max: number) =>
        txt.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, max);

      await saveSystemSettings(
        {
          companyName: companyName.trim() || 'Floraxen Labs',
          companyEmail: companyEmail.trim(),
          companyPhone: companyPhone.trim(),
          companyWebsite: companyWebsite.trim(),
          companyAddress: companyAddress.trim(),
          defaultCurrency,
          exchangeRates: {
            USD_TO_BDT: Math.max(1, Number(usdToBdt) || 120),
            EUR_TO_BDT: Math.max(1, Number(eurToBdt) || 130),
            EUR_TO_USD:
              Math.round(((Number(eurToBdt) || 130) / Math.max(1, Number(usdToBdt) || 120)) * 100) / 100,
          },
          defaultCommissionRate: Math.min(100, Math.max(0, Number(defaultComm) || 0)),
          payrollDay: Math.min(31, Math.max(1, Math.round(Number(payrollDay) || 5))),
          workStartTime: workStartTime || '10:00',
          designations: parseLines(designationsText, 40),
          departments: parseLines(departmentsText, 30),
          serviceCategories: parseLines(servicesText, 30),
          portalAnnouncement: portalAnnouncement.trim(),
        },
        adminUser.email
      );

      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: 'portal_settings_updated',
        entityType: 'systemSettings',
        entityId: 'global',
        summary: `Updated portal system settings (Currency: ${defaultCurrency}, Default Comm: ${defaultComm}%).`,
      });

      setNotice({ type: 'success', message: 'Portal settings saved and applied live.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save settings.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Portal Configuration"
        title="Portal"
        accent="settings"
        subtitle="Configure company details, exchange rates, default commission rules, payroll cycle, departments, and service categories."
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <form onSubmit={handleSave} className="space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="sm:col-span-2 lg:col-span-3">
            <h2 className="font-krisha text-xl text-heading">Company Information &amp; Branding</h2>
          </div>
          <div>
            <label className={LABEL_CLASS}>Company Name</label>
            <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Official Email</label>
            <input value={companyEmail} onChange={(e) => setCompanyEmail(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Phone</label>
            <input value={companyPhone} onChange={(e) => setCompanyPhone(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Website URL</label>
            <input value={companyWebsite} onChange={(e) => setCompanyWebsite(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Address</label>
            <input value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="sm:col-span-2 lg:col-span-5">
            <h2 className="font-krisha text-xl text-heading">Currency, Commission &amp; Payroll Rules</h2>
          </div>
          <div>
            <label className={LABEL_CLASS}>Default Currency</label>
            <select value={defaultCurrency} onChange={(e) => setDefaultCurrency(e.target.value as PortalCurrency)} className={INPUT_CLASS}>
              <option value="USD">USD ($)</option>
              <option value="BDT">BDT (৳)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>1 USD = ? BDT</label>
            <input type="number" step="0.1" value={usdToBdt} onChange={(e) => setUsdToBdt(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
          </div>
          <div>
            <label className={LABEL_CLASS}>1 EUR = ? BDT</label>
            <input type="number" step="0.1" value={eurToBdt} onChange={(e) => setEurToBdt(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Default Comm. (%)</label>
            <input type="number" min="0" max="100" step="0.5" value={defaultComm} onChange={(e) => setDefaultComm(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Payroll Day (1-31)</label>
            <input type="number" min="1" max="31" value={payrollDay} onChange={(e) => setPayrollDay(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Work Start Time</label>
            <input type="time" value={workStartTime} onChange={(e) => setWorkStartTime(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className={LABEL_CLASS}>Global Employee Portal Banner Message (Optional)</label>
            <input value={portalAnnouncement} onChange={(e) => setPortalAnnouncement(e.target.value)} className={INPUT_CLASS} placeholder="Shown cleanly at the top of the employee workspace" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>Designations (one per line)</label>
            <textarea rows={7} value={designationsText} onChange={(e) => setDesignationsText(e.target.value)} className={`${INPUT_CLASS} font-mono text-xs`} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Departments (one per line)</label>
            <textarea rows={7} value={departmentsText} onChange={(e) => setDepartmentsText(e.target.value)} className={`${INPUT_CLASS} font-mono text-xs`} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Service Categories (one per line)</label>
            <textarea rows={7} value={servicesText} onChange={(e) => setServicesText(e.target.value)} className={`${INPUT_CLASS} font-mono text-xs`} />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className={BTN_PRIMARY}>
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Settings...' : 'Save Portal Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
