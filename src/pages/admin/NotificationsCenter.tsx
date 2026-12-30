import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { markNotificationRead, subscribeNotificationsForRecipient } from '@/lib/portalService';
import { subscribeCrmFollowUps, subscribeCrmLeads } from '@/lib/crmService';
import { subscribeAllAffiliateReferrals } from '@/lib/affiliateService';
import { formatDateTime } from '@/lib/portalFinance';
import type { PortalNotificationRecord } from '@/types/portal';
import type { CrmFollowUpRecord, CrmLeadRecord } from '@/types/crm';
import type { AffiliateReferralRecord } from '@/types/affiliate';
import { BTN_OUTLINE, EmptyState, PortalPageHeader, StatusTag } from '@/components/portal/PortalUi';

type ModFilter = 'all' | 'crm' | 'employee' | 'affiliate';

interface UnifiedAlert {
  id: string;
  module: Exclude<ModFilter, 'all'>;
  category: string;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  timestampLabel: string;
  canMarkRead: boolean;
}

export default function NotificationsCenter() {
  const [items, setItems] = useState<PortalNotificationRecord[]>([]);
  const [crmLeads, setCrmLeads] = useState<CrmLeadRecord[]>([]);
  const [crmFollowUps, setCrmFollowUps] = useState<CrmFollowUpRecord[]>([]);
  const [affReferrals, setAffReferrals] = useState<AffiliateReferralRecord[]>([]);
  const [filter, setFilter] = useState<ModFilter>('all');

  useEffect(() => {
    const u1 = subscribeNotificationsForRecipient('ADMIN', setItems);
    const u2 = subscribeCrmLeads(setCrmLeads);
    const u3 = subscribeCrmFollowUps(setCrmFollowUps);
    const u4 = subscribeAllAffiliateReferrals(setAffReferrals);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, []);

  const todayKey = new Date().toISOString().slice(0, 10);

  const unifiedAlerts = useMemo<UnifiedAlert[]>(() => {
    const out: UnifiedAlert[] = [];

    for (const l of crmLeads.filter((x) => x.stage === 'new').slice(0, 10)) {
      out.push({
        id: `crm-lead-${l.id}`,
        module: 'crm',
        category: 'New Lead',
        title: l.fullName,
        message: `${l.serviceCategory} inquiry (${l.email}) waiting in Lead Inbox.`,
        link: '/admin/crm/leads',
        isRead: false,
        timestampLabel: formatDateTime(l.createdAt),
        canMarkRead: false,
      });
    }

    for (const f of crmFollowUps.filter((x) => x.status === 'open' && x.dueDate < todayKey)) {
      out.push({
        id: `crm-fup-${f.id}`,
        module: 'crm',
        category: 'Overdue',
        title: f.title,
        message: `Follow-up was due ${f.dueDate}${f.linkedName ? ` · ${f.linkedName}` : ''}.`,
        link: '/admin/crm/followups',
        isRead: false,
        timestampLabel: f.dueDate,
        canMarkRead: false,
      });
    }

    for (const r of affReferrals.filter((x) => x.status === 'Pending Review')) {
      out.push({
        id: `aff-ref-${r.id}`,
        module: 'affiliate',
        category: 'Pending Review',
        title: `Referral: ${r.clientName}`,
        message: `Submitted by affiliate ${r.affiliateName}.`,
        link: '/admin/affiliates/referrals',
        isRead: false,
        timestampLabel: formatDateTime(r.createdAt),
        canMarkRead: false,
      });
    }

    for (const n of items) {
      out.push({
        id: n.id,
        module: 'employee',
        category: n.category,
        title: n.title,
        message: n.message,
        link: n.link || '/admin/operations',
        isRead: n.isRead,
        timestampLabel: formatDateTime(n.createdAt),
        canMarkRead: true,
      });
    }

    return out;
  }, [items, crmLeads, crmFollowUps, affReferrals, todayKey]);

  const visible = unifiedAlerts.filter((a) => filter === 'all' || a.module === filter);
  const unreadPortal = items.filter((i) => !i.isRead);

  const handleMarkAllRead = async () => {
    await Promise.all(unreadPortal.map((i) => markNotificationRead(i.id)));
  };

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Global Administration"
        title="Notifications"
        accent="Center"
        subtitle="Unified cross-module alert feed routing directly to Business & CRM, Employee Management, and Affiliate Management records."
        actions={
          unreadPortal.length > 0 && (
            <button type="button" onClick={() => void handleMarkAllRead()} className={BTN_OUTLINE}>
              <CheckCheck className="w-4 h-4 text-[#0284C7]" />
              <span>Mark Portal Alerts Read ({unreadPortal.length})</span>
            </button>
          )
        }
      />

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', `All (${unifiedAlerts.length})`],
            ['crm', `Business & CRM (${unifiedAlerts.filter((a) => a.module === 'crm').length})`],
            ['employee', `Employee Mgmt (${unifiedAlerts.filter((a) => a.module === 'employee').length})`],
            ['affiliate', `Affiliates (${unifiedAlerts.filter((a) => a.module === 'affiliate').length})`],
          ] as Array<[ModFilter, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
              filter === key
                ? 'bg-[#0284C7] text-white border-[#0284C7]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#0284C7]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
        {visible.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-6 h-6" />}
            title="You are all caught up"
            description="Alerts across CRM leads, overdue follow-ups, employee workflows, and affiliate referral requests appear here."
          />
        ) : (
          visible.map((n) => (
            <div
              key={n.id}
              className={`p-4 sm:p-5 flex flex-wrap items-start justify-between gap-3 ${
                !n.isRead ? 'bg-[#F4F9FD]/70' : 'bg-white'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {n.module === 'crm' ? 'CRM' : n.module === 'affiliate' ? 'Affiliate' : 'Employee'}
                  </span>
                  <StatusTag label={n.category} />
                  {!n.isRead && <span className="text-[11px] font-bold text-[#0284C7]">Action Needed</span>}
                  <span className="text-[11px] tabular-nums text-slate-400">{n.timestampLabel}</span>
                </div>
                <p className="text-sm font-bold text-slate-900">{n.title}</p>
                <p className="text-xs sm:text-sm text-slate-600">{n.message}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Link
                  to={n.link}
                  onClick={() => {
                    if (n.canMarkRead && !n.isRead) void markNotificationRead(n.id);
                  }}
                  className="text-xs font-bold text-[#0284C7] hover:underline"
                >
                  Open Record →
                </Link>
                {n.canMarkRead && !n.isRead && (
                  <button
                    type="button"
                    onClick={() => void markNotificationRead(n.id)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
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
