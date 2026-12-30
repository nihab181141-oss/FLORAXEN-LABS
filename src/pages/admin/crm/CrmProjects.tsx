import { useEffect, useState } from 'react';
import { FolderKanban, Plus, UserCheck, RotateCcw } from 'lucide-react';
import {
  delegateCrmProjectToEmployee,
  reclaimCrmProjectOwnership,
  saveCrmProject,
  subscribeCrmClients,
  subscribeCrmProjects,
} from '@/lib/crmService';
import { subscribeEmployees } from '@/lib/portalService';
import { formatMoney } from '@/lib/portalFinance';
import {
  CRM_PROJECT_STATUS_LABEL,
  CRM_SERVICE_CATEGORIES,
  type CrmClientRecord,
  type CrmProjectRecord,
  type CrmProjectStatus,
} from '@/types/crm';
import type { EmployeeRecord, PortalCurrency } from '@/types/portal';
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
import { CrmOwnershipBadge } from '@/components/crm/CrmShared';

export default function CrmProjects() {
  const [projects, setProjects] = useState<CrmProjectRecord[]>([]);
  const [clients, setClients] = useState<CrmClientRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [delegateTarget, setDelegateTarget] = useState<CrmProjectRecord | null>(null);

  // New project form
  const [clientId, setClientId] = useState('');
  const [title, setTitle] = useState('');
  const [serviceCategory, setServiceCategory] = useState<string>(CRM_SERVICE_CATEGORIES[0]);
  const [contractValue, setContractValue] = useState('0');
  const [currency, setCurrency] = useState<PortalCurrency>('USD');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');

  // Delegation form
  const [employeeId, setEmployeeId] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskInstructions, setTaskInstructions] = useState('');

  useEffect(() => {
    const u1 = subscribeCrmProjects(setProjects);
    const u2 = subscribeCrmClients(setClients);
    const u3 = subscribeEmployees(setEmployees);
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const activeEmployees = employees.filter((e) => e.status === 'active');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === clientId);
    if (!client) {
      setNotice({ type: 'error', message: 'Please select or create a confirmed client first.' });
      return;
    }
    try {
      await saveCrmProject({
        clientId: client.id,
        clientName: client.fullName,
        title,
        serviceCategory,
        description,
        contractValue: Number(contractValue) || 0,
        currency,
        status: 'planning',
        ownershipMode: 'owner_managed', // Always defaults to Owner Managed
        dueDate: dueDate || undefined,
      });
      setCreateOpen(false);
      setTitle('');
      setContractValue('0');
      setDescription('');
      setDueDate('');
      setNotice({ type: 'success', message: 'Owner-Managed client project created.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to create project.' });
    }
  };

  const handleDelegate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!delegateTarget) return;
    const emp = activeEmployees.find((em) => em.id === employeeId);
    if (!emp) {
      setNotice({ type: 'error', message: 'Please select an active employee.' });
      return;
    }
    try {
      await delegateCrmProjectToEmployee({
        project: delegateTarget,
        employeeId: emp.id,
        employeeName: emp.fullName,
        taskTitle: taskTitle || `Delivery: ${delegateTarget.title}`,
        taskInstructions,
        dueDate: delegateTarget.dueDate,
      });
      setDelegateTarget(null);
      setEmployeeId('');
      setTaskTitle('');
      setTaskInstructions('');
      setNotice({
        type: 'success',
        message: `Delegated execution task to ${emp.fullName}. Owner retains primary project ownership and client billing.`,
      });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Delegation failed.' });
    }
  };

  const handleReclaim = async (project: CrmProjectRecord) => {
    try {
      await reclaimCrmProjectOwnership(project);
      setNotice({
        type: 'success',
        message: `Reclaimed direct Owner-Managed execution for "${project.title}".`,
      });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Action failed.' });
    }
  };

  const handleStatusChange = async (p: CrmProjectRecord, next: CrmProjectStatus) => {
    await saveCrmProject({ ...p, status: next });
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Business & CRM"
        title="Client"
        accent="Projects"
        subtitle="Owner-Managed client projects by default. Optionally delegate delivery tasks to an employee without transferring ownership or exposing contract pricing."
        actions={
          <button
            type="button"
            onClick={() => {
              if (!clientId && clients[0]) setClientId(clients[0].id);
              setCreateOpen(true);
            }}
            className={BTN_PRIMARY}
          >
            <Plus className="w-4 h-4" />
            <span>New Client Project</span>
          </button>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {projects.length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="w-6 h-6" />}
            title="No client projects yet"
            description="Every client project defaults to Owner Managed. Convert a lead or create a project directly."
            action={
              <button type="button" onClick={() => setCreateOpen(true)} className={BTN_PRIMARY}>
                Create First Project
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold">
                <tr>
                  <th className="px-4 py-3">Project & Client</th>
                  <th className="px-4 py-3">Ownership</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Due</th>
                  <th className="px-4 py-3 text-right">Contract Value</th>
                  <th className="px-4 py-3 text-right">Delegation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F4F9FD] h-[52px]">
                    <td className="px-4 py-2.5">
                      <div className="font-semibold text-slate-900">{p.title}</div>
                      <div className="text-[11px] text-slate-500">{p.clientName} · {p.serviceCategory}</div>
                    </td>
                    <td className="px-4 py-2.5">
                      <CrmOwnershipBadge mode={p.ownershipMode} delegatedName={p.delegatedEmployeeName} />
                    </td>
                    <td className="px-4 py-2.5">
                      <select
                        value={p.status}
                        onChange={(e) => void handleStatusChange(p, e.target.value as CrmProjectStatus)}
                        className="px-2 py-1 rounded-md border border-slate-200 bg-white text-xs font-medium"
                      >
                        {Object.entries(CRM_PROJECT_STATUS_LABEL).map(([k, label]) => (
                          <option key={k} value={k}>{label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2.5 tabular-nums text-slate-600">{p.dueDate || '—'}</td>
                    <td className="px-4 py-2.5 text-right font-bold tabular-nums text-slate-900">
                      {formatMoney(p.contractValue, p.currency)}
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      {p.ownershipMode === 'delegated' ? (
                        <button
                          type="button"
                          onClick={() => void handleReclaim(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reclaim</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setDelegateTarget(p);
                            setTaskTitle(`Delivery: ${p.title}`);
                            setEmployeeId(activeEmployees[0]?.id || '');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-xs font-semibold text-[#075985] cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Assign to Employee</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Owner-Managed Project Modal */}
      <PortalModal open={createOpen} onClose={() => setCreateOpen(false)} title="New Owner-Managed Client Project">
        <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
          {clients.length === 0 && (
            <PortalNotice type="error" message="Add a confirmed client in Confirmed Clients before creating a project." />
          )}
          <div>
            <label className={LABEL_CLASS}>Confirmed Client *</label>
            <select required value={clientId} onChange={(e) => setClientId(e.target.value)} className={INPUT_CLASS}>
              <option value="">Select client...</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.fullName} ({c.email})</option>)}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Project Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={LABEL_CLASS}>Contract Value *</label>
              <input required type="number" min="0" step="0.01" value={contractValue} onChange={(e) => setContractValue(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Currency</label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value as PortalCurrency)} className={INPUT_CLASS}>
                <option value="USD">USD ($)</option>
                <option value="BDT">BDT (৳)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Target Due Date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Service Category</label>
            <select value={serviceCategory} onChange={(e) => setServiceCategory(e.target.value)} className={INPUT_CLASS}>
              {CRM_SERVICE_CATEGORIES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Scope / Description</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setCreateOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" disabled={clients.length === 0} className={BTN_PRIMARY}>Create Owner Project</button>
          </div>
        </form>
      </PortalModal>

      {/* Optional Delegation Modal */}
      <PortalModal
        open={Boolean(delegateTarget)}
        onClose={() => setDelegateTarget(null)}
        title="Assign Execution Task to Employee"
        subtitle="Creates a scoped task in the Employee Task queue. Contract pricing and client ownership remain strictly Owner Managed."
      >
        <form onSubmit={(e) => void handleDelegate(e)} className="space-y-4">
          {activeEmployees.length === 0 ? (
            <PortalNotice type="error" message="No active employees found. Add or activate an employee in Module 02 first." />
          ) : (
            <>
              <div>
                <label className={LABEL_CLASS}>Select Active Employee *</label>
                <select required value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className={INPUT_CLASS}>
                  {activeEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.fullName} — {emp.designation}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Task Title *</label>
                <input required value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div>
                <label className={LABEL_CLASS}>Execution Instructions (no pricing info)</label>
                <textarea rows={4} value={taskInstructions} onChange={(e) => setTaskInstructions(e.target.value)} className={INPUT_CLASS} />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <StatusTag label="Owner Retains Ownership" />
                <div className="flex gap-2">
                  <button type="button" onClick={() => setDelegateTarget(null)} className={BTN_OUTLINE}>Cancel</button>
                  <button type="submit" className={BTN_ACCENT}>Delegate Task</button>
                </div>
              </div>
            </>
          )}
        </form>
      </PortalModal>
    </div>
  );
}
