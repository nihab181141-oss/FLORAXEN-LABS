import { useEffect, useState } from 'react';
import { Megaphone, Plus, Trash2 } from 'lucide-react';
import { auth } from '@/lib/firebase';
import {
  createAnnouncement,
  deleteAnnouncement,
  subscribeAllAnnouncements,
  subscribeSystemSettings,
  writePortalAuditLog,
} from '@/lib/portalService';
import { formatDateTime } from '@/lib/portalFinance';
import {
  DEFAULT_SYSTEM_SETTINGS,
  type AnnouncementPriority,
  type AnnouncementRecord,
  type SystemSettingsRecord,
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

export default function AnnouncementsManager() {
  const [items, setItems] = useState<AnnouncementRecord[]>([]);
  const [settings, setSettings] = useState<SystemSettingsRecord>({
    ...DEFAULT_SYSTEM_SETTINGS,
    updatedBy: 'default',
  });
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState<AnnouncementPriority>('Normal');
  const [audience, setAudience] = useState<'all' | 'department'>('all');
  const [department, setDepartment] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const u1 = subscribeAllAnnouncements(setItems);
    const u2 = subscribeSystemSettings(setSettings);
    return () => {
      u1();
      u2();
    };
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const adminUser = auth?.currentUser;
    if (!adminUser?.email) return;
    try {
      const id = await createAnnouncement({
        title: title.trim(),
        body: body.trim(),
        priority,
        targetAudience: audience,
        targetDepartment: audience === 'department' ? department : undefined,
        attachmentUrl: attachmentUrl.trim() || undefined,
        published: true,
        createdBy: adminUser.email.toLowerCase(),
      });
      await writePortalAuditLog({
        actorId: adminUser.uid,
        actorEmail: adminUser.email,
        actorRole: 'admin',
        action: 'announcement_published',
        entityType: 'announcement',
        entityId: id,
        summary: `Published announcement "${title.trim()}" (${priority}).`,
      });
      setOpen(false);
      setTitle('');
      setBody('');
      setAttachmentUrl('');
      setNotice({ type: 'success', message: 'Announcement published.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to publish.' });
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Internal Broadcasts"
        title="Company"
        accent="announcements"
        subtitle="Publish priority updates and operational notices for all staff or specific departments."
        actions={
          <button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}>
            <Plus className="w-4 h-4" />
            <span>New Announcement</span>
          </button>
        }
      />

      {notice && <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />}

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/90">
            <EmptyState
              icon={<Megaphone className="w-6 h-6" />}
              title="No announcements yet"
              description="Post policy reminders, sprint kickoffs, or urgent operational alerts for your team."
              action={<button type="button" onClick={() => setOpen(true)} className={BTN_PRIMARY}><Plus className="w-4 h-4" /><span>Post Announcement</span></button>}
            />
          </div>
        ) : (
          items.map((a) => (
            <article key={a.id} className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusTag label={a.priority} />
                  <span className="text-xs font-semibold text-slate-500">
                    {a.targetAudience === 'all' ? 'All Employees' : a.targetDepartment || 'Department'}
                  </span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs font-mono text-slate-500">{formatDateTime(a.createdAt)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteAnnouncement(a.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  aria-label="Delete announcement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-krisha text-2xl text-heading tracking-wide">{a.title}</h3>
              <p className="text-sm text-body whitespace-pre-wrap leading-relaxed">{a.body}</p>
              {a.attachmentUrl && (
                <a href={a.attachmentUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-bold text-[#0284C7] hover:underline">
                  View Attachment →
                </a>
              )}
            </article>
          ))
        )}
      </div>

      <PortalModal open={open} onClose={() => setOpen(false)} title="Publish Announcement" size="md">
        <form onSubmit={handlePublish} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Headline *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLASS}>Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as AnnouncementPriority)} className={INPUT_CLASS}>
                <option value="Normal">Normal</option>
                <option value="Important">Important</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLASS}>Audience</label>
              <select value={audience} onChange={(e) => setAudience(e.target.value as 'all' | 'department')} className={INPUT_CLASS}>
                <option value="all">All Employees</option>
                <option value="department">Department</option>
              </select>
            </div>
          </div>
          {audience === 'department' && (
            <div>
              <label className={LABEL_CLASS}>Target Department</label>
              <select value={department} onChange={(e) => setDepartment(e.target.value)} className={INPUT_CLASS}>
                <option value="">Choose department...</option>
                {settings.departments.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className={LABEL_CLASS}>Message *</label>
            <textarea required rows={4} value={body} onChange={(e) => setBody(e.target.value)} className={INPUT_CLASS} />
          </div>
          <div>
            <label className={LABEL_CLASS}>Attachment URL (Optional)</label>
            <input type="url" value={attachmentUrl} onChange={(e) => setAttachmentUrl(e.target.value)} className={INPUT_CLASS} placeholder="https://..." />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>Publish Now</button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
