import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { saveSystemSettings, subscribeSystemSettings, writePortalAuditLog } from '@/lib/portalService';
import { DEFAULT_SYSTEM_SETTINGS, type SystemSettingsRecord } from '@/types/portal';
import {
  BTN_PRIMARY,
  INPUT_CLASS,
  LABEL_CLASS,
  PortalNotice,
  PortalPageHeader,
} from '@/components/portal/PortalUi';

export default function EmployeeSettings() {
  const [full, setFull] = useState<SystemSettingsRecord>({ ...DEFAULT_SYSTEM_SETTINGS, updatedBy: 'system' });
  const [defaultComm, setDefaultComm] = useState(String(DEFAULT_SYSTEM_SETTINGS.defaultCommissionRate));
  const [payrollDay, setPayrollDay] = useState(String(DEFAULT_SYSTEM_SETTINGS.payrollDay));
  const [workStartTime, setWorkStartTime] = useState(DEFAULT_SYSTEM_SETTINGS.workStartTime);
  const [designationsText, setDesignationsText] = useState(DEFAULT_SYSTEM_SETTINGS.designations.join('\n'));
  const [departmentsText, setDepartmentsText] = useState(DEFAULT_SYSTEM_SETTINGS.departments.join('\n'));
  const [portalAnnouncement, setPortalAnnouncement] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    return subscribeSystemSettings((s) => {
      setFull(s);
      setDefaultComm(String(s.defaultCommissionRate ?? 10));
      setPayrollDay(String(s.payrollDay ?? 5));
      setWorkStartTime(s.workStartTime || '10:00');
      setDesignationsText((s.designations || []).join('\n'));
      setDepartmentsText((s.departments || []).join('\n'));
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
          companyName: full.companyName || 'Floraxen Labs',
          companyEmail: full.companyEmail || '',
          companyPhone: full.companyPhone || '',
          companyWebsite: full.companyWebsite || '',
          companyAddress: full.companyAddress || '',
          defaultCurrency: full.defaultCurrency || 'USD',
          exchangeRates: full.exchangeRates || DEFAULT_SYSTEM_SETTINGS.exchangeRates,
          serviceCategories: full.serviceCategories || DEFAULT_SYSTEM_SETTINGS.serviceCategories,
          defaultCommissionRate: Math.min(100, Math.max(0, Number(defaultComm) || 0)),
          payrollDay: Math.min(31, Math.max(1, Math.round(Number(payrollDay) || 5))),
          workStartTime: workStartTime || '10:00',
          designations: parseLines(designationsText, 40),
          departments: parseLines(departmentsText, 30),
          portalAnnouncement: portalAnnouncement.trim(),
        },
        adminUser.email
      );

      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: 'employee_settings_updated',
        entityType: 'systemSettings',
        entityId: 'global',
        summary: `Updated Employee Management defaults (Payroll day: ${payrollDay}, Work start: ${workStartTime}).`,
      });
      setNotice({ type: 'success', message: 'Employee settings saved.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save settings.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Module 02 · Employee Management"
        title="Employee"
        accent="Settings"
        subtitle="Configure staff payroll day, attendance start time, default staff commission rate, designations, and departments."
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <form onSubmit={(e) => void handleSave(e)} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5 max-w-3xl">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>Default Commission (%)</label>
            <input type="number" min="0" max="100" step="0.5" value={defaultComm} onChange={(e) => setDefaultComm(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Monthly Payroll Day</label>
            <input type="number" min="1" max="31" value={payrollDay} onChange={(e) => setPayrollDay(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Work Start Time</label>
            <input type="time" value={workStartTime} onChange={(e) => setWorkStartTime(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLASS}>Designations (one per line)</label>
            <textarea rows={6} value={designationsText} onChange={(e) => setDesignationsText(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Departments (one per line)</label>
            <textarea rows={6} value={departmentsText} onChange={(e) => setDepartmentsText(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Employee Portal Announcement Banner</label>
          <textarea rows={2} value={portalAnnouncement} onChange={(e) => setPortalAnnouncement(e.target.value)} className={INPUT_CLASS} placeholder="Optional announcement shown inside Employee Dashboard" />
        </div>

        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button type="submit" disabled={saving} className={BTN_PRIMARY}>
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Employee Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
