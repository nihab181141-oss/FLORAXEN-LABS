import { useEffect, useState } from 'react';
import { NotebookPen, Plus, Pin, Trash2 } from 'lucide-react';
import { deleteCrmNote, saveCrmNote, subscribeCrmNotes } from '@/lib/crmService';
import { formatDateTime } from '@/lib/portalFinance';
import type { CrmNoteRecord } from '@/types/crm';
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

export default function CrmWorkspace() {
  const [notes, setNotes] = useState<CrmNoteRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CrmNoteRecord | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<CrmNoteRecord['category']>('strategy');
  const [pinned, setPinned] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => subscribeCrmNotes(setNotes), []);

  const sorted = [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  const openEditor = (note?: CrmNoteRecord) => {
    setEditing(note || null);
    setTitle(note?.title || '');
    setBody(note?.body || '');
    setCategory(note?.category || 'strategy');
    setPinned(Boolean(note?.pinned));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveCrmNote({
        id: editing?.id,
        title,
        body,
        category,
        pinned,
      });
      setModalOpen(false);
      setNotice({ type: 'success', message: 'Workspace note saved.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save note.' });
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Business & CRM"
        title="Owner"
        accent="Workspace"
        subtitle="Private executive notes, sales playbooks, SOP checklists, and pinned reminders strictly visible to Owners."
        actions={
          <button type="button" onClick={() => openEditor()} className={BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            <span>New Note</span>
          </button>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      {sorted.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl">
          <EmptyState
            icon={<NotebookPen className="w-6 h-6" />}
            title="Your private workspace is empty"
            description="Store outreach scripts, quarterly goals, client playbooks, and SOP checklists here."
            action={
              <button type="button" onClick={() => openEditor()} className={BTN_PRIMARY}>
                Write First Note
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {sorted.map((n) => (
            <div key={n.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {n.pinned && <Pin className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />}
                    <h3 className="text-sm font-bold text-slate-900 truncate">{n.title}</h3>
                  </div>
                  <StatusTag label={n.category} />
                </div>
                <p className="text-xs text-slate-600 mt-2.5 whitespace-pre-line line-clamp-6 leading-relaxed">
                  {n.body || 'Empty note'}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400 tabular-nums">{formatDateTime(n.updatedAt)}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditor(n)}
                    className="px-2.5 py-1 rounded-md border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#0284C7] cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteCrmNote(n.id)}
                    className="p-1.5 rounded-md border border-red-200 bg-red-50 text-red-700 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <PortalModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Note' : 'New Private Note'} size="lg">
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS}>Title *</label>
              <input required maxLength={180} value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLASS} />
            </div>
            <div>
              <label className={LABEL_CLASS}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as CrmNoteRecord['category'])} className={INPUT_CLASS}>
                <option value="strategy">Strategy</option>
                <option value="sop">SOP</option>
                <option value="client">Client</option>
                <option value="personal">Personal</option>
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLASS}>Content</label>
            <textarea rows={8} maxLength={8000} value={body} onChange={(e) => setBody(e.target.value)} className={INPUT_CLASS} />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
            <span>Pin to top of workspace</span>
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Save Note</button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
