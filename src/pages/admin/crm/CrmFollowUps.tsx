import { useEffect, useMemo, useState } from 'react';
import { Clock, Plus, CheckCircle2, Trash2 } from 'lucide-react';
import {
  deleteCrmFollowUp,
  saveCrmFollowUp,
  subscribeCrmFollowUps,
  subscribeCrmLeads,
} from '@/lib/crmService';
import type { CrmFollowUpPriority, CrmFollowUpRecord, CrmLeadRecord } from '@/types/crm';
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

export default function CrmFollowUps() {
  const [items, setItems] = useState<CrmFollowUpRecord[]>([]);
  const [leads, setLeads] = useState<CrmLeadRecord[]>([]);
  const [filter, setFilter] = useState<'open' | 'overdue' | 'done' | 'all'>('open');
  const [modalOpen, setModalOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [priority, setPriority] = useState<CrmFollowUpPriority>('medium');
  const [linkedLeadId, setLinkedLeadId] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const u1 = subscribeCrmFollowUps(setItems);
    const u2 = subscribeCrmLeads(setLeads);
    return () => {
      u1();
      u2();
    };
  }, []);

  const todayKey = new Date().toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    return items.filter((f) => {
      if (filter === 'open') return f.status === 'open';
      if (filter === 'done') return f.status === 'done';
      if (filter === 'overdue') return f.status === 'open' && f.dueDate < todayKey;
      return true;
    });
  }, [items, filter, todayKey]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const lead = leads.find((l) => l.id === linkedLeadId);
    try {
      await saveCrmFollowUp({
        title,
        description,
        dueDate,
        priority,
        status: 'open',
        linkedType: lead ? 'lead' : 'general',
        linkedId: lead?.id,
        linkedName: lead?.fullName,
      });
      setModalOpen(false);
      setTitle('');
      setDescription('');
      setLinkedLeadId('');
      setNotice({ type: 'success', message: 'Follow-up reminder scheduled.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save reminder.' });
    }
  };

  const toggleDone = async (f: CrmFollowUpRecord) => {
    await saveCrmFollowUp({ ...f, status: f.status === 'done' ? 'open' : 'done' });
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Business & CRM"
        title="Follow-ups &"
        accent="Reminders"
        subtitle="Stay ahead of proposals, check-ins, and renewal conversations with overdue tracking."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className={BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            <span>Add Follow-up</span>
          </button>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="flex flex-wrap gap-2">
        {(['open', 'overdue', 'done', 'all'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border capitalize cursor-pointer ${
              filter === k
                ? 'bg-[#0284C7] text-white border-[#0284C7]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Clock className="w-6 h-6" />}
            title="No follow-ups in this view"
            description="Create a follow-up reminder to stay on top of active deals and client check-ins."
          />
        ) : (
          filtered.map((f) => {
            const overdue = f.status === 'open' && f.dueDate < todayKey;
            return (
              <div key={f.id} className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F4F9FD]/60">
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    aria-label="Toggle completed"
                    onClick={() => void toggleDone(f)}
                    className={`mt-0.5 cursor-pointer ${f.status === 'done' ? 'text-emerald-600' : 'text-slate-300 hover:text-[#0284C7]'}`}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold ${f.status === 'done' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                      {f.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <StatusTag label={overdue ? 'overdue' : f.priority} />
                      <span className="text-[11px] font-medium tabular-nums text-slate-500">Due: {f.dueDate}</span>
                      {f.linkedName && <span className="text-[11px] text-[#075985] font-semibold">· {f.linkedName}</span>}
                    </div>
                    {f.description && <p className="text-xs text-slate-600 mt-1">{f.description}</p>}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteCrmFollowUp(f.id)}
                  className="p-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      <PortalModal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule Follow-up Reminder">
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLASS} placeholder="Send revised pricing proposal" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={LABEL_CLASS}>Due Date *</label>
              <input required type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as CrmFollowUpPriority)} className={INPUT_CLASS}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Link to CRM Lead (optional)</label>
            <select value={linkedLeadId} onChange={(e) => setLinkedLeadId(e.target.value)} className={INPUT_CLASS}>
              <option value="">General reminder</option>
              {leads.map((l) => <option key={l.id} value={l.id}>{l.fullName} ({l.email})</option>)}
            </select>
          </div>
          <div>
            <label className={LABEL_CLASS}>Notes</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Save Follow-up</button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
