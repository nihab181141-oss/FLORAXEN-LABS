import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { markNotificationRead, subscribeNotificationsForRecipient } from '@/lib/portalService';
import { formatDateTime } from '@/lib/portalFinance';
import type { PortalNotificationRecord } from '@/types/portal';
import { BTN_OUTLINE, EmptyState, PortalPageHeader, StatusTag } from '@/components/portal/PortalUi';

export default function NotificationsCenter() {
  const [items, setItems] = useState<PortalNotificationRecord[]>([]);

  useEffect(() => {
    return subscribeNotificationsForRecipient('ADMIN', setItems);
  }, []);

  const unread = items.filter((i) => !i.isRead);

  const handleMarkAllRead = async () => {
    await Promise.all(unread.map((i) => markNotificationRead(i.id)));
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Real-Time Alerts"
        title="Admin"
        accent="notifications"
        subtitle="Instant alerts for project submissions, leave applications, task updates, and private messages."
        actions={
          unread.length > 0 && (
            <button type="button" onClick={() => void handleMarkAllRead()} className={BTN_OUTLINE}>
              <CheckCheck className="w-4 h-4 text-[#0284C7]" />
              <span>Mark All Read ({unread.length})</span>
            </button>
          )
        }
      />

      <div className="bg-white rounded-2xl border border-slate-200/90 divide-y divide-slate-100 overflow-hidden">
        {items.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-6 h-6" />}
            title="You are all caught up"
            description="Notifications appear here automatically when employees submit projects, request leave, or send messages."
          />
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-wrap items-start justify-between gap-3 ${
                !n.isRead ? 'bg-[#F4F9FD]' : 'bg-white'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusTag label={n.category} />
                  {!n.isRead && <span className="text-[11px] font-extrabold text-[#0284C7]">Unread</span>}
                  <span className="text-[11px] font-mono text-slate-400">{formatDateTime(n.createdAt)}</span>
                </div>
                <p className="font-bold text-heading">{n.title}</p>
                <p className="text-sm text-body">{n.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {n.link && (
                  <Link
                    to={n.link}
                    onClick={() => void markNotificationRead(n.id)}
                    className="text-xs font-bold text-[#0284C7] hover:underline"
                  >
                    Open
                  </Link>
                )}
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => void markNotificationRead(n.id)}
                    className="text-xs font-bold text-slate-500 hover:text-heading cursor-pointer"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
