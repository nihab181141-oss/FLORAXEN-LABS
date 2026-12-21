import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  AFFILIATE_CURRENCIES,
  DEFAULT_AFFILIATE_SETTINGS,
  type AffiliateCommissionRecord,
  type AffiliateCurrency,
  type AffiliateRecord,
  type AffiliateReferralRecord,
  type AffiliateSettingsRecord,
} from '@/types/affiliate';
import { formatAffiliateMoney, sumEarningsInCurrency } from '@/lib/affiliateFinance';
import {
  subscribeAffiliateSettings,
  subscribeAllAffiliateCommissions,
  subscribeAllAffiliateReferrals,
  subscribeAllAffiliates,
} from '@/lib/affiliateService';
import { formatShortDate } from '@/lib/portalFinance';
import {
  BTN_ACCENT,
  BTN_OUTLINE,
  EmptyState,
  KpiMetricTile,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';

export default function AffiliateOverviewAdmin() {
  const [affiliates, setAffiliates] = useState<AffiliateRecord[]>([]);
  const [referrals, setReferrals] = useState<AffiliateReferralRecord[]>([]);
  const [commissions, setCommissions] = useState<AffiliateCommissionRecord[]>([]);
  const [settings, setSettings] = useState<AffiliateSettingsRecord>({
    ...DEFAULT_AFFILIATE_SETTINGS,
    updatedAt: null,
  });
  const [displayCurrency, setDisplayCurrency] = useState<AffiliateCurrency>('BDT');

  useEffect(() => {
    const u1 = subscribeAllAffiliates(setAffiliates);
    const u2 = subscribeAllAffiliateReferrals(setReferrals);
    const u3 = subscribeAllAffiliateCommissions(setCommissions);
    const u4 = subscribeAffiliateSettings(setSettings);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, []);

  const totalAffiliates = affiliates.length;
  const activeAffiliates = affiliates.filter((a) => a.status === 'active').length;
  const totalReferrals = referrals.length;
  const pendingReferrals = referrals.filter((r) => r.status === 'Pending Review');
  const approvedReferrals = referrals.filter((r) => r.status === 'Approved').length;
  const rejectedReferrals = referrals.filter((r) => r.status === 'Rejected').length;
  const completedProjects = referrals.filter((r) => r.projectStage === 'Work Completed').length;

  const totalCredited = sumEarningsInCurrency(commissions, displayCurrency, settings.exchangeRates);
  const totalUnpaid = sumEarningsInCurrency(
    commissions.filter((c) => c.paymentStatus === 'Unpaid'),
    displayCurrency,
    settings.exchangeRates
  );
  const totalPaid = sumEarningsInCurrency(
    commissions.filter((c) => c.paymentStatus === 'Paid'),
    displayCurrency,
    settings.exchangeRates
  );

  const stageChartData = useMemo(() => {
    const counts: Record<string, number> = {
      Pending: 0,
      Approved: 0,
      Contacted: 0,
      Quotation: 0,
      Confirmed: 0,
      Completed: 0,
      Rejected: 0,
    };
    for (const r of referrals) {
      if (r.projectStage === 'Pending Review') counts.Pending += 1;
      else if (r.projectStage === 'Referral Approved') counts.Approved += 1;
      else if (r.projectStage === 'Client Contacted' || r.projectStage === 'Discussion in Progress')
        counts.Contacted += 1;
      else if (r.projectStage === 'Quotation Sent' || r.projectStage === 'Negotiation')
        counts.Quotation += 1;
      else if (r.projectStage === 'Project Confirmed' || r.projectStage === 'Development in Progress')
        counts.Confirmed += 1;
      else if (r.projectStage === 'Work Completed') counts.Completed += 1;
      else if (r.projectStage === 'Rejected') counts.Rejected += 1;
    }
    return Object.entries(counts).map(([stage, count]) => ({ stage, count }));
  }, [referrals]);

  const unpaidByCurrency = useMemo(() => {
    const map: Record<AffiliateCurrency, number> = { USD: 0, BDT: 0, EUR: 0, GBP: 0 };
    for (const c of commissions) {
      if (c.paymentStatus === 'Unpaid' || c.paymentStatus === 'Processing') {
        map[c.currency] = (map[c.currency] || 0) + c.amount;
      }
    }
    return map;
  }, [commissions]);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow="Global Affiliate Management"
        title="Affiliate"
        accent="overview"
        subtitle="Monitor global partners, pending referral verifications, project completions, and monthly payout liabilities."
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
            <Link to="/admin/affiliates/referrals" className={BTN_ACCENT}>
              <span>Review Queue ({pendingReferrals.length})</span>
            </Link>
          </>
        }
      />

      {/* Primary Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiMetricTile
          label="Total Commissions"
          value={formatAffiliateMoney(totalCredited, displayCurrency, { compact: true })}
          sublabel={`${commissions.length} ledger entries`}
          icon={<DollarSign className="w-4 h-4" />}
          tone="blue"
        />
        <KpiMetricTile
          label="Unpaid Liabilities"
          value={formatAffiliateMoney(totalUnpaid, displayCurrency, { compact: true })}
          sublabel="Due at month end"
          icon={<Wallet className="w-4 h-4" />}
          tone="lime"
        />
        <KpiMetricTile
          label="Total Paid Out"
          value={formatAffiliateMoney(totalPaid, displayCurrency, { compact: true })}
          sublabel="Verified completed payouts"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        />
        <KpiMetricTile
          label="Active Affiliates"
          value={activeAffiliates}
          sublabel={`${totalAffiliates} total registered`}
          icon={<Users className="w-4 h-4" />}
          tone="navy"
        />
      </div>

      {/* Secondary 6 KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Affiliates', value: totalAffiliates, icon: Users, color: 'text-[#0284C7]' },
          { label: 'Total Referrals', value: totalReferrals, icon: Briefcase, color: 'text-[#075985]' },
          { label: 'Pending Review', value: pendingReferrals.length, icon: Clock, color: 'text-amber-600' },
          { label: 'Approved', value: approvedReferrals, icon: CheckCircle2, color: 'text-sky-600' },
          { label: 'Completed', value: completedProjects, icon: CheckCircle2, color: 'text-emerald-600' },
          { label: 'Rejected', value: rejectedReferrals, icon: XCircle, color: 'text-rose-600' },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                <span className="truncate">{k.label}</span>
                <Icon className={`w-3.5 h-3.5 shrink-0 ${k.color}`} />
              </div>
              <p className="font-sugo tabular-nums text-3xl font-black text-heading leading-none mt-2">
                {k.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Chart & Liabilities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="font-krisha text-2xl text-heading">Referral Pipeline Distribution</h2>
            <p className="text-xs text-slate-500">Live count of client referrals across workflow phases.</p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0284C7" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-krisha text-2xl text-heading">Unpaid Balance by Currency</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Exact native-currency liability waiting for payout.
            </p>
            <div className="mt-4 space-y-2.5">
              {AFFILIATE_CURRENCIES.map((cur) => (
                <div
                  key={cur}
                  className="rounded-2xl bg-[#F4F9FD] border border-slate-200/80 px-4 py-3 flex items-center justify-between"
                >
                  <span className="text-xs font-extrabold text-slate-600">{cur}</span>
                  <span className="font-sugo tabular-nums text-2xl font-black text-heading leading-none">
                    {formatAffiliateMoney(unpaidByCurrency[cur], cur)}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <Link to="/admin/affiliates/payouts" className={`${BTN_OUTLINE} mt-4 w-full`}>
            <span>Manage Monthly Payouts</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </div>

      {/* Pending Queue */}
      <section className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <h2 className="font-krisha text-2xl text-heading">Pending Referral Queue</h2>
          <Link
            to="/admin/affiliates/referrals"
            className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1"
          >
            <span>Open full queue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {pendingReferrals.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="w-5 h-5" />}
            title="Queue is clear"
            description="No affiliate client referrals are waiting for review right now."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingReferrals.slice(0, 6).map((ref) => (
              <div key={ref.id} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-heading">{ref.clientName}</span>
                    <span className="font-mono text-[11px] text-[#0284C7]">{ref.referralCode}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    By {ref.affiliateName} ({ref.affiliateCode}) · {formatShortDate(ref.createdAt)}
                  </p>
                </div>
                <StatusTag label={ref.status} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
