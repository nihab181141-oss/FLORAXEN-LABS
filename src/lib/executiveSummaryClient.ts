import { collection, getDocs, limit, query } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '@/lib/firebase';
import { getTimestampMs } from '@/lib/portalFinance';

interface CurrencyTotals {
  USD: number;
  BDT: number;
  EUR: number;
  GBP: number;
}

function emptyTotals(): CurrencyTotals {
  return { USD: 0, BDT: 0, EUR: 0, GBP: 0 };
}

function addCurrency(totals: CurrencyTotals, rawCurrency: unknown, rawAmount: unknown): void {
  const num = Number(rawAmount);
  if (!Number.isFinite(num) || num === 0) return;
  const code = String(rawCurrency || 'USD').toUpperCase();
  if (code === 'BDT') totals.BDT += num;
  else if (code === 'EUR') totals.EUR += num;
  else if (code === 'GBP') totals.GBP += num;
  else totals.USD += num;
}

async function safeGetCollection(collectionName: string, maxDocs = 500) {
  if (!db) return [];
  try {
    const snap = await getDocs(query(collection(db, collectionName), limit(maxDocs)));
    return snap.docs.map((d) => d.data() as Record<string, unknown>);
  } catch {
    return [];
  }
}

export interface ExecutiveSummaryDispatchResult {
  ok: boolean;
  sent: boolean;
  recipient?: string;
  reportNumber?: number;
  nextSendAt?: string;
  automatedCronReady?: boolean;
  dataSource?: 'firestore_live' | 'admin_session';
  reason?: string;
  message?: string;
  error?: string;
}

export async function dispatchExecutiveSummaryNow(
  adminUser: User
): Promise<ExecutiveSummaryDispatchResult> {
  const idToken = await adminUser.getIdToken();
  const windowStartMs = Date.now() - 15 * 24 * 60 * 60 * 1000;

  const [
    portalProjects,
    affiliates,
    referrals,
    affCommissions,
    affPayouts,
    employees,
    salaries,
    payments,
    applications,
    consultations,
    audits,
    messages,
    showcaseProjects,
  ] = await Promise.all([
    safeGetCollection('portal_projects'),
    safeGetCollection('affiliates'),
    safeGetCollection('affiliateReferrals'),
    safeGetCollection('affiliateCommissions'),
    safeGetCollection('affiliatePayouts'),
    safeGetCollection('employees'),
    safeGetCollection('salaries'),
    safeGetCollection('payments'),
    safeGetCollection('job_applications'),
    safeGetCollection('consultations'),
    safeGetCollection('free_audits'),
    safeGetCollection('contact_messages'),
    safeGetCollection('projects'),
  ]);

  const isIn15d = (row: Record<string, unknown>, ...fields: string[]) => {
    for (const f of fields) {
      const ms = getTimestampMs(row[f] as Parameters<typeof getTimestampMs>[0]);
      if (ms > 0) return ms >= windowStartMs;
    }
    return false;
  };

  const dealVolumeByCurrency = emptyTotals();
  const approvedRevenueByCurrency = emptyTotals();
  const employeeCommissionApprovedByCurrency = emptyTotals();
  let newDeals15d = 0;
  let approvedOrCompletedDeals = 0;
  let completedDeals = 0;
  let pendingReviewDeals = 0;
  let paidDeals = 0;
  let partialDeals = 0;
  let unpaidDeals = 0;

  for (const p of portalProjects) {
    const status = String(p.status || '');
    const payStatus = String(p.paymentStatus || '');
    if (isIn15d(p, 'createdAt', 'submittedAt')) newDeals15d++;
    if (status !== 'Draft' && status !== 'Rejected') {
      addCurrency(dealVolumeByCurrency, p.dealCurrency, p.dealAmount);
    }
    if (status === 'Approved' || status === 'Completed') {
      approvedOrCompletedDeals++;
      addCurrency(approvedRevenueByCurrency, p.dealCurrency, p.dealAmount);
      addCurrency(employeeCommissionApprovedByCurrency, p.dealCurrency, p.approvedCommission);
    }
    if (status === 'Completed') completedDeals++;
    if (status === 'Submitted' || status === 'Under Review' || status === 'Revision Required') {
      pendingReviewDeals++;
    }
    if (payStatus === 'Paid') paidDeals++;
    else if (payStatus === 'Partial') partialDeals++;
    else if (status !== 'Draft' && status !== 'Rejected') unpaidDeals++;
  }

  let activeAffiliates = 0;
  let newAffiliates15d = 0;
  for (const a of affiliates) {
    if (String(a.status || '') === 'active') activeAffiliates++;
    if (isIn15d(a, 'createdAt')) newAffiliates15d++;
  }

  let newReferrals15d = 0;
  let pendingReferrals = 0;
  let approvedReferrals = 0;
  let completedReferrals = 0;
  let rejectedReferrals = 0;
  for (const r of referrals) {
    const st = String(r.status || '');
    const stage = String(r.projectStage || '');
    if (isIn15d(r, 'createdAt')) newReferrals15d++;
    if (st === 'Pending Review') pendingReferrals++;
    else if (st === 'Approved') approvedReferrals++;
    else if (st === 'Rejected') rejectedReferrals++;
    if (stage === 'Work Completed') completedReferrals++;
  }

  const commissionsCreditedByCurrency = emptyTotals();
  for (const c of affCommissions) {
    addCurrency(commissionsCreditedByCurrency, c.currency, c.amount);
  }

  const payoutsPaidByCurrency = emptyTotals();
  const payoutsPendingByCurrency = emptyTotals();
  for (const p of affPayouts) {
    const st = String(p.status || '');
    if (st === 'Paid') addCurrency(payoutsPaidByCurrency, p.currency, p.amount);
    else if (st !== 'Failed') addCurrency(payoutsPendingByCurrency, p.currency, p.amount);
  }

  let totalEmployees = 0;
  let activeEmployees = 0;
  let pendingAuthEmployees = 0;
  for (const e of employees) {
    const st = String(e.status || '');
    if (st === 'archived') continue;
    totalEmployees++;
    if (st === 'active') activeEmployees++;
    else if (st === 'pending_auth') pendingAuthEmployees++;
  }

  const payrollNetPayableByCurrency = emptyTotals();
  const payrollPaidByCurrency = emptyTotals();
  const payrollOutstandingByCurrency = emptyTotals();
  for (const s of salaries) {
    const net = Math.max(0, Number(s.netPayable) || 0);
    const paid = Math.max(0, Number(s.paidAmount) || 0);
    addCurrency(payrollNetPayableByCurrency, s.currency, net);
    addCurrency(payrollPaidByCurrency, s.currency, paid);
    addCurrency(payrollOutstandingByCurrency, s.currency, Math.max(0, net - paid));
  }

  const directPayments15dByCurrency = emptyTotals();
  for (const pay of payments) {
    if (isIn15d(pay, 'createdAt', 'paidAt')) {
      addCurrency(directPayments15dByCurrency, pay.currency, pay.amount);
    }
  }

  let newApplications15d = 0;
  let pendingApplications = 0;
  let underReviewApplications = 0;
  let acceptedApplications = 0;
  let rejectedApplications = 0;
  for (const app of applications) {
    const st = String(app.status || '');
    if (isIn15d(app, 'createdAt')) newApplications15d++;
    if (st === 'Pending') pendingApplications++;
    else if (st === 'Under Review') underReviewApplications++;
    else if (st === 'Accepted') acceptedApplications++;
    else if (st === 'Rejected') rejectedApplications++;
  }

  const consultations15d = consultations.filter((d) => isIn15d(d, 'createdAt')).length;
  const freeAudits15d = audits.filter((d) => isIn15d(d, 'createdAt')).length;
  const contactMessages15d = messages.filter((d) => isIn15d(d, 'createdAt')).length;

  const metrics = {
    sales: {
      totalDeals: portalProjects.length,
      newDeals15d,
      approvedOrCompletedDeals,
      completedDeals,
      pendingReviewDeals,
      paidDeals,
      partialDeals,
      unpaidDeals,
      dealVolumeByCurrency,
      approvedRevenueByCurrency,
      employeeCommissionApprovedByCurrency,
    },
    affiliates: {
      totalAffiliates: affiliates.length,
      activeAffiliates,
      newAffiliates15d,
      totalReferrals: referrals.length,
      newReferrals15d,
      pendingReferrals,
      approvedReferrals,
      completedReferrals,
      rejectedReferrals,
      commissionsCreditedByCurrency,
      payoutsPaidByCurrency,
      payoutsPendingByCurrency,
    },
    team: {
      totalEmployees,
      activeEmployees,
      pendingAuthEmployees,
      payrollNetPayableByCurrency,
      payrollPaidByCurrency,
      payrollOutstandingByCurrency,
      directPayments15dByCurrency,
    },
    hiring: {
      totalApplications: applications.length,
      newApplications15d,
      pendingApplications,
      underReviewApplications,
      acceptedApplications,
      rejectedApplications,
    },
    website: {
      totalLeads: consultations.length + audits.length + messages.length,
      newLeads15d: consultations15d + freeAudits15d + contactMessages15d,
      consultationsTotal: consultations.length,
      consultations15d,
      freeAuditsTotal: audits.length,
      freeAudits15d,
      contactMessagesTotal: messages.length,
      contactMessages15d,
      portfolioProjectsTotal: showcaseProjects.length,
    },
  };

  try {
    const resp = await fetch('/api/executive-summary', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ metrics, reportNumber: 1 }),
    });
    const data = (await resp.json().catch(() => null)) as ExecutiveSummaryDispatchResult | null;
    if (!data) {
      return {
        ok: false,
        sent: false,
        error: 'Unable to parse response from executive summary service.',
      };
    }
    return data;
  } catch (err) {
    return {
      ok: false,
      sent: false,
      error: err instanceof Error ? err.message : 'Unable to reach executive summary service.',
    };
  }
}
