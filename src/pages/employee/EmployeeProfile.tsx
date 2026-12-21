import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FileDown, KeyRound, Save } from 'lucide-react';
import type { EmployeeOutletContext } from './EmployeeLayout';
import { updateEmployeeDoc } from '@/lib/portalService';
import { sendEmployeePasswordReset } from '@/lib/portalAuth';
import { formatMoney } from '@/lib/portalFinance';
import { generateEmployeeWelcomePdf } from '@/lib/portalPdf';
import { CONTACT_INFO } from '@/config/contact';
import {
  BTN_ACCENT,
  BTN_OUTLINE,
  BTN_PRIMARY,
  INPUT_CLASS,
  InitialsAvatar,
  LABEL_CLASS,
  PortalNotice,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';

export default function EmployeeProfile() {
  const { employee } = useOutletContext<EmployeeOutletContext>();
  const [phone, setPhone] = useState(employee.phone || '');
  const [whatsapp, setWhatsapp] = useState(employee.whatsapp || '');
  const [personalEmail, setPersonalEmail] = useState(employee.personalEmail || '');
  const [telegram, setTelegram] = useState(employee.telegram || '');
  const [facebook, setFacebook] = useState(employee.facebook || '');
  const [linkedin, setLinkedin] = useState(employee.linkedin || '');
  const [address, setAddress] = useState(employee.address || '');
  const [dob, setDob] = useState(employee.dob || '');
  const [skillsText, setSkillsText] = useState((employee.skills || []).join(', '));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await updateEmployeeDoc(employee.id, {
        phone: phone.trim(),
        whatsapp: whatsapp.trim(),
        personalEmail: personalEmail.trim(),
        telegram: telegram.trim(),
        facebook: facebook.trim(),
        linkedin: linkedin.trim(),
        address: address.trim(),
        dob: dob.trim(),
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 25),
      });
      setNotice({ type: 'success', message: 'Profile updated successfully.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSendReset = async () => {
    const res = await sendEmployeePasswordReset(employee.officialEmail);
    setNotice(
      res.ok
        ? { type: 'success', message: `Password reset email sent to ${employee.officialEmail}.` }
        : { type: 'error', message: res.error || 'Could not send reset email.' }
    );
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow={employee.employeeCode}
        title="My"
        accent="profile"
        subtitle="Keep your personal contact details current. Role, salary, and commission terms are managed exclusively by ownership."
        actions={
          <>
            <button type="button" onClick={() => void handleSendReset()} className={BTN_OUTLINE}>
              <KeyRound className="w-4 h-4 text-[#0284C7]" />
              <span>Reset Password</span>
            </button>
            <button type="button" onClick={() => generateEmployeeWelcomePdf(employee, CONTACT_INFO.websiteUrl)} className={BTN_ACCENT}>
              <FileDown className="w-4 h-4 text-[#075985]" />
              <span>Onboarding PDF</span>
            </button>
          </>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <InitialsAvatar name={employee.fullName} size="lg" dark />
          <div>
            <h2 className="font-krisha text-2xl text-heading">{employee.fullName}</h2>
            <p className="text-xs text-slate-600">{employee.designation} · {employee.department} · {employee.employmentType}</p>
            <div className="flex items-center gap-2 mt-1.5">
              <StatusTag label={employee.status} />
              <span className="text-xs font-mono text-slate-500">{employee.officialEmail}</span>
            </div>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-[11px] font-bold uppercase text-slate-400">Assigned Terms (Read-Only)</p>
          <p className="font-mono font-extrabold text-heading">{formatMoney(employee.monthlySalary, employee.salaryCurrency)} / month</p>
          <p className="text-xs text-[#0284C7] font-bold">{employee.defaultCommissionRate}% default commission</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200/90 p-6 space-y-4">
        <h3 className="font-krisha text-xl text-heading">Personal &amp; Contact Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className={LABEL_CLASS}>Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>WhatsApp</label>
            <input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Personal Email</label>
            <input type="email" value={personalEmail} onChange={(e) => setPersonalEmail(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Telegram</label>
            <input value={telegram} onChange={(e) => setTelegram(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Facebook</label>
            <input value={facebook} onChange={(e) => setFacebook(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>LinkedIn</label>
            <input value={linkedin} onChange={(e) => setLinkedin(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Date of Birth</label>
            <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Address</label>
            <input value={address} onChange={(e) => setAddress(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="sm:col-span-3">
            <label className={LABEL_CLASS}>Skills (comma separated)</label>
            <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className={INPUT_CLASS} />
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className={BTN_PRIMARY}>
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Contact Details'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
