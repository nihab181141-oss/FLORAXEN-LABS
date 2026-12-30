import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  subscribeCrmClients,
  subscribeCrmFollowUps,
  subscribeCrmLeads,
  subscribeCrmProjects,
  subscribeCrmQuotations,
  subscribeCrmTransactions,
  syncLegacyLeadsToCrm,
} from '@/lib/crmService';
import { computeCrmAnalytics } from '@/lib/crmAnalytics';
import { formatMoney, formatShortDate } from '@/lib/portalFinance';
import { CRM_STAGE_LABEL, type CrmDateRange, type CrmLeadRecord, type CrmClientRecord, type CrmProjectRecord, type CrmQuotationRecord, type CrmTransactionRecord, type CrmFollowUpRecord } from '@/types/crm';
import type { PortalCurrency } from '@/types/portal';
import {
  BTN_ACCENT,
  BTN_OUTLINE,
  EmptyState,
  KpiMetricTile,
  PortalNotice,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';
import { CrmChartCard, CrmDateRangeBar, CrmOwnershipBadge } from '@/components/crm/CrmShared';

export default function CrmOverview() {
  const [leads, setLeads] = useState<CrmLeadRecord[]>([]);
  const [clients, setClients] = useState<CrmClientRecord[]>([]);
  const [projects, setProjects] = useState<CrmProjectRecord[]>([]);
  const [quotations, setQuotations] = useState<CrmQuotationRecord[]>([]);
  const [transactions, setTransactions] = useState<CrmTransactionRecord[]>([]);
  const [followUps, setFollowUps] = useState<CrmFollowUpRecord[]>([]);
  const [currency, setCurrency] = useState<PortalCurrency>('USD');
  const [dateRange, setDateRange] = useState<CrmDateRange>({ preset: '30d' });
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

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

  const handleSyncLegacy = async () => {
    setSyncing(true);
    setNotice(null);
    try {
      const existingIds = new Set(leads.map((l) => l.id));
      const res = await syncLegacyLeadsToCrm(existingIds);
      setNotice({
        type: 'success',
        message:
          res.syncedCount > 0
            ? `Synced ${res.syncedCount} website inquiry record${res.syncedCount === 1 ? '' : 's'} into CRM (${res.skippedCount} already linked).`
            : `All ${res.skippedCount} legacy website inquiries are already synced.`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to sync legacy leads.',
      });
    } finally {
      setSyncing(false);
    }
  };

  const todayKey = new Date().toISOString().slice(0, 10);
  const urgentFollowUps = followUps
    .filter((f) => f.status === 'open')
    .slice(0, 5);
  const recentLeads = leads.slice(0, 6);
  const recentProjects = projects.slice(0, 5);

  return (
    <div className="space-y-5">
      <PortalPageHeader
        eyebrow="Module 01 · Business & CRM"
        title="Business"
        accent="Overview"
        subtitle="Real-time commercial snapshot separating sales pipeline, confirmed contracts, collected revenue, receivables, operating expenses, and net profit."
        actions={
          <>
            <select
              aria-label="Display currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as PortalCurrency)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-900 min-h-[40px]"
            >
              <option value="USD">USD ($)</option>
              <option value="BDT">BDT (৳)</option>
              <option value="EUR">EUR (€)</option>
            </select>
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleSyncLegacy()}
              className={BTN_OUTLINE}
            >
              <RefreshCw className={`w-4 h-4 text-[#0284C7] ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing...' : 'Sync Legacy Leads'}</span>
            </button>
            <Link to="/admin/crm/leads" className={BTN_ACCENT}>
              <span>Open Lead Inbox</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </>
        }
      />

      {notice && (
        <PortalNotice type={notice.type} message={notice.message} onClose={() => setNotice(null)} />
      )}

      <CrmDateRangeBar value={dateRange} onChange={setDateRange} />

      {/* 12 Strictly Separated Executive KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        <KpiMetricTile
          label="New Leads"
          value={analytics.kpis.newLeads}
          sublabel="Within selected period"
          icon={<Users className="w-4 h-4 text-[#0284C7]" />}
        />
        <KpiMetricTile
          label="Qualified Leads"
          value={analytics.kpis.qualifiedLeads}
          sublabel="Qualified or further"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
        />
        <KpiMetricTile
          label="Proposal Conversion"
          value={`${analytics.kpis.proposalConversionRate}%`}
          sublabel={`${analytics.counts.acceptedQuotations}/${analytics.counts.sentQuotations} accepted`}
          icon={<Percent className="w-4 h-4 text-indigo-600" />}
        />
        <KpiMetricTile
          label="Active Deals"
          value={analytics.kpis.activeDeals}
          sublabel="Open pipeline stages"
          icon={<Briefcase className="w-4 h-4 text-[#0284C7]" />}
        />

        <KpiMetricTile
          label="Potential Pipeline Value"
          value={formatMoney(analytics.kpis.potentialPipelineValue, currency)}
          sublabel="Pre-confirmed open deals only"
          icon={<TrendingUp className="w-4 h-4 text-sky-200" />}
          tone="blue"
        />
        <KpiMetricTile
          label="Confirmed Contract Value"
          value={formatMoney(analytics.kpis.confirmedContractValue, currency)}
          sublabel="Active & completed contracts"
          icon={<FileCheck2 className="w-4 h-4 text-sky-200" />}
          tone="navy"
        />
        <KpiMetricTile
          label="Collected Revenue"
          value={formatMoney(analytics.kpis.collectedRevenue, currency)}
          sublabel="Cleared client payments"
          icon={<Wallet className="w-4 h-4 text-emerald-700" />}
          tone="lime"
        />
        <KpiMetricTile
          label="Outstanding Receivables"
          value={formatMoney(analytics.kpis.outstandingReceivables, currency)}
          sublabel="Confirmed minus collected"
          icon={<AlertCircle className="w-4 h-4 text-amber-600" />}
        />

        <KpiMetricTile
          label="Operating Expenses"
          value={formatMoney(analytics.kpis.operatingExpenses, currency)}
          sublabel="Incl. tagged payroll/affiliates"
          icon={<Receipt className="w-4 h-4 text-rose-600" />}
        />
        <KpiMetricTile
          label="Net Profit"
          value={formatMoney(analytics.kpis.netProfit, currency)}
          sublabel="Collected minus expenses"
          icon={<PiggyBank className="w-4 h-4 text-emerald-600" />}
        />
        <KpiMetricTile
          label="Active Client Projects"
          value={analytics.kpis.activeProjects}
          sublabel={`${analytics.counts.ownerManagedProjects} Owner · ${analytics.counts.delegatedProjects} Delegated`}
          icon={<FolderKanban className="w-4 h-4 text-[#0284C7]" />}
        />
        <KpiMetricTile
          label="Overdue Follow-ups"
          value={analytics.kpis.overdueFollowUps}
          sublabel={`${analytics.counts.openFollowUps} total open`}
          icon={<Clock className={`w-4 h-4 ${analytics.kpis.overdueFollowUps > 0 ? 'text-red-600' : 'text-slate-400'}`} />}
        />
      </div>

      {/* Primary Visual Snapshot */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <CrmChartCard
          title="Revenue vs. Expenses vs. Net Profit"
          subtitle="Strictly computed from cleared ledger transactions (zero double-counting)."
          empty={analytics.charts.revenueVsExpenses.length === 0}
          emptyText="No cleared payments or expenses recorded in this period."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.charts.revenueVsExpenses}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="revenue" name="Collected Revenue" fill="#0284C7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#DC2626" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" name="Net Profit" fill="#16A34A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CrmChartCard>

        <CrmChartCard
          title="Deal Pipeline Funnel (Count by Stage)"
          subtitle="Live snapshot of open and active CRM deals."
          empty={analytics.charts.pipelineFunnel.every((s) => s.count === 0)}
          emptyText="No leads in the CRM pipeline yet."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.charts.pipelineFunnel} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis type="category" dataKey="stage" width={96} tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip />
              <Bar dataKey="count" name="Deals" fill="#075985" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CrmChartCard>
      </div>

      {/* Operational Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">Recent CRM Leads</h2>
            <Link to="/admin/crm/leads" className="text-xs font-semibold text-[#0284C7] hover:underline">
              View All
            </Link>
          </div>
          {recentLeads.length === 0 ? (
            <EmptyState
              icon={<Users className="w-5 h-5" />}
              title="No CRM leads yet"
              description="Click Sync Legacy Leads above to import website inquiries, or add a lead manually."
              action={
                <Link to="/admin/crm/leads" className={BTN_OUTLINE}>
                  Open Lead Inbox
                </Link>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                  <tr>
                    <th className="px-4 py-2.5">Lead</th>
                    <th className="px-4 py-2.5">Service</th>
                    <th className="px-4 py-2.5">Stage</th>
                    <th className="px-4 py-2.5 text-right">Est. Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentLeads.map((l) => (
                    <tr key={l.id} className="hover:bg-[#F4F9FD]/60 h-[42px]">
                      <td className="px-4 py-2 font-semibold text-slate-900">
                        <div>{l.fullName}</div>
                        <div className="text-[11px] font-normal text-slate-500">{l.email}</div>
                      </td>
                      <td className="px-4 py-2 text-slate-600">{l.serviceCategory}</td>
                      <td className="px-4 py-2">
                        <StatusTag label={CRM_STAGE_LABEL[l.stage]} />
                      </td>
                      <td className="px-4 py-2 text-right font-semibold tabular-nums text-slate-900">
                        {formatMoney(l.estimatedValue, l.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">Upcoming Follow-ups</h2>
            <Link to="/admin/crm/followups" className="text-xs font-semibold text-[#0284C7] hover:underline">
              Manage
            </Link>
          </div>
          {urgentFollowUps.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 flex-1 flex flex-col items-center justify-center">
              <Clock className="w-6 h-6 text-slate-300 mb-2" />
              <p className="font-semibold text-slate-700">No open follow-ups</p>
              <p className="mt-1">Schedule reminders to keep deals moving.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {urgentFollowUps.map((f) => {
                const overdue = f.dueDate && f.dueDate < todayKey;
                return (
                  <div key={f.id} className="px-4 py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900 truncate">{f.title}</span>
                      <StatusTag label={overdue ? 'overdue' : f.priority} />
                    </div>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      Due: {f.dueDate} {f.linkedName ? `· ${f.linkedName}` : ''}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Client Projects Ownership Preview */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Active Client Projects & Ownership</h2>
            <p className="text-[11px] text-slate-500">All client projects default to Owner Managed unless explicitly delegated.</p>
          </div>
          <Link to="/admin/crm/projects" className="text-xs font-semibold text-[#0284C7] hover:underline">
            View All Projects
          </Link>
        </div>
        {recentProjects.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No Owner-Managed client projects yet. Convert a qualified lead or create a project directly.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                <tr>
                  <th className="px-4 py-2.5">Project</th>
                  <th className="px-4 py-2.5">Client</th>
                  <th className="px-4 py-2.5">Ownership</th>
                  <th className="px-4 py-2.5">Created</th>
                  <th className="px-4 py-2.5 text-right">Contract Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentProjects.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F4F9FD]/60 h-[42px]">
                    <td className="px-4 py-2 font-semibold text-slate-900">{p.title}</td>
                    <td className="px-4 py-2 text-slate-600">{p.clientName}</td>
                    <td className="px-4 py-2">
                      <CrmOwnershipBadge mode={p.ownershipMode} delegatedName={p.delegatedEmployeeName} />
                    </td>
                    <td className="px-4 py-2 text-slate-500 tabular-nums">{formatShortDate(p.createdAt)}</td>
                    <td className="px-4 py-2 text-right font-semibold tabular-nums text-slate-900">
                      {formatMoney(p.contractValue, p.currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
