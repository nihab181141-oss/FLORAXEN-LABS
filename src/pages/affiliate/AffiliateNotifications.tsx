import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import {
  markAffiliateNotificationRead,
  markAllAffiliateNotificationsRead,
} from '@/lib/affiliateService';
import { formatDateTime } from '@/lib/portalFinance';
import { BTN_OUTLINE, EmptyState, PortalPageHeader } from '@/components/portal/PortalUi';
import { useAffiliatePortal } from './AffiliateLayout';

export default function AffiliateNotifications() {
  const { notifications } = useAffiliatePortal();
  const [busy, setBusy] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAll = async () => {
    setBusy(true);
    try {
      await markAllAffiliateNotificationsRead(notifications);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow="Updates"
        title="Partner"
        accent="notifications"
        subtitle="Real-time alerts for referral approvals, project stages, credited commissions, and monthly payouts."
        actions={
          unreadCount > 0 ? (
            <button type="button" disabled={busy} onClick={handleMarkAll} className={BTN_OUTLINE}>
              <CheckCheck className="w-4 h-4" aria-hidden="true" />
              <span>Mark All Read ({unreadCount})</span>
            </button>
          ) : undefined
        }
      />

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        {notifications.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-5 h-5" />}
            title="No notifications yet"
            description="When your referrals move forward or commissions are credited, you'll be notified right here."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                  !n.isRead ? 'bg-sky-50/70' : 'bg-white'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#0284C7] shrink-0" aria-label="Unread" />
                    )}
                    <h2 className="font-bold text-sm text-heading">{n.title}</h2>
                  </div>
                  <p className="text-xs sm:text-sm text-body leading-relaxed">{n.message}</p>
                  <p className="text-[11px] text-slate-400">{formatDateTime(n.createdAt)}</p>
                </div>
                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markAffiliateNotificationRead(n.id)}
                    className="text-xs font-bold text-[#0284C7] hover:underline shrink-0 self-start cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
