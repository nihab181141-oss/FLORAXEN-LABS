import { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Mail, Plus, Search, StickyNote } from 'lucide-react';
import {
  logCrmMessage,
  subscribeCrmLeads,
  subscribeCrmMessages,
} from '@/lib/crmService';
import { formatDateTime } from '@/lib/portalFinance';
import type { CrmLeadRecord, CrmMessageRecord } from '@/types/crm';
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
import { CrmReplyModal } from '@/components/crm/CrmShared';

export default function CrmConversations() {
  const [messages, setMessages] = useState<CrmMessageRecord[]>([]);
  const [leads, setLeads] = useState<CrmLeadRecord[]>([]);
  const [search, setSearch] = useState('');
  const [activeEmail, setActiveEmail] = useState<string>('');
  const [replyOpen, setReplyOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const u1 = subscribeCrmMessages(setMessages);
    const u2 = subscribeCrmLeads(setLeads);
    return () => {
      u1();
      u2();
    };
  }, []);

  const threads = useMemo(() => {
    const map = new Map<string, { email: string; name: string; leadId?: string; messages: CrmMessageRecord[] }>();
    for (const m of messages) {
      const key = m.recipientEmail.toLowerCase();
      const cur = map.get(key) || {
        email: key,
        name: m.recipientName,
        leadId: m.leadId,
        messages: [],
      };
      cur.messages.push(m);
      map.set(key, cur);
    }
    const q = search.trim().toLowerCase();
    return Array.from(map.values()).filter(
      (t) => !q || t.email.includes(q) || t.name.toLowerCase().includes(q)
    );
  }, [messages, search]);

  const activeThread = threads.find((t) => t.email === activeEmail) || threads[0] || null;

  const handleLogNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !noteText.trim()) return;
    try {
      await logCrmMessage({
        leadId: activeThread.leadId,
        recipientEmail: activeThread.email,
        recipientName: activeThread.name,
        direction: 'inbound',
        channel: 'note',
        subject: 'Internal Call / Client Note',
        body: noteText.trim(),
        deliveryStatus: 'logged',
      });
      setNoteText('');
      setNoteOpen(false);
      setNotice({ type: 'success', message: 'Note logged to thread history.' });
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Unable to save note.' });
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Business & CRM"
        title="Client"
        accent="Conversations"
        subtitle="Persistent Gmail SMTP reply history and internal notes organized by client email thread."
        actions={
          leads.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (!activeThread && leads[0]) {
                  setActiveEmail(leads[0].email.toLowerCase());
                }
                setReplyOpen(true);
              }}
              className={BTN_PRIMARY}
            >
              <Mail className="w-4 h-4" />
              <span>Compose Gmail Reply</span>
            </button>
          )
        }
      />

      {notice && (
        <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
      )}

      {threads.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl">
          <EmptyState
            icon={<MessageSquare className="w-6 h-6" />}
            title="No conversation threads yet"
            description="Reply to any lead from Lead Inbox via Gmail SMTP and every sent email will appear here automatically."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Thread List */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-3 border-b border-slate-100">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search threads..."
                  className={`${INPUT_CLASS} pl-9 py-2`}
                />
              </div>
            </div>
            <div className="divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
              {threads.map((t) => {
                const isActive = activeThread?.email === t.email;
                const latest = t.messages[0];
                return (
                  <button
                    key={t.email}
                    type="button"
                    onClick={() => setActiveEmail(t.email)}
                    className={`w-full text-left px-4 py-3 cursor-pointer transition-colors ${
                      isActive ? 'bg-sky-50' : 'hover:bg-[#F4F9FD]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 truncate">{t.name}</span>
                      <span className="text-[11px] font-semibold text-slate-400 tabular-nums shrink-0">
                        {t.messages.length} msg
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">{t.email}</p>
                    {latest && (
                      <p className="text-xs text-slate-600 truncate mt-1">{latest.subject}</p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Thread */}
          {activeThread && (
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
              <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-[#F4F9FD]">
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-slate-900 truncate">{activeThread.name}</h2>
                  <p className="text-xs text-slate-600 truncate">{activeThread.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setNoteOpen(true)} className={BTN_OUTLINE}>
                    <StickyNote className="w-4 h-4 text-[#0284C7]" />
                    <span>Log Note</span>
                  </button>
                  <button type="button" onClick={() => setReplyOpen(true)} className={BTN_PRIMARY}>
                    <Mail className="w-4 h-4" />
                    <span>Send Reply</span>
                  </button>
                </div>
              </div>
              <div className="p-5 space-y-3 max-h-[560px] overflow-y-auto">
                {activeThread.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl border p-4 ${
                      m.channel === 'note'
                        ? 'bg-amber-50/50 border-amber-200'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <StatusTag label={m.deliveryStatus} />
                        <span className="text-xs font-bold text-slate-900">{m.subject}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {formatDateTime(m.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                      {m.body}
                    </p>
                    {m.errorText && (
                      <p className="text-[11px] text-red-700 mt-2 font-medium">{m.errorText}</p>
                    )}
                    <p className="text-[10px] text-slate-400 mt-2">
                      {m.channel === 'email' ? `Gmail SMTP · ${m.authorEmail}` : `Internal Note · ${m.authorEmail}`}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reply Modal */}
      {replyOpen && (activeThread || leads[0]) && (
        <CrmReplyModal
          open={replyOpen}
          onClose={() => setReplyOpen(false)}
          recipientEmail={activeThread?.email || leads[0].email}
          recipientName={activeThread?.name || leads[0].fullName}
          leadId={activeThread?.leadId || leads[0]?.id}
        />
      )}

      {/* Internal Note Modal */}
      <PortalModal open={noteOpen} onClose={() => setNoteOpen(false)} title="Log Internal Note">
        <form onSubmit={(e) => void handleLogNote(e)} className="space-y-4">
          <div>
            <label className={LABEL_CLASS}>Note / Call Summary</label>
            <textarea
              required
              rows={5}
              maxLength={6000}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className={INPUT_CLASS}
              placeholder="Client requested updated timeline and deposit invoice..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setNoteOpen(false)} className={BTN_OUTLINE}>Cancel</button>
            <button type="submit" className={BTN_PRIMARY}>
              <Plus className="w-4 h-4" />
              <span>Save Note</span>
            </button>
          </div>
        </form>
      </PortalModal>
    </div>
  );
}
