import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Bell, CheckCheck, Mail, Megaphone, Send } from 'lucide-react';
import type { EmployeeOutletContext } from './EmployeeLayout';
import {
  createPortalNotification,
  markNotificationRead,
  markPortalMessageRead,
  sendPortalMessage,
  subscribeEmployeeMessages,
  subscribeNotificationsForRecipient,
  subscribePublishedAnnouncements,
} from '@/lib/portalService';
import { formatDateTime } from '@/lib/portalFinance';
import type { AnnouncementRecord, PortalMessageRecord, PortalNotificationRecord } from '@/types/portal';
import { BTN_OUTLINE, BTN_PRIMARY, EmptyState, INPUT_CLASS, PortalPageHeader, StatusTag } from '@/components/portal/PortalUi';

export function EmployeeAnnouncements() {
  const { employee } = useOutletContext<EmployeeOutletContext>();
  const [items, setItems] = useState<AnnouncementRecord[]>([]);

  useEffect(() => {
    return subscribePublishedAnnouncements(setItems);
  }, []);

  const visible = items.filter((a) => a.targetAudience === 'all' || a.targetDepartment === employee.department);

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Company Updates"
        title="Team"
        accent="announcements"
        subtitle="Official updates, notices, and operational broadcasts relevant to your department."
      />
      <div className="space-y-3">
        {visible.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/90">
            <EmptyState icon={<Megaphone className="w-6 h-6" />} title="No announcements right now" description="Company-wide and department updates appear here." />
          </div>
        ) : (
          visible.map((a) => (
            <article key={a.id} className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusTag label={a.priority} />
                <span className="text-xs font-mono text-slate-500">{formatDateTime(a.createdAt)}</span>
              </div>
              <h2 className="font-krisha text-2xl text-heading">{a.title}</h2>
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
    </div>
  );
}

export function EmployeeMessages() {
  const { user, employee } = useOutletContext<EmployeeOutletContext>();
  const [messages, setMessages] = useState<PortalMessageRecord[]>([]);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    return subscribeEmployeeMessages(employee.id, (list) => {
      setMessages(list);
      list.filter((m) => !m.isReadByEmployee).forEach((m) => void markPortalMessageRead(m.id, 'employee'));
    });
  }, [employee.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      await sendPortalMessage({
        employeeId: employee.id,
        employeeName: employee.fullName,
        senderRole: 'employee',
        senderId: user.uid,
        senderName: employee.fullName,
        body: body.trim(),
        isReadByAdmin: false,
        isReadByEmployee: true,
      });
      await createPortalNotification({
        recipientId: 'ADMIN',
        recipientRole: 'admin',
        title: `Message from ${employee.fullName}`,
        message: body.trim().slice(0, 120),
        category: 'message',
        link: '/admin/team-messages',
        createdBy: user.uid,
      });
      setBody('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Direct Support"
        title="Private"
        accent="messages"
        subtitle="Confidential direct channel with Floraxen Labs management. Other employees cannot view these messages."
      />
      <div className="bg-white rounded-2xl border border-slate-200/90 flex flex-col min-h-[460px] overflow-hidden">
        <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[420px]">
          {messages.length === 0 ? (
            <EmptyState icon={<Mail className="w-6 h-6" />} title="No messages yet" description="Send a private question or support request to management below." />
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[82%] p-3.5 rounded-2xl text-sm ${
                  m.senderRole === 'employee'
                    ? 'ml-auto bg-[#0284C7] text-white'
                    : 'bg-[#F4F9FD] border border-slate-200 text-heading'
                }`}
              >
                <p className="whitespace-pre-wrap">{m.body}</p>
                <p className={`text-[10px] mt-1 font-mono ${m.senderRole === 'employee' ? 'text-sky-100' : 'text-slate-400'}`}>
                  {m.senderName} · {formatDateTime(m.createdAt)}
                </p>
              </div>
            ))
          )}
        </div>
        <form onSubmit={handleSend} className="p-3.5 border-t border-slate-200 flex gap-2">
          <input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message to management..." className={INPUT_CLASS} />
          <button type="submit" disabled={sending || !body.trim()} className={BTN_PRIMARY}>
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function EmployeeNotifications() {
  const { employee } = useOutletContext<EmployeeOutletContext>();
  const [items, setItems] = useState<PortalNotificationRecord[]>([]);

  useEffect(() => {
    return subscribeNotificationsForRecipient(employee.id, setItems);
  }, [employee.id]);

  const unread = items.filter((i) => !i.isRead);

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Live Updates"
        title="My"
        accent="notifications"
        subtitle="Alerts for task assignments, project approvals, revisions, payments, and messages."
        actions={
          unread.length > 0 && (
            <button
              type="button"
              onClick={() => void Promise.all(unread.map((i) => markNotificationRead(i.id)))}
              className={BTN_OUTLINE}
            >
              <CheckCheck className="w-4 h-4 text-[#0284C7]" />
              <span>Mark All Read ({unread.length})</span>
            </button>
          )
        }
      />
      <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 overflow-hidden">
        {items.length === 0 ? (
          <EmptyState icon={<Bell className="w-6 h-6" />} title="All caught up" description="No notifications at the moment." />
        ) : (
          items.map((n) => (
            <div key={n.id} className={`p-5 flex flex-wrap items-start justify-between gap-3 ${!n.isRead ? 'bg-[#F4F9FD]' : ''}`}>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <StatusTag label={n.category} />
                  {!n.isRead && <span className="text-[11px] font-extrabold text-[#0284C7]">Unread</span>}
                  <span className="text-[11px] font-mono text-slate-400">{formatDateTime(n.createdAt)}</span>
                </div>
                <p className="font-bold text-heading">{n.title}</p>
                <p className="text-sm text-body">{n.message}</p>
              </div>
              {n.link && (
                <Link to={n.link} onClick={() => void markNotificationRead(n.id)} className="text-xs font-bold text-[#0284C7] hover:underline">
                  Open
                </Link>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
