import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  Plus,
  Wallet,
  XCircle,
} from 'lucide-react';
import { AFFILIATE_CURRENCIES } from '@/types/affiliate';
import { formatAffiliateMoney, sumEarningsInCurrency } from '@/lib/affiliateFinance';
import { formatShortDate } from '@/lib/portalFinance';
import {
  BTN_ACCENT,
  BTN_OUTLINE,
  EmptyState,
  KpiMetricTile,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';
import { useAffiliatePortal } from './AffiliateLayout';

export default function AffiliateOverview() {
  const {
    affiliate,
    settings,
    referrals,
    commissions,
    notifications,
    displayCurrency,
    setDisplayCurrency,
  } = useAffiliatePortal();

  const totalReferrals = referrals.length;
  const pendingReview = referrals.filter((r) => r.status === 'Pending Review').length;
  const approvedCount = referrals.filter((r) => r.status === 'Approved').length;
  const rejectedCount = referrals.filter((r) => r.status === 'Rejected').length;
  const inProgressCount = referrals.filter(
    (r) => r.status === 'Approved' && r.projectStage !== 'Work Completed'
  ).length;
  const completedCount = referrals.filter((r) => r.projectStage === 'Work Completed').length;

  const totalEarned = sumEarningsInCurrency(commissions, displayCurrency, settings.exchangeRates);
  const totalPaid = sumEarningsInCurrency(
    commissions.filter((c) => c.paymentStatus === 'Paid'),
    displayCurrency,
    settings.exchangeRates
  );
  const totalUnpaid = sumEarningsInCurrency(
    commissions.filter((c) => c.paymentStatus === 'Unpaid'),
    displayCurrency,
    settings.exchangeRates
  );
  const totalProcessing = sumEarningsInCurrency(
    commissions.filter((c) => c.paymentStatus === 'Processing'),
    displayCurrency,
    settings.exchangeRates
  );

  const recentReferrals = referrals.slice(0, 5);
  const recentNotifications = notifications.slice(0, 4);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow={`Affiliate ID: ${affiliate.affiliateCode}`}
        title="Partner"
        accent="overview"
        subtitle={`Welcome back, ${affiliate.fullName}. Track your submitted client leads, completed projects, and monthly commission payouts.`}
        actions={
          <>
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200">
              {AFFILIATE_CURRENCIES.map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setDisplayCurrency(cur)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors ${
                    displayCurrency === cur
                      ? 'bg-[#075985] text-[#CEFB3D]'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
            <Link to="/affiliate/dashboard/referrals?new=1" className={BTN_ACCENT}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Bring a New Client</span>
            </Link>
          </>
        }
      />

      {/* 4 Separated Earnings Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiMetricTile
          label="Total Earned (All Time)"
          value={formatAffiliateMoney(totalEarned, displayCurrency, { compact: true })}
          sublabel={`${commissions.length} credited project(s)`}
          icon={<DollarSign className="w-4 h-4" />}
          tone="blue"
        />
        <KpiMetricTile
          label="Paid Commissions"
          value={formatAffiliateMoney(totalPaid, displayCurrency, { compact: true })}
          sublabel="Sent to your payout account"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          tone="white"
        />
        <KpiMetricTile
          label="Unpaid / Due Balance"
          value={formatAffiliateMoney(totalUnpaid, displayCurrency, { compact: true })}
          sublabel="Scheduled for month-end payout"
          icon={<Wallet className="w-4 h-4" />}
          tone="lime"
        />
        <KpiMetricTile
          label="Processing Payouts"
          value={formatAffiliateMoney(totalProcessing, displayCurrency, { compact: true })}
          sublabel="Currently being transferred"
          icon={<Clock className="w-4 h-4" />}
          tone="navy"
        />
      </div>

      {/* 6 Referral KPIs (10 total KPIs combined with 4 earnings tiles!) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Referrals', value: totalReferrals, icon: Briefcase, color: 'text-[#0284C7]' },
          { label: 'Pending Review', value: pendingReview, icon: Clock, color: 'text-amber-600' },
          { label: 'Approved', value: approvedCount, icon: CheckCircle2, color: 'text-emerald-600' },
          { label: 'In Progress', value: inProgressCount, icon: Briefcase, color: 'text-sky-600' },
          { label: 'Completed', value: completedCount, icon: CheckCircle2, color: 'text-emerald-700' },
          { label: 'Rejected', value: rejectedCount, icon: XCircle, color: 'text-rose-600' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-500">
                <span className="truncate">{kpi.label}</span>
                <Icon className={`w-3.5 h-3.5 shrink-0 ${kpi.color}`} aria-hidden="true" />
              </div>
              <p className="font-sugo tabular-nums text-3xl font-black text-heading leading-none mt-2">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <h2 className="font-krisha text-xl text-heading">Recent Client Referrals</h2>
            <Link
              to="/affiliate/dashboard/referrals"
              className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentReferrals.length === 0 ? (
            <EmptyState
              icon={<Briefcase className="w-5 h-5" />}
              title="No referrals yet"
              description="Submit your first genuine business lead and track every stage right here."
              action={
                <Link to="/affiliate/dashboard/referrals?new=1" className={BTN_ACCENT}>
                  <Plus className="w-4 h-4" />
                  <span>Bring a New Client</span>
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentReferrals.map((ref) => (
                <div key={ref.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-heading truncate">{ref.clientName}</span>
                      <span className="text-[11px] font-mono text-slate-500">{ref.referralCode}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {ref.requiredService || 'Digital Solution'} · Submitted {formatShortDate(ref.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusTag label={ref.projectStage} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <h2 className="font-krisha text-xl text-heading">Recent Updates</h2>
            <Link
              to="/affiliate/dashboard/notifications"
              className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1"
            >
              <span>Inbox</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentNotifications.length === 0 ? (
            <EmptyState
              icon={<Bell className="w-5 h-5" />}
              title="All caught up"
              description="Approval notices, stage updates, and payout alerts appear here."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {recentNotifications.map((ntf) => (
                <div key={ntf.id} className={`px-5 py-3.5 ${!ntf.isRead ? 'bg-sky-50/60' : ''}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-heading">{ntf.title}</p>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {formatShortDate(ntf.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-body mt-1 leading-relaxed">{ntf.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-600">
          Primary payout method: <strong className="text-heading">bKash ({affiliate.bkashNumber})</strong>
          {affiliate.altPaymentMethod && affiliate.altPaymentAccount
            ? ` · Alt: ${affiliate.altPaymentMethod} (${affiliate.altPaymentAccount})`
            : ''}
        </p>
        <Link to="/affiliate/dashboard/account" className={BTN_OUTLINE}>
          <span>View Account Details</span>
        </Link>
      </div>
    </div>
  );
}
