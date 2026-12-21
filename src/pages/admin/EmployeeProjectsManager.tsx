import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Eye,
  Trash2,
  ExternalLink,
  FolderKanban,
} from 'lucide-react';
import { auth } from '@/lib/firebase';
import {
  createPortalNotification,
  createPortalProject,
  deletePortalProject,
  reviewPortalProjectByAdmin,
  subscribeAllPortalProjects,
  subscribeEmployees,
  subscribeSystemSettings,
  writePortalAuditLog,
} from '@/lib/portalService';
import { calculateCommission, formatDateTime, formatMoney } from '@/lib/portalFinance';
import {
  DEFAULT_SYSTEM_SETTINGS,
  type CommissionOverrideType,
  type EmployeeRecord,
  type PaymentStatus,
  type PortalCurrency,
  type PortalProjectRecord,
  type ProjectStatus,
  type SystemSettingsRecord,
} from '@/types/portal';
import {
  BTN_ACCENT,
  BTN_DANGER,
  BTN_OUTLINE,
  BTN_PRIMARY,
  EmptyState,
  INPUT_CLASS,
  LABEL_CLASS,
  PortalModal,
  PortalNotice,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';

const PROJECT_STATUSES: ProjectStatus[] = [
  'Draft',
  'Submitted',
  'Under Review',
  'Approved',
  'Revision Required',
  'Rejected',
  'Completed',
];

export default function EmployeeProjectsManager() {
  const [projects, setProjects] = useState<PortalProjectRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [settings, setSettings] = useState<SystemSettingsRecord>({
    ...DEFAULT_SYSTEM_SETTINGS,
    updatedBy: 'default',
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [reviewing, setReviewing] = useState<PortalProjectRecord | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Review state
  const [revDeal, setRevDeal] = useState('');
  const [revOverride, setRevOverride] = useState<CommissionOverrideType>('default');
  const [revRate, setRevRate] = useState('');
  const [revFixed, setRevFixed] = useState('');
  const [revPayStatus, setRevPayStatus] = useState<PaymentStatus>('Unpaid');
  const [revAdminNotes, setRevAdminNotes] = useState('');
  const [revFinNotes, setRevFinNotes] = useState('');
  const [revReason, setRevReason] = useState('');

  // Assign new project state
  const [newTitle, setNewTitle] = useState('');
  const [newClient, setNewClient] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newService, setNewService] = useState(DEFAULT_SYSTEM_SETTINGS.serviceCategories[0]);
  const [newEmployeeId, setNewEmployeeId] = useState('');
  const [newCurrency, setNewCurrency] = useState<PortalCurrency>('USD');
  const [newAmount, setNewAmount] = useState('0');
  const [newRate, setNewRate] = useState('10');
  const [newDue, setNewDue] = useState('');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    const u1 = subscribeAllPortalProjects(setProjects);
    const u2 = subscribeEmployees(setEmployees);
    const u3 = subscribeSystemSettings(setSettings);
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (serviceFilter !== 'all' && p.serviceCategory !== serviceFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.employeeName.toLowerCase().includes(q) ||
        p.serviceCategory.toLowerCase().includes(q)
      );
    });
  }, [projects, search, statusFilter, serviceFilter]);

  const openReview = (p: PortalProjectRecord) => {
    setReviewing(p);
    setRevDeal(String(p.dealAmount));
    setRevOverride(p.commissionOverrideType);
    setRevRate(String(p.commissionRate));
    setRevFixed(String(p.commissionFixedAmount || 0));
    setRevPayStatus(p.paymentStatus);
    setRevAdminNotes(p.adminNotes || '');
    setRevFinNotes(p.financialNotes || '');
    setRevReason(p.rejectionReason || '');
  };

  const previewCommission = calculateCommission(
    Number(revDeal) || 0,
    Number(revRate) || 0,
    revOverride,
    Number(revFixed) || 0
  );

  const handleReviewAction = async (nextStatus: ProjectStatus) => {
    if (!reviewing) return;
    const adminUser = auth?.currentUser;
    if (!adminUser?.email) return;

    if ((nextStatus === 'Rejected' || nextStatus === 'Revision Required') && !revReason.trim()) {
      setNotice({ type: 'error', message: `Please provide a reason before marking as ${nextStatus}.` });
      return;
    }

    setSaving(true);
    try {
      await reviewPortalProjectByAdmin({
        project: reviewing,
        newStatus: nextStatus,
        adminEmail: adminUser.email,
        adminUid: adminUser.uid,
        dealAmount: Math.max(0, Number(revDeal) || 0),
        commissionOverrideType: revOverride,
        commissionRate: Math.min(100, Math.max(0, Number(revRate) || 0)),
        commissionFixedAmount: Math.max(0, Number(revFixed) || 0),
        approvedCommission: previewCommission,
        paymentStatus: revPayStatus,
        rejectionReason: revReason.trim(),
        adminNotes: revAdminNotes.trim(),
        financialNotes: revFinNotes.trim(),
      });
      setNotice({ type: 'success', message: `Project "${reviewing.title}" updated to ${nextStatus}.` });
      setReviewing(null);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to review project.' });
    } finally {
      setSaving(false);
    }
  };

  const handleAssignProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const adminUser = auth?.currentUser;
    if (!adminUser?.email) return;
    const emp = employees.find((x) => x.id === newEmployeeId);
    if (!emp) {
      setNotice({ type: 'error', message: 'Please select an employee to assign this project.' });
      return;
    }
    setSaving(true);
    try {
      const amount = Math.max(0, Number(newAmount) || 0);
      const rate = Math.min(100, Math.max(0, Number(newRate) || emp.defaultCommissionRate));
      const est = calculateCommission(amount, rate, 'default', 0);
      const id = await createPortalProject(
        {
          title: newTitle.trim(),
          clientName: newClient.trim(),
          clientContact: newContact.trim(),
          serviceCategory: newService,
          description: newDesc.trim(),
          employeeId: emp.id,
          employeeName: emp.fullName,
          dealCurrency: newCurrency,
          dealAmount: amount,
          commissionRate: rate,
          commissionOverrideType: 'default',
          commissionFixedAmount: 0,
          estimatedCommission: est,
          approvedCommission: 0,
          paymentStatus: 'Unpaid',
          status: 'Approved',
          dueDate: newDue,
          assignedBy: adminUser.email.toLowerCase(),
          history: [
            {
              status: 'Approved',
              actor: adminUser.email,
              role: 'admin',
              note: 'Project assigned directly by management.',
              at: new Date().toISOString(),
            },
          ],
        },
        { isAdmin: true }
      );
      await createPortalNotification({
        recipientId: emp.id,
        recipientRole: 'employee',
        title: `New Project Assigned: ${newTitle.trim()}`,
        message: `You have been assigned to "${newTitle.trim()}" for ${newClient.trim()}.`,
        category: 'project',
        link: '/employee/projects',
        createdBy: adminUser.uid,
      });
      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: 'project_assigned',
        entityType: 'portal_project',
        entityId: id,
        summary: `Assigned project "${newTitle.trim()}" to ${emp.fullName}.`,
      });
      setAssignOpen(false);
      setNewTitle('');
      setNewClient('');
      setNewContact('');
      setNewDesc('');
      setNewAmount('0');
      setNotice({ type: 'success', message: 'Project assigned successfully.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to assign project.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (p: PortalProjectRecord) => {
    const adminUser = auth?.currentUser;
    if (!adminUser?.email) return;
    try {
      await deletePortalProject(p.id);
      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: 'project_deleted',
        entityType: 'portal_project',
        entityId: p.id,
        summary: `Deleted project record "${p.title}".`,
      });
      setNotice({ type: 'success', message: `Deleted "${p.title}".` });
      if (reviewing?.id === p.id) setReviewing(null);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to delete project.' });
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Deals & Deliveries"
        title="Client"
        accent="projects"
        subtitle="Review employee submissions, approve official revenue & commissions, request revisions, or assign projects directly."
        actions={
          <button type="button" onClick={() => setAssignOpen(true)} className={BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            <span>Assign Project</span>
          </button>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by project, client, employee, or service..."
            className={`${INPUT_CLASS} pl-10`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-heading"
        >
          <option value="all">All Statuses</option>
          {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-heading"
        >
          <option value="all">All Services</option>
          {settings.serviceCategories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="w-6 h-6" />}
            title="No internal projects found"
            description="Employee project submissions and owner-assigned client deals appear here for review and revenue approval."
            action={
              <button type="button" onClick={() => setAssignOpen(true)} className={BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                <span>Assign First Project</span>
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Project / Client</th>
                  <th className="text-left px-4 py-3">Employee</th>
                  <th className="text-left px-4 py-3">Service</th>
                  <th className="text-right px-4 py-3">Deal Value</th>
                  <th className="text-right px-4 py-3">Commission</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Payout</th>
                  <th className="text-right px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F4F9FD]/60">
                    <td className="px-5 py-3">
                      <p className="font-bold text-heading">{p.title}</p>
                      <p className="text-xs text-slate-500">{p.clientName}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-body">{p.employeeName}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{p.serviceCategory}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-heading whitespace-nowrap">
                      {formatMoney(p.dealAmount, p.dealCurrency)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-xs font-bold text-[#075985] whitespace-nowrap">
                      {formatMoney(p.approvedCommission || p.estimatedCommission, p.dealCurrency)}
                    </td>
                    <td className="px-4 py-3"><StatusTag label={p.status} /></td>
                    <td className="px-4 py-3"><StatusTag label={p.paymentStatus} /></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openReview(p)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-[#E0F2FE] hover:text-[#0284C7] cursor-pointer"
                          title="Review & Manage"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteProject(p)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                          title="Delete"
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

      {/* Review & Approval Modal */}
      <PortalModal
        open={Boolean(reviewing)}
        onClose={() => setReviewing(null)}
        title={reviewing ? reviewing.title : ''}
        subtitle={reviewing ? `Submitted by ${reviewing.employeeName} · Client: ${reviewing.clientName}` : ''}
        size="xl"
      >
        {reviewing && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <StatusTag label={reviewing.status} />
              <StatusTag label={reviewing.paymentStatus} />
              <span className="text-xs text-slate-500">{reviewing.serviceCategory}</span>
              {reviewing.approvedBy && (
                <span className="text-xs text-emerald-700 font-semibold">
                  Approved by {reviewing.approvedBy} ({formatDateTime(reviewing.approvedAt)})
                </span>
              )}
            </div>

            {reviewing.description && (
              <div className="p-4 rounded-2xl bg-[#F4F9FD] border border-sky-200/70 text-sm text-body whitespace-pre-wrap">
                {reviewing.description}
              </div>
            )}

            {reviewing.employeeNotes && (
              <div className="text-xs text-body">
                <strong className="text-heading">Employee Notes:</strong> {reviewing.employeeNotes}
              </div>
            )}

            {reviewing.evidenceUrls && reviewing.evidenceUrls.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-600">Submitted Evidence / Links:</p>
                <div className="flex flex-wrap gap-2">
                  {reviewing.evidenceUrls.map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7] hover:underline bg-sky-50 px-3 py-1.5 rounded-lg border border-sky-200"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span className="truncate max-w-[220px]">{url}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-200">
              <div>
                <label className={LABEL_CLASS}>Approved Deal ({reviewing.dealCurrency})</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={revDeal}
                  onChange={(e) => setRevDeal(e.target.value)}
                  className={`${INPUT_CLASS} font-mono tabular-nums`}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Commission Mode</label>
                <select
                  value={revOverride}
                  onChange={(e) => setRevOverride(e.target.value as CommissionOverrideType)}
                  className={INPUT_CLASS}
                >
                  <option value="default">Default (%)</option>
                  <option value="percent">Override (%)</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>
                  {revOverride === 'fixed' ? `Fixed (${reviewing.dealCurrency})` : 'Rate (%)'}
                </label>
                {revOverride === 'fixed' ? (
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={revFixed}
                    onChange={(e) => setRevFixed(e.target.value)}
                    className={`${INPUT_CLASS} font-mono tabular-nums`}
                  />
                ) : (
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    value={revRate}
                    onChange={(e) => setRevRate(e.target.value)}
                    className={`${INPUT_CLASS} font-mono tabular-nums`}
                  />
                )}
              </div>
              <div>
                <label className={LABEL_CLASS}>Client Payment Status</label>
                <select
                  value={revPayStatus}
                  onChange={(e) => setRevPayStatus(e.target.value as PaymentStatus)}
                  className={INPUT_CLASS}
                >
                  <option value="Unpaid">Unpaid</option>
                  <option value="Partial">Partial</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
            </div>

            <div className="px-4 py-3 rounded-xl bg-[#ECFCCB] border border-lime-300 flex items-center justify-between">
              <span className="text-xs font-bold text-heading">Calculated Commission to Credit on Approval</span>
              <span className="font-mono tabular-nums text-base font-extrabold text-[#075985]">
                {formatMoney(previewCommission, reviewing.dealCurrency)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLASS}>Rejection / Revision Feedback (Required if Rejecting)</label>
                <textarea rows={2} value={revReason} onChange={(e) => setRevReason(e.target.value)} className={INPUT_CLASS} placeholder="Explain required changes or rejection reason..." />
              </div>
              <div>
                <label className={LABEL_CLASS}>Internal Admin Notes</label>
                <textarea rows={2} value={revAdminNotes} onChange={(e) => setRevAdminNotes(e.target.value)} className={INPUT_CLASS} placeholder="Management notes..." />
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>Financial Audit Note</label>
              <input value={revFinNotes} onChange={(e) => setRevFinNotes(e.target.value)} className={INPUT_CLASS} placeholder="Invoice reference, override justification, etc." />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" disabled={saving} onClick={() => void handleReviewAction('Revision Required')} className={BTN_OUTLINE}>
                <RotateCcw className="w-4 h-4 text-amber-600" />
                <span>Request Revision</span>
              </button>
              <button type="button" disabled={saving} onClick={() => void handleReviewAction('Rejected')} className={BTN_DANGER}>
                <XCircle className="w-4 h-4" />
                <span>Reject</span>
              </button>
              <button type="button" disabled={saving} onClick={() => void handleReviewAction('Approved')} className={BTN_PRIMARY}>
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve Revenue</span>
              </button>
              <button type="button" disabled={saving} onClick={() => void handleReviewAction('Completed')} className={BTN_ACCENT}>
                <CheckCircle2 className="w-4 h-4 text-[#075985]" />
                <span>Mark Completed</span>
              </button>
            </div>

            {reviewing.history && reviewing.history.length > 0 && (
              <div className="pt-4 border-t border-slate-200">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                  Submission &amp; Approval History
                </h4>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {reviewing.history.map((h, i) => (
                    <div key={`${h.at}-${i}`} className="text-xs flex flex-wrap justify-between gap-2 bg-[#F4F9FD] px-3 py-2 rounded-lg">
                      <span><strong>{h.status}</strong> — {h.note}</span>
                      <span className="text-slate-500 font-mono">{h.actor} · {formatDateTime(h.at)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </PortalModal>

      {/* Assign Project Modal */}
      <PortalModal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Assign Project to Employee"
        subtitle="Create a project directly assigned to an active team member."
        size="lg"
      >
        <form onSubmit={handleAssignProject} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLASS}>Project Title *</label>
              <input required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Client Name *</label>
              <input required value={newClient} onChange={(e) => setNewClient(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Assign To Employee *</label>
              <select
                required
                value={newEmployeeId}
                onChange={(e) => {
                  const id = e.target.value;
                  setNewEmployeeId(id);
                  const emp = employees.find((x) => x.id === id);
                  if (emp) setNewRate(String(emp.defaultCommissionRate));
                }}
                className={INPUT_CLASS}
              >
                <option value="">Select employee...</option>
                {employees.filter((e) => e.status === 'active').map((e) => (
                  <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Service Category</label>
              <select value={newService} onChange={(e) => setNewService(e.target.value)} className={INPUT_CLASS}>
                {settings.serviceCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Deal Amount</label>
              <div className="flex gap-2">
                <select value={newCurrency} onChange={(e) => setNewCurrency(e.target.value as PortalCurrency)} className="px-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold">
                  <option value="USD">USD</option>
                  <option value="BDT">BDT</option>
                  <option value="EUR">EUR</option>
                </select>
                <input type="number" min="0" step="any" value={newAmount} onChange={(e) => setNewAmount(e.target.value)} className={`${INPUT_CLASS} font-mono tabular-nums`} />
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>Commission Rate (%)</label>
              <input type="number" min="0" max="100" step="0.5" value={newRate} onChange={(e) => setNewRate(e.target.value)} className={`${INPUT_CLASS} font-mono tabular-nums`} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Client Contact (Optional)</label>
              <input value={newContact} onChange={(e) => setNewContact(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Due Date</label>
              <input type="date" value={newDue} onChange={(e) => setNewDue(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS}>Project Brief</label>
              <textarea rows={3} value={newDesc} onChange={(e) => setNewDesc(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAssignOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" disabled={saving} className={BTN_PRIMARY}>{saving ? 'Assigning...' : 'Assign Project'}</button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
