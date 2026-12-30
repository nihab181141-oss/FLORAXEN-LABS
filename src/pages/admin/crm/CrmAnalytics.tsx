import { useEffect, useMemo, useState } from 'react';
import {
  Users,
  CheckCircle2,
  Percent,
  Briefcase,
  TrendingUp,
  FileCheck2,
  Wallet,
  AlertCircle,
  Receipt,
  PiggyBank,
  FolderKanban,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  subscribeCrmClients,
  subscribeCrmFollowUps,
  subscribeCrmLeads,
  subscribeCrmProjects,
  subscribeCrmQuotations,
  subscribeCrmTransactions,
} from '@/lib/crmService';
import { computeCrmAnalytics } from '@/lib/crmAnalytics';
import { formatMoney } from '@/lib/portalFinance';
import type {
  CrmClientRecord,
  CrmDateRange,
  CrmFollowUpRecord,
  CrmLeadRecord,
  CrmProjectRecord,
  CrmQuotationRecord,
  CrmTransactionRecord,
} from '@/types/crm';
import type { PortalCurrency } from '@/types/portal';
import { KpiMetricTile, PortalPageHeader } from '@/components/portal/PortalUi';
import { CrmChartCard, CrmDateRangeBar } from '@/components/crm/CrmShared';

const SOURCE_COLORS = ['#0284C7', '#059669', '#D97706', '#6366F1', '#0EA5E9', '#64748B'];

export default function CrmAnalytics() {
  const [leads, setLeads] = useState<CrmLeadRecord[]>([]);
  const [clients, setClients] = useState<CrmClientRecord[]>([]);
  const [projects, setProjects] = useState<CrmProjectRecord[]>([]);
  const [quotations, setQuotations] = useState<CrmQuotationRecord[]>([]);
  const [transactions, setTransactions] = useState<CrmTransactionRecord[]>([]);
  const [followUps, setFollowUps] = useState<CrmFollowUpRecord[]>([]);
  const [currency, setCurrency] = useState<PortalCurrency>('USD');
  const [dateRange, setDateRange] = useState<CrmDateRange>({ preset: 'this_year' });

  useEffect(() => {
    const u1 = subscribeCrmLeads(setLeads);
    const u2 = subscribeCrmClients(setClients);
    const u3 = subscribeCrmProjects(setProjects);
    const u4 = subscribeCrmQuotations(setQuotations);
    const u5 = subscribeCrmTransactions(setTransactions);
    const u6 = subscribeCrmFollowUps(setFollowUps);
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
      u6();
    };
  }, []);

  const analytics = useMemo(
    () =>
      computeCrmAnalytics({
        leads,
        clients,
        projects,
        quotations,
        transactions,
        followUps,
        dateRange,
        targetCurrency: currency,
      }),
    [leads, clients, projects, quotations, transactions, followUps, dateRange, currency]
  );

  const sourceKeys = useMemo(() => {
    const set = new Set<string>();
    for (const row of analytics.charts.leadsBySourceTrend) {
      for (const k of Object.keys(row)) {
        if (k !== 'period') set.add(k);
      }
    }
    return Array.from(set);
  }, [analytics.charts.leadsBySourceTrend]);

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Business & CRM · Business Intelligence"
        title="Business"
        accent="Analytics"
        subtitle="12 executive KPIs and 10 live charts connected strictly to real Firestore data with honest zero-data empty states."
        actions={
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value as PortalCurrency)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-900 min-h-[40px]"
          >
            <option value="USD">USD ($)</option>
            <option value="BDT">BDT (৳)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        }
      />

      <CrmDateRangeBar value={dateRange} onChange={setDateRange} />

      {/* 12 Strictly Separated KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        <KpiMetricTile label="New Leads" value={analytics.kpis.newLeads} icon={<Users className="w-4 h-4 text-[#0284C7]" />} />
        <KpiMetricTile label="Qualified Leads" value={analytics.kpis.qualifiedLeads} icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />} />
        <KpiMetricTile label="Proposal Conversion" value={`${analytics.kpis.proposalConversionRate}%`} icon={<Percent className="w-4 h-4 text-indigo-600" />} />
        <KpiMetricTile label="Active Deals" value={analytics.kpis.activeDeals} icon={<Briefcase className="w-4 h-4 text-[#0284C7]" />} />
        <KpiMetricTile label="Potential Pipeline Value" value={formatMoney(analytics.kpis.potentialPipelineValue, currency)} icon={<TrendingUp className="w-4 h-4 text-sky-200" />} tone="blue" />
        <KpiMetricTile label="Confirmed Contract Value" value={formatMoney(analytics.kpis.confirmedContractValue, currency)} icon={<FileCheck2 className="w-4 h-4 text-sky-200" />} tone="navy" />
        <KpiMetricTile label="Collected Revenue" value={formatMoney(analytics.kpis.collectedRevenue, currency)} icon={<Wallet className="w-4 h-4 text-emerald-700" />} tone="lime" />
        <KpiMetricTile label="Outstanding Receivables" value={formatMoney(analytics.kpis.outstandingReceivables, currency)} icon={<AlertCircle className="w-4 h-4 text-amber-600" />} />
        <KpiMetricTile label="Operating Expenses" value={formatMoney(analytics.kpis.operatingExpenses, currency)} icon={<Receipt className="w-4 h-4 text-rose-600" />} />
        <KpiMetricTile label="Net Profit" value={formatMoney(analytics.kpis.netProfit, currency)} icon={<PiggyBank className="w-4 h-4 text-emerald-600" />} />
        <KpiMetricTile label="Active Client Projects" value={analytics.kpis.activeProjects} icon={<FolderKanban className="w-4 h-4 text-[#0284C7]" />} />
        <KpiMetricTile label="Overdue Follow-ups" value={analytics.kpis.overdueFollowUps} icon={<Clock className="w-4 h-4 text-red-600" />} />
      </div>

      {/* 10 Real-Data Interactive Recharts Visualizations */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* 1. Revenue vs Expenses vs Profit */}
        <CrmChartCard
          title="1. Revenue vs. Expenses vs. Net Profit"
          subtitle="Cleared ledger inflows minus cleared outflows."
          empty={analytics.charts.revenueVsExpenses.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.charts.revenueVsExpenses}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="revenue" name="Collected Revenue" fill="#0284C7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#DC2626" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" name="Net Profit" fill="#16A34A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CrmChartCard>

        {/* 2. Lead Volume by Source */}
        <CrmChartCard
          title="2. Lead Volume Over Time by Source"
          subtitle="Stacked inbound inquiries across website and manual channels."
          empty={analytics.charts.leadsBySourceTrend.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.charts.leadsBySourceTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {sourceKeys.map((key, idx) => (
                <Area
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stackId="1"
                  stroke={SOURCE_COLORS[idx % SOURCE_COLORS.length]}
                  fill={SOURCE_COLORS[idx % SOURCE_COLORS.length]}
                  fillOpacity={0.25}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </CrmChartCard>

        {/* 3. Deal Pipeline Funnel */}
        <CrmChartCard
          title="3. Deal Pipeline Funnel"
          subtitle="Deal count across active pipeline stages."
          empty={analytics.charts.pipelineFunnel.every((d) => d.count === 0)}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.charts.pipelineFunnel} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis type="category" dataKey="stage" width={96} tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="count" name="Deals" radius={[0, 4, 4, 0]}>
                {analytics.charts.pipelineFunnel.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CrmChartCard>

        {/* 4. Lead-to-Client Conversion Rate */}
        <CrmChartCard
          title="4. Lead-to-Client Conversion Rate (%)"
          subtitle="Percentage of leads progressing to Confirmed / Active / Completed."
          empty={analytics.charts.conversionTrend.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={analytics.charts.conversionTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis unit="%" tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Line type="monotone" dataKey="rate" name="Conversion %" stroke="#075985" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </CrmChartCard>

        {/* 5. Collected Revenue by Service Line */}
        <CrmChartCard
          title="5. Collected Revenue by Service Line"
          subtitle="Cleared client payments grouped by service category."
          empty={analytics.charts.revenueByService.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.charts.revenueByService}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="service" tick={{ fontSize: 10, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="amount" name="Collected" fill="#0284C7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CrmChartCard>

        {/* 6. Cashflow & Receivables Trajectory */}
        <CrmChartCard
          title="6. Monthly Cashflow & Receivables Trajectory"
          subtitle="Monthly cleared collections vs. remaining confirmed balances."
          empty={analytics.charts.cashflowReceivables.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.charts.cashflowReceivables}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="collected" name="Collected" stroke="#16A34A" fill="#16A34A" fillOpacity={0.2} />
              <Area type="monotone" dataKey="receivables" name="Receivables" stroke="#D97706" fill="#D97706" fillOpacity={0.18} />
            </AreaChart>
          </ResponsiveContainer>
        </CrmChartCard>

        {/* 7. Expense Breakdown */}
        <CrmChartCard
          title="7. Expense Breakdown by Category"
          subtitle="Operating, payroll, and affiliate payout expenses clearly tagged."
          empty={analytics.charts.expenseBreakdown.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.charts.expenseBreakdown} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis type="category" dataKey="category" width={120} tick={{ fontSize: 10, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="amount" name="Expense" fill="#DC2626" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CrmChartCard>

        {/* 8. Project Ownership Distribution */}
        <CrmChartCard
          title="8. Project Ownership Distribution"
          subtitle="Owner Managed projects vs. projects with delegated employee tasks."
          empty={analytics.charts.ownershipDistribution.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={analytics.charts.ownershipDistribution} dataKey="count" nameKey="name" innerRadius={55} outerRadius={86} paddingAngle={3}>
                {analytics.charts.ownershipDistribution.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </CrmChartCard>

        {/* 9. Follow-up Completion Status */}
        <CrmChartCard
          title="9. Follow-up Completion Breakdown"
          subtitle="Live distribution of completed, open, overdue, and snoozed reminders."
          empty={analytics.charts.followUpCompletion.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={analytics.charts.followUpCompletion} dataKey="value" nameKey="label" innerRadius={52} outerRadius={86} paddingAngle={2}>
                {analytics.charts.followUpCompletion.map((entry, idx) => (
                  <Cell key={idx} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </CrmChartCard>

        {/* 10. Top Clients */}
        <CrmChartCard
          title="10. Top Clients (Confirmed vs. Collected)"
          subtitle="Highest-value clients ranked by contract and cleared revenue."
          empty={analytics.charts.topClients.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.charts.topClients}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="client" tick={{ fontSize: 10, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="confirmed" name="Confirmed" fill="#075985" radius={[4, 4, 0, 0]} />
              <Bar dataKey="collected" name="Collected" fill="#16A34A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CrmChartCard>
      </div>
    </div>
  );
}
