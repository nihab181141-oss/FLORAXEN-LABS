import { useEffect, useMemo, useState } from 'react';
import {
  UserPlus,
  Search,
  Eye,
  Pencil,
  KeyRound,
  FileDown,
  Mail,
  MessageCircle,
  ShieldAlert,
  Trash2,
  Copy,
  Check,
  RefreshCw,
  Users,
} from 'lucide-react';
import { auth } from '@/lib/firebase';
import {
  createEmployeeDoc,
  createEmployeeInvite,
  deleteEmployeeDoc,
  fetchEmployeeHistoryCount,
  subscribeEmployees,
  subscribeSystemSettings,
  updateEmployeeDoc,
  writePortalAuditLog,
} from '@/lib/portalService';
import { provisionEmployeeAuthUser, sendEmployeePasswordReset } from '@/lib/portalAuth';
import {
  formatMoney,
  formatShortDate,
  generateEmployeeCode,
  generateTempPassword,
  makeSafeId,
} from '@/lib/portalFinance';
import { generateEmployeeProfilePdf, generateEmployeeWelcomePdf } from '@/lib/portalPdf';
import { CONTACT_INFO } from '@/config/contact';
import {
  DEFAULT_SYSTEM_SETTINGS,
  EMPLOYMENT_TYPES,
  PAYMENT_METHODS,
  type EmployeeRecord,
  type EmployeeStatus,
  type EmploymentType,
  type PortalCurrency,
  type SystemSettingsRecord,
} from '@/types/portal';
import {
  BTN_ACCENT,
  BTN_DANGER,
  BTN_OUTLINE,
  BTN_PRIMARY,
  EmptyState,
  INPUT_CLASS,
  InitialsAvatar,
  LABEL_CLASS,
  PortalModal,
  PortalNotice,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';

interface EmployeeFormState {
  fullName: string;
  designation: string;
  department: string;
  employmentType: EmploymentType;
  joiningDate: string;
  officialEmail: string;
  personalEmail: string;
  phone: string;
  whatsapp: string;
  telegram: string;
  facebook: string;
  linkedin: string;
  address: string;
  dob: string;
  monthlySalary: string;
  salaryCurrency: PortalCurrency;
  defaultCommissionRate: string;
  paymentMethod: string;
  paymentDetails: string;
  skillsText: string;
  notes: string;
  tempPassword: string;
}

function emptyForm(defaultRate: number, defaultCurrency: PortalCurrency, defaultDept: string, defaultDesig: string): EmployeeFormState {
  return {
    fullName: '',
    designation: defaultDesig,
    department: defaultDept,
    employmentType: 'Full-time',
    joiningDate: new Date().toISOString().slice(0, 10),
    officialEmail: '',
    personalEmail: '',
    phone: '',
    whatsapp: '',
    telegram: '',
    facebook: '',
    linkedin: '',
    address: '',
    dob: '',
    monthlySalary: '0',
    salaryCurrency: defaultCurrency,
    defaultCommissionRate: String(defaultRate),
    paymentMethod: 'Bank Transfer',
    paymentDetails: '',
    skillsText: '',
    notes: '',
    tempPassword: '',
  };
}

export default function EmployeesManager() {
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [settings, setSettings] = useState<SystemSettingsRecord>({
    ...DEFAULT_SYSTEM_SETTINGS,
    updatedBy: 'default',
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EmployeeStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EmployeeRecord | null>(null);
  const [viewing, setViewing] = useState<EmployeeRecord | null>(null);
  const [deleting, setDeleting] = useState<EmployeeRecord | null>(null);
  const [form, setForm] = useState<EmployeeFormState>(() =>
    emptyForm(10, 'USD', DEFAULT_SYSTEM_SETTINGS.departments[0], DEFAULT_SYSTEM_SETTINGS.designations[0])
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [createdCredentials, setCreatedCredentials] = useState<{
    employee: EmployeeRecord;
    tempPassword?: string;
    note?: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    const u1 = subscribeEmployees(setEmployees);
    const u2 = subscribeSystemSettings(setSettings);
    return () => {
      u1();
      u2();
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => {
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        e.fullName.toLowerCase().includes(q) ||
        e.employeeCode.toLowerCase().includes(q) ||
        e.officialEmail.toLowerCase().includes(q) ||
        e.designation.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q)
      );
    });
  }, [employees, search, statusFilter]);

  const openCreateModal = () => {
    setEditing(null);
    setForm(
      emptyForm(
        settings.defaultCommissionRate,
        settings.defaultCurrency,
        settings.departments[0] || 'Engineering',
        settings.designations[0] || 'Full-Stack Developer'
      )
    );
    setModalOpen(true);
  };

  const openEditModal = (emp: EmployeeRecord) => {
    setEditing(emp);
    setForm({
      fullName: emp.fullName,
      designation: emp.designation,
      department: emp.department,
      employmentType: emp.employmentType,
      joiningDate: emp.joiningDate || '',
      officialEmail: emp.officialEmail,
      personalEmail: emp.personalEmail || '',
      phone: emp.phone || '',
      whatsapp: emp.whatsapp || '',
      telegram: emp.telegram || '',
      facebook: emp.facebook || '',
      linkedin: emp.linkedin || '',
      address: emp.address || '',
      dob: emp.dob || '',
      monthlySalary: String(emp.monthlySalary ?? 0),
      salaryCurrency: emp.salaryCurrency,
      defaultCommissionRate: String(emp.defaultCommissionRate ?? 0),
      paymentMethod: emp.paymentMethod || 'Bank Transfer',
      paymentDetails: emp.paymentDetails || '',
      skillsText: (emp.skills || []).join(', '),
      notes: emp.notes || '',
      tempPassword: '',
    });
    setModalOpen(true);
  };

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    const adminUser = auth?.currentUser;
    if (!adminUser?.email) return;

    if (!form.fullName.trim() || !form.officialEmail.trim()) {
      setNotice({ type: 'error', message: 'Full name and official email are required.' });
      return;
    }

    setSaving(true);
    setNotice(null);
    try {
      const skills = form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 25);

      const salaryNum = Math.max(0, Number(form.monthlySalary) || 0);
      const commNum = Math.min(100, Math.max(0, Number(form.defaultCommissionRate) || 0));

      if (editing) {
        await updateEmployeeDoc(editing.id, {
          fullName: form.fullName.trim(),
          designation: form.designation.trim(),
          department: form.department.trim(),
          employmentType: form.employmentType,
          joiningDate: form.joiningDate,
          officialEmail: form.officialEmail.trim().toLowerCase(),
          personalEmail: form.personalEmail.trim(),
          phone: form.phone.trim(),
          whatsapp: form.whatsapp.trim(),
          telegram: form.telegram.trim(),
          facebook: form.facebook.trim(),
          linkedin: form.linkedin.trim(),
          address: form.address.trim(),
          dob: form.dob.trim(),
          monthlySalary: salaryNum,
          salaryCurrency: form.salaryCurrency,
          defaultCommissionRate: commNum,
          paymentMethod: form.paymentMethod,
          paymentDetails: form.paymentDetails.trim(),
          skills,
          notes: form.notes.trim(),
        });

        await writePortalAuditLog({
          actorId: adminUser.uid,
          actorEmail: adminUser.email,
          actorRole: 'admin',
          action: 'employee_updated',
          entityType: 'employee',
          entityId: editing.id,
          summary: `Updated profile for ${form.fullName.trim()} (${editing.employeeCode}).`,
        });

        setNotice({ type: 'success', message: `Updated ${form.fullName.trim()} successfully.` });
        setModalOpen(false);
      } else {
        const emailLower = form.officialEmail.trim().toLowerCase();
        const code = generateEmployeeCode(employees.map((x) => x.employeeCode));
        const rawPassword = form.tempPassword.trim();
        const prov = rawPassword
          ? await provisionEmployeeAuthUser(emailLower, rawPassword)
          : { ok: false, authProviderDisabled: true, uid: undefined, error: undefined };

        if (rawPassword && !prov.ok && !prov.authProviderDisabled) {
          setNotice({ type: 'error', message: prov.error || 'Could not create employee account.' });
          setSaving(false);
          return;
        }

        const id = prov.ok && prov.uid ? prov.uid : makeSafeId('emp');
        const status: EmployeeStatus = prov.ok ? 'active' : 'pending_auth';

        const newRecord: Omit<EmployeeRecord, 'createdAt' | 'updatedAt' | 'lastLoginAt'> = {
          id,
          authUid: id,
          employeeCode: code,
          fullName: form.fullName.trim(),
          role: 'employee',
          status,
          designation: form.designation.trim(),
          department: form.department.trim(),
          employmentType: form.employmentType,
          joiningDate: form.joiningDate,
          officialEmail: emailLower,
          personalEmail: form.personalEmail.trim(),
          phone: form.phone.trim(),
          whatsapp: form.whatsapp.trim(),
          telegram: form.telegram.trim(),
          facebook: form.facebook.trim(),
          linkedin: form.linkedin.trim(),
          address: form.address.trim(),
          dob: form.dob.trim(),
          monthlySalary: salaryNum,
          salaryCurrency: form.salaryCurrency,
          defaultCommissionRate: commNum,
          paymentMethod: form.paymentMethod,
          paymentDetails: form.paymentDetails.trim(),
          skills,
          notes: form.notes.trim(),
          mustChangePassword: Boolean(prov.ok && rawPassword),
          createdBy: adminUser.email.toLowerCase(),
        };

        await createEmployeeDoc(newRecord);
        await createEmployeeInvite(newRecord);
        await writePortalAuditLog({
          actorId: adminUser.uid,
          actorEmail: adminUser.email,
          actorRole: 'admin',
          action: 'employee_created',
          entityType: 'employee',
          entityId: id,
          summary: `Created employee account & Google invite for ${newRecord.fullName} (${code}).`,
        });

        setModalOpen(false);
        setCreatedCredentials({
          employee: newRecord as EmployeeRecord,
          tempPassword: prov.ok && rawPassword ? rawPassword : undefined,
          note: prov.ok
            ? undefined
            : `Google Sign-In is ready immediately! Ask ${newRecord.fullName} to click "Continue with Google" using ${emailLower}.`,
        });
      }
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save employee.' });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (emp: EmployeeRecord, nextStatus: EmployeeStatus) => {
    const adminUser = auth?.currentUser;
    if (!adminUser?.email) return;
    try {
      await updateEmployeeDoc(emp.id, { status: nextStatus });
      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: `employee_${nextStatus}`,
        entityType: 'employee',
        entityId: emp.id,
        summary: `Set ${emp.fullName} (${emp.employeeCode}) status to ${nextStatus}.`,
      });
      setNotice({ type: 'success', message: `${emp.fullName} marked as ${nextStatus}.` });
      if (viewing?.id === emp.id) setViewing({ ...emp, status: nextStatus });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Status update failed.' });
    }
  };

  const handleResetPassword = async (emp: EmployeeRecord) => {
    const res = await sendEmployeePasswordReset(emp.officialEmail);
    if (res.ok) {
      setNotice({ type: 'success', message: `Password reset email sent to ${emp.officialEmail}.` });
    } else {
      setNotice({ type: 'error', message: res.error || 'Could not send password reset email.' });
    }
  };

  const handleDeleteOrArchive = async () => {
    if (!deleting) return;
    const adminUser = auth?.currentUser;
    if (!adminUser?.email) return;
    try {
      const historyCount = await fetchEmployeeHistoryCount(deleting.id);
      if (historyCount > 0) {
        await updateEmployeeDoc(deleting.id, { status: 'archived' });
        await writePortalAuditLog({
          actorId: adminUser.uid,
          actorEmail: adminUser.email,
          actorRole: 'admin',
          action: 'employee_archived',
          entityType: 'employee',
          entityId: deleting.id,
          summary: `Archived ${deleting.fullName} (${deleting.employeeCode}) to retain financial/project history.`,
        });
        setNotice({
          type: 'success',
          message: `${deleting.fullName} has project or financial records, so the account was safely archived (access revoked) instead of erased.`,
        });
      } else {
        await deleteEmployeeDoc(deleting.id);
        await writePortalAuditLog({
          actorId: adminUser.uid,
          actorEmail: adminUser.email,
          actorRole: 'admin',
          action: 'employee_deleted',
          entityType: 'employee',
          entityId: deleting.id,
          summary: `Deleted employee profile ${deleting.fullName} (${deleting.employeeCode}).`,
        });
        setNotice({ type: 'success', message: `Deleted ${deleting.fullName}.` });
      }
      setDeleting(null);
      if (viewing?.id === deleting.id) setViewing(null);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to remove employee.' });
    }
  };

  const copyText = (key: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const buildShareText = (emp: EmployeeRecord, tempPassword?: string) => {
    const loginUrl = `${CONTACT_INFO.websiteUrl}/employee/login`;
    const authLine = tempPassword
      ? `1st / Temporary Password: ${tempPassword}\nNote: Please change your temporary password on first login, or sign in with Google.`
      : `Sign-In Method: Click "Continue with Google" using ${emp.officialEmail} (no password required!).`;
    return `Welcome to ${settings.companyName}, ${emp.fullName}!\nEmployee ID: ${emp.employeeCode}\nDesignation: ${emp.designation}\nPortal Login: ${loginUrl}\nOfficial Google Email: ${emp.officialEmail}\n\n${authLine}`;
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Workforce Directory"
        title="Employee"
        accent="accounts"
        subtitle="Create individual accounts, manage roles & compensation, reset passwords, and generate official Welcome PDFs."
        actions={
          <button type="button" onClick={openCreateModal} className={BTN_PRIMARY}>
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Add Employee</span>
          </button>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, email, role, or department..."
            className={`${INPUT_CLASS} pl-10`}
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | EmployeeStatus)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-heading cursor-pointer"
        >
          <option value="all">All Statuses ({employees.length})</option>
          <option value="active">Active</option>
          <option value="pending_auth">Pending Login</option>
          <option value="inactive">Inactive</option>
          <option value="suspended">Suspended</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Users className="w-6 h-6" />}
            title="No employee accounts yet"
            description="Add your first team member to create their individual login, set salary & commission terms, and download their onboarding PDF."
            action={
              <button type="button" onClick={openCreateModal} className={BTN_PRIMARY}>
                <UserPlus className="w-4 h-4" />
                <span>Create First Employee</span>
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Employee</th>
                  <th className="text-left px-4 py-3">ID</th>
                  <th className="text-left px-4 py-3">Role / Dept</th>
                  <th className="text-right px-4 py-3">Base Salary</th>
                  <th className="text-right px-4 py-3">Comm.</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((emp) => (
                  <tr key={emp.id} className="hover:bg-[#F4F9FD]/60 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <InitialsAvatar name={emp.fullName} size="sm" />
                        <div className="min-w-0">
                          <p className="font-bold text-heading truncate">{emp.fullName}</p>
                          <p className="text-xs text-slate-500 truncate">{emp.officialEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#075985] whitespace-nowrap">
                      {emp.employeeCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-bold text-heading">{emp.designation}</p>
                      <p className="text-[11px] text-slate-500">{emp.department}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-xs font-bold text-heading whitespace-nowrap">
                      {formatMoney(emp.monthlySalary, emp.salaryCurrency)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {emp.defaultCommissionRate}%
                    </td>
                    <td className="px-4 py-3">
                      <StatusTag label={emp.status} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(emp)}
                          title="View Profile"
                          className="p-2 rounded-lg text-slate-500 hover:bg-[#E0F2FE] hover:text-[#0284C7] cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(emp)}
                          title="Edit Employee"
                          className="p-2 rounded-lg text-slate-500 hover:bg-[#E0F2FE] hover:text-[#0284C7] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => generateEmployeeWelcomePdf(emp, CONTACT_INFO.websiteUrl)}
                          title="Download Welcome PDF"
                          className="p-2 rounded-lg text-slate-500 hover:bg-[#ECFCCB] hover:text-[#075985] cursor-pointer"
                        >
                          <FileDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleResetPassword(emp)}
                          title="Send Password Reset Email"
                          className="p-2 rounded-lg text-slate-500 hover:bg-amber-50 hover:text-amber-700 cursor-pointer"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(emp)}
                          title="Archive or Delete"
                          className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Employee Modal */}
      <PortalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Employee — ${editing.employeeCode}` : 'Create New Employee Account'}
        subtitle={
          editing
            ? 'Update profile, role, compensation, and contact details.'
            : 'Provisions a Firebase Auth login on an isolated app instance so your Owner session stays signed in.'
        }
        size="xl"
      >
        <form onSubmit={handleSaveEmployee} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className={LABEL_CLASS}>Full Name *</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className={INPUT_CLASS}
                placeholder="e.g. Tanvir Ahmed"
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Official Login Email *</label>
              <input
                required
                type="email"
                disabled={Boolean(editing)}
                value={form.officialEmail}
                onChange={(e) => setForm({ ...form, officialEmail: e.target.value })}
                className={`${INPUT_CLASS} disabled:bg-slate-100`}
                placeholder="name@company.com"
              />
            </div>
            {!editing && (
              <div>
                <label className={LABEL_CLASS}>Temp Password (Optional — Google Sign-In works without one)</label>
                <div className="flex gap-1.5">
                  <input
                    minLength={6}
                    value={form.tempPassword}
                    onChange={(e) => setForm({ ...form, tempPassword: e.target.value })}
                    className={`${INPUT_CLASS} font-mono text-xs`}
                    placeholder="Leave blank for Google Sign-In only"
                  />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, tempPassword: generateTempPassword(12) })}
                    className="px-2.5 rounded-xl border border-slate-200 hover:border-[#0284C7] text-slate-600 cursor-pointer shrink-0"
                    title="Generate optional temporary password"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
            <div>
              <label className={LABEL_CLASS}>Designation *</label>
              <input
                required
                list="flx-designations"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className={INPUT_CLASS}
              />
              <datalist id="flx-designations">
                {settings.designations.map((d) => <option key={d} value={d} />)}
              </datalist>
            </div>
            <div>
              <label className={LABEL_CLASS}>Department *</label>
              <input
                required
                list="flx-departments"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className={INPUT_CLASS}
              />
              <datalist id="flx-departments">
                {settings.departments.map((d) => <option key={d} value={d} />)}
              </datalist>
            </div>
            <div>
              <label className={LABEL_CLASS}>Employment Type</label>
              <select
                value={form.employmentType}
                onChange={(e) => setForm({ ...form, employmentType: e.target.value as EmploymentType })}
                className={INPUT_CLASS}
              >
                {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Joining Date</label>
              <input
                type="date"
                value={form.joiningDate}
                onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label className={LABEL_CLASS}>Monthly Base Salary</label>
              <div className="flex gap-2">
                <select
                  value={form.salaryCurrency}
                  onChange={(e) => setForm({ ...form, salaryCurrency: e.target.value as PortalCurrency })}
                  className="px-2.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-heading"
                >
                  <option value="BDT">BDT</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={form.monthlySalary}
                  onChange={(e) => setForm({ ...form, monthlySalary: e.target.value })}
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>Default Commission (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={form.defaultCommissionRate}
                onChange={(e) => setForm({ ...form, defaultCommissionRate: e.target.value })}
                className={`${INPUT_CLASS} font-mono tabular-nums`}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/80">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              Personal &amp; Contact Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className={LABEL_CLASS}>Phone Number</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>WhatsApp</label>
                <input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Personal Email</label>
                <input type="email" value={form.personalEmail} onChange={(e) => setForm({ ...form, personalEmail: e.target.value })} className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Telegram</label>
                <input value={form.telegram} onChange={(e) => setForm({ ...form, telegram: e.target.value })} className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Facebook Profile</label>
                <input value={form.facebook} onChange={(e) => setForm({ ...form, facebook: e.target.value })} className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>LinkedIn (Optional)</label>
                <input value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Date of Birth (Optional)</label>
                <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Payment Method</label>
                <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className={INPUT_CLASS}>
                  {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Payment Account / Info</label>
                <input value={form.paymentDetails} onChange={(e) => setForm({ ...form, paymentDetails: e.target.value })} className={INPUT_CLASS} placeholder="Account / wallet reference" />
              </div>
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Address</label>
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Skills (comma separated)</label>
                <input value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} className={INPUT_CLASS} placeholder="React, AI, Sales" />
              </div>
              <div className="sm:col-span-3">
                <label className={LABEL_CLASS}>Internal Management Notes</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={INPUT_CLASS} />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/80">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_OUTLINE}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={BTN_PRIMARY}>
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Account'}
            </button>
          </div>
        </form>
      </PortalModal>

      {/* Post-Creation Onboarding Credentials Modal */}
      <PortalModal
        open={Boolean(createdCredentials)}
        onClose={() => setCreatedCredentials(null)}
        title="Employee Created — Onboarding Brief"
        subtitle="Share login instructions securely. Passwords are never stored in Firestore or PDFs."
        size="md"
      >
        {createdCredentials && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#F4F9FD] border border-sky-200/80 space-y-2 text-sm">
              <p className="font-bold text-heading">
                {createdCredentials.employee.fullName} ({createdCredentials.employee.employeeCode})
              </p>
              <p className="text-xs text-body">
                Login Email: <span className="font-mono font-bold text-[#075985]">{createdCredentials.employee.officialEmail}</span>
              </p>
              {createdCredentials.tempPassword && (
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-400">One-Time Temporary Password</p>
                    <p className="font-mono text-sm font-bold text-heading">{createdCredentials.tempPassword}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText('pwd', createdCredentials.tempPassword!)}
                    className={BTN_OUTLINE}
                  >
                    {copiedKey === 'pwd' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'pwd' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              )}
              {createdCredentials.note && (
                <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 p-3 rounded-xl font-medium">
                  {createdCredentials.note}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  generateEmployeeWelcomePdf(
                    createdCredentials.employee,
                    CONTACT_INFO.websiteUrl,
                    createdCredentials.tempPassword
                  )
                }
                className={BTN_ACCENT}
              >
                <FileDown className="w-4 h-4" />
                <span>Download Welcome PDF</span>
              </button>
              <a
                href={`mailto:${createdCredentials.employee.officialEmail}?subject=${encodeURIComponent('Welcome to Floraxen Labs — Portal Access')}&body=${encodeURIComponent(buildShareText(createdCredentials.employee, createdCredentials.tempPassword))}`}
                className={BTN_OUTLINE}
              >
                <Mail className="w-4 h-4 text-[#0284C7]" />
                <span>Share via Email</span>
              </a>
              <a
                href={`https://wa.me/${(createdCredentials.employee.whatsapp || createdCredentials.employee.phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(buildShareText(createdCredentials.employee, createdCredentials.tempPassword))}`}
                target="_blank"
                rel="noopener noreferrer"
                className={BTN_OUTLINE}
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </PortalModal>

      {/* View Full Profile Modal */}
      <PortalModal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? viewing.fullName : ''}
        subtitle={viewing ? `${viewing.employeeCode} · ${viewing.designation} · ${viewing.department}` : ''}
        size="lg"
      >
        {viewing && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <InitialsAvatar name={viewing.fullName} size="lg" dark />
                <div>
                  <StatusTag label={viewing.status} />
                  <p className="text-xs text-slate-500 mt-1">Joined: {viewing.joiningDate || '—'} · Last Login: {formatShortDate(viewing.lastLoginAt)}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => generateEmployeeWelcomePdf(viewing, CONTACT_INFO.websiteUrl)}
                  className={BTN_ACCENT}
                >
                  <FileDown className="w-4 h-4" />
                  <span>Welcome PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => generateEmployeeProfilePdf(viewing)}
                  className={BTN_OUTLINE}
                >
                  <FileDown className="w-4 h-4 text-[#0284C7]" />
                  <span>Profile PDF</span>
                </button>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm border-t border-slate-200 pt-4">
              {[
                ['Official Email', viewing.officialEmail],
                ['Personal Email', viewing.personalEmail || '—'],
                ['Phone', viewing.phone || '—'],
                ['WhatsApp', viewing.whatsapp || '—'],
                ['Telegram', viewing.telegram || '—'],
                ['Facebook', viewing.facebook || '—'],
                ['LinkedIn', viewing.linkedin || '—'],
                ['Date of Birth', viewing.dob || '—'],
                ['Employment Type', viewing.employmentType],
                ['Base Salary', formatMoney(viewing.monthlySalary, viewing.salaryCurrency)],
                ['Commission Rate', `${viewing.defaultCommissionRate}%`],
                ['Payment Method', `${viewing.paymentMethod || '—'} ${viewing.paymentDetails ? `(${viewing.paymentDetails})` : ''}`],
                ['Address', viewing.address || '—'],
                ['Skills', (viewing.skills || []).join(', ') || '—'],
              ].map(([k, v]) => (
                <div key={k} className="pb-2 border-b border-slate-100">
                  <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{k}</dt>
                  <dd className="text-heading font-semibold break-words mt-0.5">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
              <div className="flex flex-wrap gap-2">
                {viewing.status !== 'active' && (
                  <button type="button" onClick={() => void handleStatusChange(viewing, 'active')} className={BTN_PRIMARY}>
                    Activate
                  </button>
                )}
                {viewing.status === 'active' && (
                  <button type="button" onClick={() => void handleStatusChange(viewing, 'inactive')} className={BTN_OUTLINE}>
                    Deactivate
                  </button>
                )}
                {viewing.status !== 'suspended' && (
                  <button type="button" onClick={() => void handleStatusChange(viewing, 'suspended')} className={BTN_DANGER}>
                    <ShieldAlert className="w-4 h-4" />
                    <span>Suspend</span>
                  </button>
                )}
              </div>
              <button type="button" onClick={() => void handleResetPassword(viewing)} className={BTN_OUTLINE}>
                <KeyRound className="w-4 h-4 text-[#0284C7]" />
                <span>Reset Password</span>
              </button>
            </div>
          </div>
        )}
      </PortalModal>

      {/* Delete / Archive Confirmation Modal */}
      <PortalModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Confirm Account Removal"
        subtitle={deleting ? `${deleting.fullName} (${deleting.employeeCode})` : ''}
        size="md"
      >
        {deleting && (
          <div className="space-y-4">
            <p className="text-sm text-body leading-relaxed">
              If this employee has existing projects, salary records, or payments, Floraxen Labs will automatically <strong>archive</strong> the account and revoke portal access to preserve your financial audit history. Otherwise, the record is deleted permanently.
            </p>
            <div className="flex justify-end gap-2.5">
              <button type="button" onClick={() => setDeleting(null)} className={BTN_OUTLINE}>
                Cancel
              </button>
              <button type="button" onClick={() => void handleDeleteOrArchive()} className={BTN_DANGER}>
                Confirm Removal
              </button>
            </div>
          </div>
        )}
      </PortalModal>
    </div>
  );
}
