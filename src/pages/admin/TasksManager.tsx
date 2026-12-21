import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, CheckSquare } from 'lucide-react';
import { auth } from '@/lib/firebase';
import {
  createPortalNotification,
  createPortalTask,
  deletePortalTask,
  subscribeAllPortalProjects,
  subscribeAllTasks,
  subscribeEmployees,
  updatePortalTask,
  writePortalAuditLog,
} from '@/lib/portalService';
import type {
  EmployeeRecord,
  PortalProjectRecord,
  PortalTaskRecord,
  TaskPriority,
  TaskStatus,
} from '@/types/portal';
import {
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

const TASK_PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High', 'Urgent'];
const TASK_STATUSES: TaskStatus[] = ['Assigned', 'In Progress', 'Under Review', 'Completed', 'Overdue', 'Cancelled'];

export default function TasksManager() {
  const [tasks, setTasks] = useState<PortalTaskRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [projects, setProjects] = useState<PortalProjectRecord[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PortalTaskRecord | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [portalProjectId, setPortalProjectId] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [status, setStatus] = useState<TaskStatus>('Assigned');
  const [dueDate, setDueDate] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    const u1 = subscribeAllTasks(setTasks);
    const u2 = subscribeEmployees(setEmployees);
    const u3 = subscribeAllPortalProjects(setProjects);
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || t.employeeName.toLowerCase().includes(q);
    });
  }, [tasks, search, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setEmployeeId('');
    setPortalProjectId('');
    setPriority('Medium');
    setStatus('Assigned');
    setDueDate('');
    setAdminNotes('');
    setModalOpen(true);
  };

  const openEdit = (t: PortalTaskRecord) => {
    setEditing(t);
    setTitle(t.title);
    setDescription(t.description || '');
    setEmployeeId(t.employeeId);
    setPortalProjectId(t.portalProjectId || '');
    setPriority(t.priority);
    setStatus(t.status);
    setDueDate(t.dueDate || '');
    setAdminNotes(t.adminNotes || '');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const adminUser = auth?.currentUser;
    if (!adminUser?.email) return;
    const emp = employees.find((x) => x.id === employeeId);
    if (!emp) {
      setNotice({ type: 'error', message: 'Please select an employee.' });
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await updatePortalTask(editing.id, {
          title: title.trim(),
          description: description.trim(),
          employeeId: emp.id,
          employeeName: emp.fullName,
          portalProjectId,
          priority,
          status,
          dueDate,
          adminNotes: adminNotes.trim(),
          markCompleted: status === 'Completed' && editing.status !== 'Completed',
        });
        await writePortalAuditLog({
          actorId: adminUser.uid,
          actorEmail: adminUser.email,
          actorRole: 'admin',
          action: 'task_updated',
          entityType: 'task',
          entityId: editing.id,
          summary: `Updated task "${title.trim()}" (${status}).`,
        });
        setNotice({ type: 'success', message: 'Task updated.' });
      } else {
        const id = await createPortalTask({
          title: title.trim(),
          description: description.trim(),
          employeeId: emp.id,
          employeeName: emp.fullName,
          portalProjectId,
          priority,
          status: 'Assigned',
          dueDate,
          adminNotes: adminNotes.trim(),
          assignedBy: adminUser.email.toLowerCase(),
        });
        await createPortalNotification({
          recipientId: emp.id,
          recipientRole: 'employee',
          title: `New Task: ${title.trim()}`,
          message: `Priority: ${priority}${dueDate ? ` · Due ${dueDate}` : ''}`,
          category: 'task',
          link: '/employee/tasks',
          createdBy: adminUser.uid,
        });
        await writePortalAuditLog({
          actorId: adminUser.uid,
          actorEmail: adminUser.email,
          actorRole: 'admin',
          action: 'task_created',
          entityType: 'task',
          entityId: id,
          summary: `Assigned task "${title.trim()}" to ${emp.fullName}.`,
        });
        setNotice({ type: 'success', message: `Task assigned to ${emp.fullName}.` });
      }
      setModalOpen(false);
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save task.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (t: PortalTaskRecord) => {
    try {
      await deletePortalTask(t.id);
      setNotice({ type: 'success', message: `Deleted task "${t.title}".` });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to delete task.' });
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Execution Tracking"
        title="Task"
        accent="assignments"
        subtitle="Assign clear deliverables, set priorities and deadlines, and review employee progress updates."
        actions={
          <button type="button" onClick={openCreate} className={BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            <span>Assign Task</span>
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
            placeholder="Search tasks by title or assignee..."
            className={`${INPUT_CLASS} pl-10`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | TaskStatus)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-heading"
        >
          <option value="all">All Statuses</option>
          {TASK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<CheckSquare className="w-6 h-6" />}
            title="No tasks assigned yet"
            description="Create your first task and assign it to an active employee with priority and deadline tracking."
            action={
              <button type="button" onClick={openCreate} className={BTN_PRIMARY}>
                <Plus className="w-4 h-4" />
                <span>Create First Task</span>
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Task</th>
                  <th className="text-left px-4 py-3">Assigned To</th>
                  <th className="text-left px-4 py-3">Priority</th>
                  <th className="text-left px-4 py-3">Due Date</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F4F9FD]/60">
                    <td className="px-5 py-3">
                      <p className="font-bold text-heading">{t.title}</p>
                      {t.employeeNotes && (
                        <p className="text-xs text-slate-500 truncate max-w-xs">Note: {t.employeeNotes}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-body">{t.employeeName}</td>
                    <td className="px-4 py-3"><StatusTag label={t.priority} /></td>
                    <td className="px-4 py-3 text-xs font-mono tabular-nums text-slate-600">{t.dueDate || '—'}</td>
                    <td className="px-4 py-3"><StatusTag label={t.status} /></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(t)}
                          className="p-2 rounded-lg text-slate-500 hover:bg-[#E0F2FE] hover:text-[#0284C7] cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(t)}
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

      <PortalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Task' : 'Assign New Task'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS}>Task Title *</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Assign To *</label>
              <select required value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className={INPUT_CLASS}>
                <option value="">Select employee...</option>
                {employees.filter((e) => e.status === 'active').map((e) => (
                  <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Related Project (Optional)</label>
              <select value={portalProjectId} onChange={(e) => setPortalProjectId(e.target.value)} className={INPUT_CLASS}>
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)} className={INPUT_CLASS}>
                {TASK_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Due Date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={INPUT_CLASS} />
            </div>
            {editing && (
              <div>
                <label className={LABEL_CLASS}>Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)} className={INPUT_CLASS}>
                  {TASK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS}>Description / Instructions</label>
              <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS}>Internal Notes</label>
              <textarea rows={2} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} className={INPUT_CLASS} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" disabled={saving} className={BTN_PRIMARY}>{saving ? 'Saving...' : editing ? 'Save Task' : 'Assign Task'}</button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
