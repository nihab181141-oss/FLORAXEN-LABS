import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FolderKanban, Plus, Pencil, Send } from 'lucide-react';
import type { EmployeeOutletContext } from './EmployeeLayout';
import {
  createPortalNotification,
  createPortalProject,
  subscribeEmployeeProjects,
  updatePortalProjectByEmployee,
  writePortalAuditLog,
} from '@/lib/portalService';
import { calculateCommission, formatDateTime, formatMoney } from '@/lib/portalFinance';
import type { PortalCurrency, PortalProjectRecord } from '@/types/portal';
import {
  BTN_ACCENT,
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

export default function EmployeeProjects({ openSubmitByDefault = false }: { openSubmitByDefault?: boolean }) {
  const { user, employee, settings } = useOutletContext<EmployeeOutletContext>();
  const [projects, setProjects] = useState<PortalProjectRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(openSubmitByDefault);
  const [editing, setEditing] = useState<PortalProjectRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [serviceCategory, setServiceCategory] = useState(settings.serviceCategories[0] || 'Website Development');
  const [description, setDescription] = useState('');
  const [dealCurrency, setDealCurrency] = useState<PortalCurrency>(employee.salaryCurrency);
  const [dealAmount, setDealAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [employeeNotes, setEmployeeNotes] = useState('');
  const [evidenceText, setEvidenceText] = useState('');

  useEffect(() => {
    return subscribeEmployeeProjects(employee.id, setProjects);
  }, [employee.id]);

  const resetForm = () => {
    setEditing(null);
    setTitle('');
    setClientName('');
    setClientContact('');
    setServiceCategory(settings.serviceCategories[0] || 'Website Development');
    setDescription('');
    setDealCurrency(employee.salaryCurrency);
    setDealAmount('');
    setDueDate('');
    setEmployeeNotes('');
    setEvidenceText('');
  };

  const openEdit = (p: PortalProjectRecord) => {
    setEditing(p);
    setTitle(p.title);
    setClientName(p.clientName);
    setClientContact(p.clientContact || '');
    setServiceCategory(p.serviceCategory);
    setDescription(p.description || '');
    setDealCurrency(p.dealCurrency);
    setDealAmount(String(p.dealAmount));
    setDueDate(p.dueDate || '');
    setEmployeeNotes(p.employeeNotes || '');
    setEvidenceText((p.evidenceUrls || []).join('\n'));
    setModalOpen(true);
  };

  const estCommission = calculateCommission(
    Number(dealAmount) || 0,
    employee.defaultCommissionRate,
    'default',
    0
  );

  const handleSave = async (targetStatus: 'Draft' | 'Submitted') => {
    if (!title.trim() || !clientName.trim()) {
      setNotice({ type: 'error', message: 'Project title and client name are required.' });
      return;
    }
    const evidenceUrls = evidenceText
      .split('\n')
      .map((u) => u.trim())
      .filter((u) => u.startsWith('https://'))
      .slice(0, 15);

    setSaving(true);
    setNotice(null);
    try {
      const amount = Math.max(0, Number(dealAmount) || 0);
      if (editing) {
        const nextHistory = [
          ...(editing.history || []).slice(-23),
          {
            status: targetStatus,
            actor: employee.officialEmail,
            role: 'employee' as const,
            note: targetStatus === 'Submitted' ? 'Resubmitted for owner review.' : 'Updated draft.',
            at: new Date().toISOString(),
          },
        ];
        await updatePortalProjectByEmployee(editing.id, {
          title: title.trim(),
          clientName: clientName.trim(),
          clientContact: clientContact.trim(),
          serviceCategory,
          description: description.trim(),
          dealCurrency,
          dealAmount: amount,
          commissionRate: employee.defaultCommissionRate,
          status: targetStatus,
          dueDate,
          employeeNotes: employeeNotes.trim(),
          evidenceUrls,
          history: nextHistory,
        });
        if (targetStatus === 'Submitted') {
          await createPortalNotification({
            recipientId: 'ADMIN',
            recipientRole: 'admin',
            title: `Project Resubmitted: ${title.trim()}`,
            message: `${employee.fullName} resubmitted "${title.trim()}" (${formatMoney(amount, dealCurrency)}).`,
            category: 'project',
            link: '/admin/employee-projects',
            createdBy: user.uid,
          });
        }
        setNotice({ type: 'success', message: targetStatus === 'Submitted' ? 'Project resubmitted for approval.' : 'Draft updated.' });
      } else {
        const id = await createPortalProject(
          {
            title: title.trim(),
            clientName: clientName.trim(),
            clientContact: clientContact.trim(),
            serviceCategory,
            description: description.trim(),
            employeeId: employee.id,
            employeeName: employee.fullName,
            dealCurrency,
            dealAmount: amount,
            commissionRate: employee.defaultCommissionRate,
            commissionOverrideType: 'default',
            commissionFixedAmount: 0,
            estimatedCommission: estCommission,
            approvedCommission: 0,
            paymentStatus: 'Unpaid',
            status: targetStatus,
            dueDate,
            employeeNotes: employeeNotes.trim(),
            evidenceUrls,
            history: [
              {
                status: targetStatus,
                actor: employee.officialEmail,
                role: 'employee',
                note: targetStatus === 'Submitted' ? 'Submitted for owner approval.' : 'Saved as draft.',
                at: new Date().toISOString(),
              },
            ],
          },
          { markSubmitted: targetStatus === 'Submitted', isAdmin: false }
        );
        if (targetStatus === 'Submitted') {
          await createPortalNotification({
            recipientId: 'ADMIN',
            recipientRole: 'admin',
            title: `New Project Submission: ${title.trim()}`,
            message: `${employee.fullName} submitted "${title.trim()}" (${formatMoney(amount, dealCurrency)}).`,
            category: 'project',
            link: '/admin/employee-projects',
            createdBy: user.uid,
          });
          await writePortalAuditLog({
            actorId: user.uid,
            actorEmail: employee.officialEmail,
            actorRole: 'employee',
            action: 'project_submitted',
            entityType: 'portal_project',
            entityId: id,
            summary: `${employee.fullName} submitted project "${title.trim()}" (${dealCurrency} ${amount}).`,
          });
        }
        setNotice({
          type: 'success',
          message:
            targetStatus === 'Submitted'
              ? 'Submitted for management approval. Deal value counts toward revenue once approved.'
              : 'Draft saved.',
        });
      }
      resetForm();
      setModalOpen(false);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save project.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="My Submissions & Deals"
        title={openSubmitByDefault ? 'Submit' : 'My'}
        accent={openSubmitByDefault ? 'work' : 'projects'}
        subtitle="Submit client deals and work deliverables. Management reviews every submission before official revenue and commissions are approved."
        actions={
          <button
            type="button"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
            className={BTN_ACCENT}
          >
            <Plus className="w-4 h-4 text-[#075985]" />
            <span>New Submission</span>
          </button>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        {projects.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="w-6 h-6" />}
            title="No project submissions yet"
            description="Create a draft or submit a completed client deal for management review and commission approval."
            action={
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setModalOpen(true);
                }}
                className={BTN_PRIMARY}
              >
                <Send className="w-4 h-4" />
                <span>Submit Your First Project</span>
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Project / Client</th>
                  <th className="text-left px-4 py-3">Service</th>
                  <th className="text-right px-4 py-3">Deal Value</th>
                  <th className="text-right px-4 py-3">Est. / Approved Comm.</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Updated</th>
                  <th className="text-right px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((p) => {
                  const editable = ['Draft', 'Revision Required', 'Rejected'].includes(p.status);
                  return (
                    <tr key={p.id} className="hover:bg-[#F4F9FD]/60">
                      <td className="px-5 py-3">
                        <p className="font-bold text-heading">{p.title}</p>
                        <p className="text-xs text-slate-500">{p.clientName}</p>
                        {p.rejectionReason && (
                          <p className="text-xs text-red-700 mt-1">Feedback: {p.rejectionReason}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{p.serviceCategory}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-heading whitespace-nowrap">
                        {formatMoney(p.dealAmount, p.dealCurrency)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-xs font-bold text-[#075985] whitespace-nowrap">
                        {formatMoney(p.approvedCommission || p.estimatedCommission, p.dealCurrency)}
                        <span className="block text-[10px] font-normal text-slate-400">
                          {p.approvedCommission > 0 ? 'Approved' : 'Estimated'}
                        </span>
                      </td>
                      <td className="px-4 py-3"><StatusTag label={p.status} /></td>
                      <td className="px-4 py-3 text-xs font-mono text-slate-500 whitespace-nowrap">
                        {formatDateTime(p.updatedAt)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {editable && (
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>{p.status === 'Draft' ? 'Edit' : 'Resubmit'}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PortalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Update & Resubmit: ${editing.title}` : 'Submit Project / Client Deal'}
        subtitle="Your deal value becomes official company revenue only after Owner approval."
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLASS}>Project Title *</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Client Name *</label>
              <input required value={clientName} onChange={(e) => setClientName(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Service Category</label>
              <select value={serviceCategory} onChange={(e) => setServiceCategory(e.target.value)} className={INPUT_CLASS}>
                {settings.serviceCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Client Contact (Optional)</label>
              <input value={clientContact} onChange={(e) => setClientContact(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Deal Amount *</label>
              <div className="flex gap-2">
                <select value={dealCurrency} onChange={(e) => setDealCurrency(e.target.value as PortalCurrency)} className="px-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold">
                  <option value="USD">USD</option>
                  <option value="BDT">BDT</option>
                  <option value="EUR">EUR</option>
                </select>
                <input type="number" min="0" step="any" value={dealAmount} onChange={(e) => setDealAmount(e.target.value)} className={`${INPUT_CLASS} font-mono`} />
              </div>
            </div>
            <div>
              <label className={LABEL_CLASS}>Target / Completion Date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>

          <div className="px-4 py-3 rounded-xl bg-[#ECFCCB] border border-lime-300 flex items-center justify-between text-xs">
            <span className="font-bold text-heading">Estimated Commission ({employee.defaultCommissionRate}% default)</span>
            <span className="font-mono tabular-nums text-base font-extrabold text-[#075985]">
              {formatMoney(estCommission, dealCurrency)}
            </span>
          </div>

          <div>
            <label className={LABEL_CLASS}>Work Summary &amp; Deliverables</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Proof / Evidence HTTPS Links (one per line)</label>
            <textarea rows={2} value={evidenceText} onChange={(e) => setEvidenceText(e.target.value)} className={`${INPUT_CLASS} font-mono text-xs`} placeholder="https://..." />
          </div>
          <div>
            <label className={LABEL_CLASS}>Notes for Management</label>
            <textarea rows={2} value={employeeNotes} onChange={(e) => setEmployeeNotes(e.target.value)} className={INPUT_CLASS} />
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-200">
            <button type="button" disabled={saving} onClick={() => void handleSave('Draft')} className={BTN_OUTLINE}>
              Save Draft
            </button>
            <button type="button" disabled={saving} onClick={() => void handleSave('Submitted')} className={BTN_PRIMARY}>
              <Send className="w-4 h-4" />
              <span>{saving ? 'Submitting...' : 'Submit for Approval'}</span>
            </button>
          </div>
        </div>
      </PortalModal>
    </div>
  );
}
