import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckSquare, Send } from 'lucide-react';
import type { EmployeeOutletContext } from './EmployeeLayout';
import { createPortalNotification, subscribeEmployeeTasks, updatePortalTask } from '@/lib/portalService';
import type { PortalTaskRecord } from '@/types/portal';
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

export default function EmployeeTasks() {
  const { user, employee } = useOutletContext<EmployeeOutletContext>();
  const [tasks, setTasks] = useState<PortalTaskRecord[]>([]);
  const [editing, setEditing] = useState<PortalTaskRecord | null>(null);
  const [status, setStatus] = useState<'Assigned' | 'In Progress' | 'Under Review'>('In Progress');
  const [notes, setNotes] = useState('');
  const [evidenceText, setEvidenceText] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    return subscribeEmployeeTasks(employee.id, setTasks);
  }, [employee.id]);

  const openTask = (t: PortalTaskRecord) => {
    setEditing(t);
    setStatus(t.status === 'Under Review' ? 'Under Review' : 'In Progress');
    setNotes(t.employeeNotes || '');
    setEvidenceText((t.evidenceUrls || []).join('\n'));
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const evidenceUrls = evidenceText
        .split('\n')
        .map((u) => u.trim())
        .filter((u) => u.startsWith('https://'))
        .slice(0, 15);
      await updatePortalTask(editing.id, {
        status,
        employeeNotes: notes.trim(),
        evidenceUrls,
      });
      if (status === 'Under Review') {
        await createPortalNotification({
          recipientId: 'ADMIN',
          recipientRole: 'admin',
          title: `Task Submitted for Review: ${editing.title}`,
          message: `${employee.fullName} moved "${editing.title}" to Under Review.`,
          category: 'task',
          link: '/admin/tasks',
          createdBy: user.uid,
        });
      }
      setEditing(null);
      setNotice({ type: 'success', message: `Task updated to "${status}".` });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to update task.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Assigned Deliverables"
        title="My"
        accent="tasks"
        subtitle="Track priorities and due dates, log progress notes, and submit completed deliverables for review."
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        {tasks.length === 0 ? (
          <EmptyState
            icon={<CheckSquare className="w-6 h-6" />}
            title="No tasks assigned"
            description="New tasks assigned by Floraxen Labs management appear here immediately."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F4F9FD] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Task</th>
                  <th className="text-left px-4 py-3">Priority</th>
                  <th className="text-left px-4 py-3">Due</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tasks.map((t) => {
                  const locked = t.status === 'Completed' || t.status === 'Cancelled';
                  return (
                    <tr key={t.id} className="hover:bg-[#F4F9FD]/60">
                      <td className="px-5 py-3">
                        <p className="font-bold text-heading">{t.title}</p>
                        {t.description && <p className="text-xs text-slate-500 line-clamp-2 max-w-lg">{t.description}</p>}
                      </td>
                      <td className="px-4 py-3"><StatusTag label={t.priority} /></td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{t.dueDate || '—'}</td>
                      <td className="px-4 py-3"><StatusTag label={t.status} /></td>
                      <td className="px-5 py-3 text-right">
                        {!locked && (
                          <button type="button" onClick={() => openTask(t)} className="text-xs font-bold text-[#0284C7] hover:underline cursor-pointer">
                            Update Progress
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

      <PortalModal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.title || ''} size="md">
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as 'Assigned' | 'In Progress' | 'Under Review')} className={INPUT_CLASS}>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Under Review">Submit for Review</option>
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Progress Notes</label>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Evidence / Deliverable HTTPS Links (one per line)</label>
            <textarea rows={2} value={evidenceText} onChange={(e) => setEvidenceText(e.target.value)} className={`${INPUT_CLASS} font-mono text-xs`} placeholder="https://..." />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" disabled={saving} className={BTN_PRIMARY}>
              <Send className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Update'}</span>
            </button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
