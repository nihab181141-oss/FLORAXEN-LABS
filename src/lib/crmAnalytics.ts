import {
  CRM_LEAD_STAGES,
  CRM_PIPELINE_OPEN_STAGES,
  CRM_SOURCE_LABEL,
  type CrmClientRecord,
  type CrmDateRange,
  type CrmDateRangePreset,
  type CrmFollowUpRecord,
  type CrmLeadRecord,
  type CrmProjectRecord,
  type CrmQuotationRecord,
  type CrmTransactionRecord,
} from '@/types/crm';
import type { ExchangeRates, PortalCurrency } from '@/types/portal';
import { convertCurrency, DEFAULT_EXCHANGE_RATES, getTimestampMs } from './portalFinance';

export const DATE_RANGE_PRESETS: ReadonlyArray<{ key: CrmDateRangePreset; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: 'this_month', label: 'This Month' },
  { key: 'last_month', label: 'Last Month' },
  { key: 'this_quarter', label: 'This Quarter' },
  { key: 'this_year', label: 'This Year' },
  { key: 'custom', label: 'Custom Range' },
];

export function resolveDateBounds(range: CrmDateRange): { startMs: number; endMs: number } {
  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).getTime();

  switch (range.preset) {
    case 'today':
      return { startMs: startOfDay(now), endMs: endOfDay(now) };
    case '7d': {
      const s = new Date(now);
      s.setDate(now.getDate() - 6);
      return { startMs: startOfDay(s), endMs: endOfDay(now) };
    }
    case '30d': {
      const s = new Date(now);
      s.setDate(now.getDate() - 29);
      return { startMs: startOfDay(s), endMs: endOfDay(now) };
    }
    case 'this_month': {
      const s = new Date(now.getFullYear(), now.getMonth(), 1);
      return { startMs: startOfDay(s), endMs: endOfDay(now) };
    }
    case 'last_month': {
      const s = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const e = new Date(now.getFullYear(), now.getMonth(), 0);
      return { startMs: startOfDay(s), endMs: endOfDay(e) };
    }
    case 'this_quarter': {
      const qStartMonth = Math.floor(now.getMonth() / 3) * 3;
      const s = new Date(now.getFullYear(), qStartMonth, 1);
      return { startMs: startOfDay(s), endMs: endOfDay(now) };
    }
    case 'this_year': {
      const s = new Date(now.getFullYear(), 0, 1);
      return { startMs: startOfDay(s), endMs: endOfDay(now) };
    }
    case 'custom': {
      const startMs = range.customStart ? new Date(`${range.customStart}T00:00:00`).getTime() : 0;
      const endMs = range.customEnd
        ? new Date(`${range.customEnd}T23:59:59.999`).getTime()
        : endOfDay(now);
      return {
        startMs: Number.isFinite(startMs) ? startMs : 0,
        endMs: Number.isFinite(endMs) ? endMs : endOfDay(now),
      };
    }
  }
}

function inBounds(ms: number, bounds: { startMs: number; endMs: number }): boolean {
  if (!ms) return false;
  return ms >= bounds.startMs && ms <= bounds.endMs;
}

function parseDateKeyMs(dateKey?: string): number {
  if (!dateKey) return 0;
  const ms = new Date(`${dateKey}T12:00:00`).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

function monthBucket(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(key: string): string {
  const [y, m] = key.split('-').map(Number);
  if (!y || !m) return key;
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

export interface CrmAnalyticsSnapshot {
  // 12 Strictly Separated KPIs
  kpis: {
    newLeads: number;
    qualifiedLeads: number;
    proposalConversionRate: number;
    activeDeals: number;
    potentialPipelineValue: number;
    confirmedContractValue: number;
    collectedRevenue: number;
    outstandingReceivables: number;
    operatingExpenses: number;
    netProfit: number;
    activeProjects: number;
    overdueFollowUps: number;
  };
  // Counts & helpers
  counts: {
    totalClients: number;
    ownerManagedProjects: number;
    delegatedProjects: number;
    openFollowUps: number;
    doneFollowUps: number;
    sentQuotations: number;
    acceptedQuotations: number;
  };
  // 10 Real-Data Chart Series
  charts: {
    revenueVsExpenses: Array<{ period: string; revenue: number; expenses: number; profit: number }>;
    leadsBySourceTrend: Array<Record<string, string | number>>;
    pipelineFunnel: Array<{ stage: string; count: number; value: number; fill: string }>;
    conversionTrend: Array<{ period: string; rate: number; leads: number; converted: number }>;
    revenueByService: Array<{ service: string; amount: number }>;
    cashflowReceivables: Array<{ period: string; collected: number; receivables: number }>;
    expenseBreakdown: Array<{ category: string; amount: number }>;
    ownershipDistribution: Array<{ name: string; count: number; fill: string }>;
    followUpCompletion: Array<{ label: string; value: number; fill: string }>;
    topClients: Array<{ client: string; confirmed: number; collected: number }>;
  };
}

export function computeCrmAnalytics(params: {
  leads: CrmLeadRecord[];
  clients: CrmClientRecord[];
  projects: CrmProjectRecord[];
  quotations: CrmQuotationRecord[];
  transactions: CrmTransactionRecord[];
  followUps: CrmFollowUpRecord[];
  dateRange: CrmDateRange;
  targetCurrency: PortalCurrency;
  rates?: ExchangeRates;
}): CrmAnalyticsSnapshot {
  const rates = params.rates || DEFAULT_EXCHANGE_RATES;
  const toTarget = (amount: number, from: PortalCurrency) =>
    convertCurrency(Number(amount) || 0, from || params.targetCurrency, params.targetCurrency, rates);

  const bounds = resolveDateBounds(params.dateRange);
  const todayKey = new Date().toISOString().slice(0, 10);

  const filteredLeads = params.leads.filter((l) => {
    const ms = getTimestampMs(l.createdAt);
    return ms ? inBounds(ms, bounds) : true;
  });

  const filteredTx = params.transactions.filter((tx) => {
    const ms = parseDateKeyMs(tx.transactionDate) || getTimestampMs(tx.createdAt);
    return ms ? inBounds(ms, bounds) : true;
  });

  const filteredQuotes = params.quotations.filter((q) => {
    const ms = getTimestampMs(q.createdAt);
    return ms ? inBounds(ms, bounds) : true;
  });

  // Strict non-double-counted financial math
  const openPipelineLeads = params.leads.filter((l) => CRM_PIPELINE_OPEN_STAGES.includes(l.stage));
  const potentialPipelineValue = openPipelineLeads.reduce(
    (sum, l) => sum + toTarget(l.estimatedValue, l.currency),
    0
  );

  // Active & completed non-cancelled contracts define Confirmed Contract Value
  const validProjects = params.projects.filter((p) => p.status !== 'cancelled');
  const confirmedContractValue = validProjects.reduce(
    (sum, p) => sum + toTarget(p.contractValue, p.currency),
    0
  );

  // Collected revenue within date range = cleared client payments ONLY
  const collectedRevenue = filteredTx
    .filter((t) => t.type === 'client_payment' && t.status === 'cleared')
    .reduce((sum, t) => sum + toTarget(t.amount, t.currency), 0);

  // All-time cleared payments per project for accurate Outstanding Receivables (never negative)
  const collectedByProject = new Map<string, number>();
  const collectedByClient = new Map<string, number>();
  for (const tx of params.transactions) {
    if (tx.type !== 'client_payment' || tx.status !== 'cleared') continue;
    const amt = toTarget(tx.amount, tx.currency);
    if (tx.projectId) {
      collectedByProject.set(tx.projectId, (collectedByProject.get(tx.projectId) || 0) + amt);
    }
    if (tx.clientId) {
      collectedByClient.set(tx.clientId, (collectedByClient.get(tx.clientId) || 0) + amt);
    }
  }

  let outstandingReceivables = 0;
  for (const p of validProjects) {
    const contract = toTarget(p.contractValue, p.currency);
    const paid = collectedByProject.get(p.id) || 0;
    outstandingReceivables += Math.max(0, contract - paid);
  }

  // Operating Expenses within date range (cleared operating + payroll + affiliate payouts)
  const operatingExpenses = filteredTx
    .filter(
      (t) =>
        (t.type === 'operating_expense' ||
          t.type === 'payroll_expense' ||
          t.type === 'affiliate_payout') &&
        t.status === 'cleared'
    )
    .reduce((sum, t) => sum + toTarget(t.amount, t.currency), 0);

  const netProfit = collectedRevenue - operatingExpenses;

  // Lead & Quotation KPIs
  const newLeads = filteredLeads.length;
  const qualifiedLeads = filteredLeads.filter((l) =>
    ['qualified', 'proposal_sent', 'negotiation', 'confirmed', 'in_progress', 'completed'].includes(
      l.stage
    )
  ).length;
  const sentQuotes = filteredQuotes.filter((q) =>
    ['sent', 'viewed', 'accepted', 'declined'].includes(q.status)
  ).length;
  const acceptedQuotes = filteredQuotes.filter((q) => q.status === 'accepted').length;
  const proposalConversionRate = sentQuotes > 0 ? Math.round((acceptedQuotes / sentQuotes) * 100) : 0;

  const activeProjects = params.projects.filter((p) =>
    ['planning', 'in_progress', 'review'].includes(p.status)
  ).length;
  const ownerManagedProjects = params.projects.filter((p) => p.ownershipMode === 'owner_managed').length;
  const delegatedProjects = params.projects.filter((p) => p.ownershipMode === 'delegated').length;

  const openFollowUps = params.followUps.filter((f) => f.status === 'open').length;
  const doneFollowUps = params.followUps.filter((f) => f.status === 'done').length;
  const overdueFollowUps = params.followUps.filter(
    (f) => f.status === 'open' && f.dueDate && f.dueDate < todayKey
  ).length;

  // Chart 1 & 6: Revenue vs Expenses vs Profit + Cashflow & Receivables by month
  const revExpMap = new Map<string, { revenue: number; expenses: number }>();
  for (const tx of filteredTx) {
    if (tx.status !== 'cleared') continue;
    const ms = parseDateKeyMs(tx.transactionDate) || getTimestampMs(tx.createdAt);
    if (!ms) continue;
    const key = monthBucket(ms);
    const cur = revExpMap.get(key) || { revenue: 0, expenses: 0 };
    const amt = toTarget(tx.amount, tx.currency);
    if (tx.type === 'client_payment') cur.revenue += amt;
    else cur.expenses += amt;
    revExpMap.set(key, cur);
  }
  const sortedMonths = Array.from(revExpMap.keys()).sort();
  const revenueVsExpenses = sortedMonths.map((k) => {
    const row = revExpMap.get(k)!;
    return {
      period: monthLabel(k),
      revenue: Math.round(row.revenue * 100) / 100,
      expenses: Math.round(row.expenses * 100) / 100,
      profit: Math.round((row.revenue - row.expenses) * 100) / 100,
    };
  });

  // Cumulative receivables trend across active months
  let runningCollected = 0;
  const cashflowReceivables = sortedMonths.map((k) => {
    const row = revExpMap.get(k)!;
    runningCollected += row.revenue;
    return {
      period: monthLabel(k),
      collected: Math.round(row.revenue * 100) / 100,
      receivables: Math.round(Math.max(0, confirmedContractValue - runningCollected) * 100) / 100,
    };
  });

  // Chart 2: Leads by Source Over Time
  const sourceMonthMap = new Map<string, Record<string, number>>();
  for (const l of filteredLeads) {
    const ms = getTimestampMs(l.createdAt);
    if (!ms) continue;
    const key = monthBucket(ms);
    const cur = sourceMonthMap.get(key) || {};
    const label = CRM_SOURCE_LABEL[l.sourceType] || 'Other';
    cur[label] = (cur[label] || 0) + 1;
    sourceMonthMap.set(key, cur);
  }
  const leadsBySourceTrend = Array.from(sourceMonthMap.keys())
    .sort()
    .map((k) => ({
      period: monthLabel(k),
      ...sourceMonthMap.get(k)!,
    }));

  // Chart 3: Pipeline Funnel (all active pipeline stages)
  const pipelineFunnel = CRM_LEAD_STAGES.filter((s) => s.group !== 'closed').map((stage) => {
    const matches = params.leads.filter((l) => l.stage === stage.key);
    return {
      stage: stage.label,
      count: matches.length,
      value: Math.round(
        matches.reduce((sum, l) => sum + toTarget(l.estimatedValue, l.currency), 0) * 100
      ) / 100,
      fill: stage.color,
    };
  });

  // Chart 4: Lead-to-Client Conversion Trend
  const convMap = new Map<string, { leads: number; converted: number }>();
  for (const l of filteredLeads) {
    const ms = getTimestampMs(l.createdAt);
    if (!ms) continue;
    const key = monthBucket(ms);
    const cur = convMap.get(key) || { leads: 0, converted: 0 };
    cur.leads += 1;
    if (['confirmed', 'in_progress', 'completed'].includes(l.stage)) cur.converted += 1;
    convMap.set(key, cur);
  }
  const conversionTrend = Array.from(convMap.keys())
    .sort()
    .map((k) => {
      const row = convMap.get(k)!;
      return {
        period: monthLabel(k),
        leads: row.leads,
        converted: row.converted,
        rate: row.leads > 0 ? Math.round((row.converted / row.leads) * 100) : 0,
      };
    });

  // Chart 5: Collected Revenue by Service Line
  const projectServiceMap = new Map<string, string>();
  for (const p of params.projects) {
    projectServiceMap.set(p.id, p.serviceCategory || 'Other');
  }
  const revServiceMap = new Map<string, number>();
  for (const tx of filteredTx) {
    if (tx.type !== 'client_payment' || tx.status !== 'cleared') continue;
    const service = (tx.projectId && projectServiceMap.get(tx.projectId)) || tx.category || 'Other';
    revServiceMap.set(service, (revServiceMap.get(service) || 0) + toTarget(tx.amount, tx.currency));
  }
  const revenueByService = Array.from(revServiceMap.entries())
    .map(([service, amount]) => ({ service, amount: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.amount - a.amount);

  // Chart 7: Expense Breakdown by Category
  const expCatMap = new Map<string, number>();
  for (const tx of filteredTx) {
    if (tx.status !== 'cleared' || tx.type === 'client_payment') continue;
    const cat =
      tx.type === 'payroll_expense'
        ? 'Employee Payroll'
        : tx.type === 'affiliate_payout'
          ? 'Affiliate Payouts'
          : tx.category || 'Operating Expense';
    expCatMap.set(cat, (expCatMap.get(cat) || 0) + toTarget(tx.amount, tx.currency));
  }
  const expenseBreakdown = Array.from(expCatMap.entries())
    .map(([category, amount]) => ({ category, amount: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.amount - a.amount);

  // Chart 8: Project Ownership Distribution
  const ownershipDistribution = [
    { name: 'Owner Managed', count: ownerManagedProjects, fill: '#0284C7' },
    { name: 'Delegated to Employee', count: delegatedProjects, fill: '#059669' },
  ].filter((d) => d.count > 0);

  // Chart 9: Follow-up Completion Rate
  const snoozedFollowUps = params.followUps.filter((f) => f.status === 'snoozed').length;
  const followUpCompletion = [
    { label: 'Completed', value: doneFollowUps, fill: '#16A34A' },
    { label: 'Open', value: Math.max(0, openFollowUps - overdueFollowUps), fill: '#0284C7' },
    { label: 'Overdue', value: overdueFollowUps, fill: '#DC2626' },
    { label: 'Snoozed', value: snoozedFollowUps, fill: '#D97706' },
  ].filter((d) => d.value > 0);

  // Chart 10: Top Clients by Confirmed & Collected Value
  const clientConfirmed = new Map<string, { name: string; confirmed: number; collected: number }>();
  for (const p of validProjects) {
    const cur = clientConfirmed.get(p.clientId) || {
      name: p.clientName || 'Client',
      confirmed: 0,
      collected: 0,
    };
    cur.confirmed += toTarget(p.contractValue, p.currency);
    clientConfirmed.set(p.clientId, cur);
  }
  for (const [cid, amt] of collectedByClient.entries()) {
    const cur = clientConfirmed.get(cid) || {
      name: params.clients.find((c) => c.id === cid)?.fullName || 'Client',
      confirmed: 0,
      collected: 0,
    };
    cur.collected += amt;
    clientConfirmed.set(cid, cur);
  }
  const topClients = Array.from(clientConfirmed.values())
    .map((c) => ({
      client: c.name,
      confirmed: Math.round(c.confirmed * 100) / 100,
      collected: Math.round(c.collected * 100) / 100,
    }))
    .sort((a, b) => Math.max(b.confirmed, b.collected) - Math.max(a.confirmed, a.collected))
    .slice(0, 6);

  return {
    kpis: {
      newLeads,
      qualifiedLeads,
      proposalConversionRate,
      activeDeals: openPipelineLeads.length,
      potentialPipelineValue: Math.round(potentialPipelineValue * 100) / 100,
      confirmedContractValue: Math.round(confirmedContractValue * 100) / 100,
      collectedRevenue: Math.round(collectedRevenue * 100) / 100,
      outstandingReceivables: Math.round(outstandingReceivables * 100) / 100,
      operatingExpenses: Math.round(operatingExpenses * 100) / 100,
      netProfit: Math.round(netProfit * 100) / 100,
      activeProjects,
      overdueFollowUps,
    },
    counts: {
      totalClients: params.clients.length,
      ownerManagedProjects,
      delegatedProjects,
      openFollowUps,
      doneFollowUps,
      sentQuotations: sentQuotes,
      acceptedQuotations: acceptedQuotes,
    },
    charts: {
      revenueVsExpenses,
      leadsBySourceTrend,
      pipelineFunnel,
      conversionTrend,
      revenueByService,
      cashflowReceivables,
      expenseBreakdown,
      ownershipDistribution,
      followUpCompletion,
      topClients,
    },
  };
}
