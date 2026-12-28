import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALLOWED_ADMIN_EMAILS,
  EXECUTIVE_RECIPIENT_EMAIL,
  FLORAXEN_LOGO_URL,
  OFFICIAL_EMAIL,
  WEBSITE_URL,
  deliverEmail,
  escapeHtml,
  verifyFirebaseIdToken,
} from './notifyEmailService.js';

export const REPORT_INTERVAL_DAYS = 15;
export const REPORT_INTERVAL_MS = REPORT_INTERVAL_DAYS * 24 * 60 * 60 * 1000;
const STATE_DOC_PATH = 'system_reports/executive_summary_state';

export interface CurrencyTotals {
  USD: number;
  BDT: number;
  EUR: number;
  GBP: number;
}

export interface ExecutiveSummaryMetrics {
  generatedAtIso: string;
  periodStartIso: string;
  periodEndIso: string;
  reportNumber: number;
  dataSource: 'firestore_live' | 'admin_session';

  // Sales & Client Projects (portal_projects)
  sales: {
    totalDeals: number;
    newDeals15d: number;
    approvedOrCompletedDeals: number;
    completedDeals: number;
    pendingReviewDeals: number;
    paidDeals: number;
    partialDeals: number;
    unpaidDeals: number;
    dealVolumeByCurrency: CurrencyTotals;
    approvedRevenueByCurrency: CurrencyTotals;
    employeeCommissionApprovedByCurrency: CurrencyTotals;
  };

  // Affiliate Program (affiliates, affiliateReferrals, affiliateCommissions, affiliatePayouts)
  affiliates: {
    totalAffiliates: number;
    activeAffiliates: number;
    newAffiliates15d: number;
    totalReferrals: number;
    newReferrals15d: number;
    pendingReferrals: number;
    approvedReferrals: number;
    completedReferrals: number;
    rejectedReferrals: number;
    commissionsCreditedByCurrency: CurrencyTotals;
    payoutsPaidByCurrency: CurrencyTotals;
    payoutsPendingByCurrency: CurrencyTotals;
  };

  // Workforce & Payroll (employees, salaries, payments)
  team: {
    totalEmployees: number;
    activeEmployees: number;
    pendingAuthEmployees: number;
    payrollNetPayableByCurrency: CurrencyTotals;
    payrollPaidByCurrency: CurrencyTotals;
    payrollOutstandingByCurrency: CurrencyTotals;
    directPayments15dByCurrency: CurrencyTotals;
  };

  // Hiring Pipeline (job_applications)
  hiring: {
    totalApplications: number;
    newApplications15d: number;
    pendingApplications: number;
    underReviewApplications: number;
    acceptedApplications: number;
    rejectedApplications: number;
  };

  // Website Leads & Portfolio (consultations, free_audits, contact_messages, projects)
  website: {
    totalLeads: number;
    newLeads15d: number;
    consultationsTotal: number;
    consultations15d: number;
    freeAuditsTotal: number;
    freeAudits15d: number;
    contactMessagesTotal: number;
    contactMessages15d: number;
    portfolioProjectsTotal: number;
  };
}

interface ReportScheduleState {
  lastSentAtMs: number;
  nextSendAtMs: number;
  reportNumber: number;
}

interface FirebaseProjectMeta {
  projectId: string;
  databaseId: string;
}

interface ServiceAccountCreds {
  client_email: string;
  private_key: string;
  project_id?: string;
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

function formatCurrencyTotals(totals: CurrencyTotals): string {
  const parts: string[] = [];
  const fmt = (code: keyof CurrencyTotals, symbol: string, val: number) => {
    const rounded = Math.round(val * 100) / 100;
    const text = rounded.toLocaleString('en-US', {
      minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
      maximumFractionDigits: 2,
    });
    return `${symbol}${text} ${code}`;
  };
  if (totals.USD > 0) parts.push(fmt('USD', '$', totals.USD));
  if (totals.BDT > 0) parts.push(fmt('BDT', '৳', totals.BDT));
  if (totals.EUR > 0) parts.push(fmt('EUR', '€', totals.EUR));
  if (totals.GBP > 0) parts.push(fmt('GBP', '£', totals.GBP));
  return parts.length > 0 ? parts.join(' · ') : '$0';
}

function formatShortDate(isoOrMs: string | number): string {
  const date = new Date(isoOrMs);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'Asia/Dhaka',
  });
}

function safeNum(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function sanitizeTotals(raw: unknown): CurrencyTotals {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    USD: safeNum(obj.USD),
    BDT: safeNum(obj.BDT),
    EUR: safeNum(obj.EUR),
    GBP: safeNum(obj.GBP),
  };
}

function loadFirebaseProjectMeta(): FirebaseProjectMeta {
  const envProj = process.env.VITE_FIREBASE_PROJECT_ID?.trim() || process.env.FIREBASE_PROJECT_ID?.trim();
  const envDb = process.env.VITE_FIREBASE_DATABASE_ID?.trim() || process.env.FIREBASE_DATABASE_ID?.trim();
  if (envProj && envDb) {
    return { projectId: envProj, databaseId: envDb };
  }
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
      projectId?: string;
      firestoreDatabaseId?: string;
    };
    return {
      projectId: envProj || parsed.projectId || '',
      databaseId: envDb || parsed.firestoreDatabaseId || '(default)',
    };
  } catch {
    return { projectId: envProj || '', databaseId: envDb || '(default)' };
  }
}

function parseServiceAccount(): ServiceAccountCreds | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) return null;
  try {
    const decoded = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
    const parsed = JSON.parse(decoded) as Partial<ServiceAccountCreds>;
    if (!parsed.client_email || !parsed.private_key) return null;
    return {
      client_email: parsed.client_email,
      private_key: parsed.private_key.replace(/\\n/g, '\n'),
      project_id: parsed.project_id,
    };
  } catch (err) {
    console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON:', err);
    return null;
  }
}

function base64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/g, '');
}

async function getGoogleAccessToken(creds: ServiceAccountCreds): Promise<string | null> {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claimSet = base64Url(
    JSON.stringify({
      iss: creds.client_email,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: 'https://oauth2.googleapis.com/token',
      exp: nowSec + 3600,
      iat: nowSec,
    })
  );
  const signingInput = `${header}.${claimSet}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = base64Url(signer.sign(creds.private_key));
  const assertion = `${signingInput}.${signature}`;

  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    console.error('Google OAuth2 token exchange failed:', resp.status, errText);
    return null;
  }
  const data = (await resp.json()) as { access_token?: string };
  return data.access_token || null;
}

type FirestoreRestValue =
  | { stringValue?: string }
  | { integerValue?: string }
  | { doubleValue?: number }
  | { booleanValue?: boolean }
  | { timestampValue?: string }
  | { nullValue?: null };

interface FirestoreRestDoc {
  name?: string;
  fields?: Record<string, FirestoreRestValue>;
  createTime?: string;
  updateTime?: string;
}

function readRestField(doc: FirestoreRestDoc | undefined, key: string): unknown {
  const val = doc?.fields?.[key];
  if (!val) return undefined;
  if ('stringValue' in val && val.stringValue !== undefined) return val.stringValue;
  if ('integerValue' in val && val.integerValue !== undefined) return Number(val.integerValue);
  if ('doubleValue' in val && val.doubleValue !== undefined) return val.doubleValue;
  if ('booleanValue' in val && val.booleanValue !== undefined) return val.booleanValue;
  if ('timestampValue' in val && val.timestampValue !== undefined) return val.timestampValue;
  return undefined;
}

function readDocTimeMs(doc: FirestoreRestDoc, ...keys: string[]): number {
  for (const key of keys) {
    const raw = readRestField(doc, key);
    if (typeof raw === 'string' || typeof raw === 'number') {
      const ms = new Date(raw).getTime();
      if (Number.isFinite(ms)) return ms;
    }
  }
  if (doc.createTime) {
    const ms = new Date(doc.createTime).getTime();
    if (Number.isFinite(ms)) return ms;
  }
  return 0;
}

async function listFirestoreCollection(
  meta: FirebaseProjectMeta,
  accessToken: string,
  collectionId: string,
  maxDocs = 1000
): Promise<FirestoreRestDoc[]> {
  const base = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(meta.projectId)}/databases/${encodeURIComponent(meta.databaseId)}/documents/${encodeURIComponent(collectionId)}`;
  const docs: FirestoreRestDoc[] = [];
  let pageToken = '';

  while (docs.length < maxDocs) {
    const url = `${base}?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`;
    const resp = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!resp.ok) {
      if (resp.status === 404) return docs;
      console.error(`Firestore REST list failed for ${collectionId}:`, resp.status);
      return docs;
    }
    const data = (await resp.json()) as { documents?: FirestoreRestDoc[]; nextPageToken?: string };
    if (Array.isArray(data.documents)) {
      docs.push(...data.documents);
    }
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }
  return docs;
}

async function readScheduleState(
  meta: FirebaseProjectMeta,
  accessToken: string
): Promise<ReportScheduleState | null> {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(meta.projectId)}/databases/${encodeURIComponent(meta.databaseId)}/documents/${STATE_DOC_PATH}`;
  const resp = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!resp.ok) return null;
  const doc = (await resp.json()) as FirestoreRestDoc;
  const lastSentAtMs = safeNum(readRestField(doc, 'lastSentAtMs'));
  const nextSendAtMs = safeNum(readRestField(doc, 'nextSendAtMs'));
  const reportNumber = Math.max(0, Math.floor(safeNum(readRestField(doc, 'reportNumber'))));
  if (!lastSentAtMs && !nextSendAtMs) return null;
  return { lastSentAtMs, nextSendAtMs, reportNumber };
}

async function writeScheduleState(
  meta: FirebaseProjectMeta,
  accessToken: string,
  state: ReportScheduleState
): Promise<void> {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(meta.projectId)}/databases/${encodeURIComponent(meta.databaseId)}/documents/${STATE_DOC_PATH}`;
  await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: {
        lastSentAtMs: { integerValue: String(Math.floor(state.lastSentAtMs)) },
        nextSendAtMs: { integerValue: String(Math.floor(state.nextSendAtMs)) },
        reportNumber: { integerValue: String(Math.floor(state.reportNumber)) },
        lastSentAtIso: { stringValue: new Date(state.lastSentAtMs).toISOString() },
        nextSendAtIso: { stringValue: new Date(state.nextSendAtMs).toISOString() },
        recipient: { stringValue: EXECUTIVE_RECIPIENT_EMAIL },
      },
    }),
  }).catch((err) => console.error('Failed to update executive_summary_state:', err));
}

async function aggregateLiveFirestoreMetrics(
  meta: FirebaseProjectMeta,
  accessToken: string,
  reportNumber: number,
  periodStartMs: number,
  periodEndMs: number
): Promise<ExecutiveSummaryMetrics> {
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
    listFirestoreCollection(meta, accessToken, 'portal_projects'),
    listFirestoreCollection(meta, accessToken, 'affiliates'),
    listFirestoreCollection(meta, accessToken, 'affiliateReferrals'),
    listFirestoreCollection(meta, accessToken, 'affiliateCommissions'),
    listFirestoreCollection(meta, accessToken, 'affiliatePayouts'),
    listFirestoreCollection(meta, accessToken, 'employees'),
    listFirestoreCollection(meta, accessToken, 'salaries'),
    listFirestoreCollection(meta, accessToken, 'payments'),
    listFirestoreCollection(meta, accessToken, 'job_applications'),
    listFirestoreCollection(meta, accessToken, 'consultations'),
    listFirestoreCollection(meta, accessToken, 'free_audits'),
    listFirestoreCollection(meta, accessToken, 'contact_messages'),
    listFirestoreCollection(meta, accessToken, 'projects'),
  ]);

  const inWindow = (doc: FirestoreRestDoc, ...keys: string[]) => {
    const ms = readDocTimeMs(doc, ...keys);
    return ms >= periodStartMs && ms <= periodEndMs;
  };

  // Sales & Client Projects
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

  for (const doc of portalProjects) {
    const status = String(readRestField(doc, 'status') || '');
    const payStatus = String(readRestField(doc, 'paymentStatus') || '');
    const currency = readRestField(doc, 'dealCurrency');
    const amount = readRestField(doc, 'dealAmount');
    const approvedComm = readRestField(doc, 'approvedCommission');

    if (inWindow(doc, 'createdAt', 'submittedAt')) newDeals15d++;
    if (status !== 'Draft' && status !== 'Rejected') {
      addCurrency(dealVolumeByCurrency, currency, amount);
    }
    if (status === 'Approved' || status === 'Completed') {
      approvedOrCompletedDeals++;
      addCurrency(approvedRevenueByCurrency, currency, amount);
      addCurrency(employeeCommissionApprovedByCurrency, currency, approvedComm);
    }
    if (status === 'Completed') completedDeals++;
    if (status === 'Submitted' || status === 'Under Review' || status === 'Revision Required') {
      pendingReviewDeals++;
    }
    if (payStatus === 'Paid') paidDeals++;
    else if (payStatus === 'Partial') partialDeals++;
    else if (status !== 'Draft' && status !== 'Rejected') unpaidDeals++;
  }

  // Affiliate Program
  let activeAffiliates = 0;
  let newAffiliates15d = 0;
  for (const doc of affiliates) {
    if (String(readRestField(doc, 'status') || '') === 'active') activeAffiliates++;
    if (inWindow(doc, 'createdAt')) newAffiliates15d++;
  }

  let newReferrals15d = 0;
  let pendingReferrals = 0;
  let approvedReferrals = 0;
  let completedReferrals = 0;
  let rejectedReferrals = 0;
  for (const doc of referrals) {
    const st = String(readRestField(doc, 'status') || '');
    const stage = String(readRestField(doc, 'projectStage') || '');
    if (inWindow(doc, 'createdAt')) newReferrals15d++;
    if (st === 'Pending Review') pendingReferrals++;
    else if (st === 'Approved') approvedReferrals++;
    else if (st === 'Rejected') rejectedReferrals++;
    if (stage === 'Work Completed') completedReferrals++;
  }

  const commissionsCreditedByCurrency = emptyTotals();
  for (const doc of affCommissions) {
    addCurrency(commissionsCreditedByCurrency, readRestField(doc, 'currency'), readRestField(doc, 'amount'));
  }

  const payoutsPaidByCurrency = emptyTotals();
  const payoutsPendingByCurrency = emptyTotals();
  for (const doc of affPayouts) {
    const st = String(readRestField(doc, 'status') || '');
    if (st === 'Paid') {
      addCurrency(payoutsPaidByCurrency, readRestField(doc, 'currency'), readRestField(doc, 'amount'));
    } else if (st !== 'Failed') {
      addCurrency(payoutsPendingByCurrency, readRestField(doc, 'currency'), readRestField(doc, 'amount'));
    }
  }

  // Team & Payroll
  let activeEmployees = 0;
  let pendingAuthEmployees = 0;
  let totalEmployees = 0;
  for (const doc of employees) {
    const st = String(readRestField(doc, 'status') || '');
    if (st === 'archived') continue;
    totalEmployees++;
    if (st === 'active') activeEmployees++;
    else if (st === 'pending_auth') pendingAuthEmployees++;
  }

  const payrollNetPayableByCurrency = emptyTotals();
  const payrollPaidByCurrency = emptyTotals();
  const payrollOutstandingByCurrency = emptyTotals();
  for (const doc of salaries) {
    const cur = readRestField(doc, 'currency');
    const net = safeNum(readRestField(doc, 'netPayable'));
    const paid = safeNum(readRestField(doc, 'paidAmount'));
    addCurrency(payrollNetPayableByCurrency, cur, net);
    addCurrency(payrollPaidByCurrency, cur, paid);
    addCurrency(payrollOutstandingByCurrency, cur, Math.max(0, net - paid));
  }

  const directPayments15dByCurrency = emptyTotals();
  for (const doc of payments) {
    if (inWindow(doc, 'createdAt', 'paidAt')) {
      addCurrency(directPayments15dByCurrency, readRestField(doc, 'currency'), readRestField(doc, 'amount'));
    }
  }

  // Hiring Pipeline
  let newApplications15d = 0;
  let pendingApplications = 0;
  let underReviewApplications = 0;
  let acceptedApplications = 0;
  let rejectedApplications = 0;
  for (const doc of applications) {
    const st = String(readRestField(doc, 'status') || '');
    if (inWindow(doc, 'createdAt')) newApplications15d++;
    if (st === 'Pending') pendingApplications++;
    else if (st === 'Under Review') underReviewApplications++;
    else if (st === 'Accepted') acceptedApplications++;
    else if (st === 'Rejected') rejectedApplications++;
  }

  // Website Leads & Portfolio
  const consultations15d = consultations.filter((d) => inWindow(d, 'createdAt')).length;
  const freeAudits15d = audits.filter((d) => inWindow(d, 'createdAt')).length;
  const contactMessages15d = messages.filter((d) => inWindow(d, 'createdAt')).length;

  return {
    generatedAtIso: new Date(periodEndMs).toISOString(),
    periodStartIso: new Date(periodStartMs).toISOString(),
    periodEndIso: new Date(periodEndMs).toISOString(),
    reportNumber,
    dataSource: 'firestore_live',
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
}

function renderSectionTable(title: string, badge: string, rows: Array<[string, string]>): string {
  const trs = rows
    .map(
      ([label, value], i) => `
      <tr>
        <td style="padding:10px 14px;border-bottom:${i === rows.length - 1 ? 'none' : '1px solid #E2E8F0'};font-size:13px;color:#475569;font-weight:600;width:54%;vertical-align:top;">
          ${escapeHtml(label)}
        </td>
        <td align="right" style="padding:10px 14px;border-bottom:${i === rows.length - 1 ? 'none' : '1px solid #E2E8F0'};font-size:13px;color:#0F172A;font-weight:700;vertical-align:top;">
          ${escapeHtml(value)}
        </td>
      </tr>`
    )
    .join('');

  return `
    <tr>
      <td style="padding:18px 28px 0;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:8px;">
          <tr>
            <td style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#0F172A;">
              ${escapeHtml(title)}
            </td>
            <td align="right" style="font-size:10px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#0284C7;">
              ${escapeHtml(badge)}
            </td>
          </tr>
        </table>
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;border-collapse:separate;border-spacing:0;overflow:hidden;">
          ${trs}
        </table>
      </td>
    </tr>`;
}

function buildExecutiveSummaryHtml(m: ExecutiveSummaryMetrics, nextSendMs: number): string {
  const periodLabel = `${formatShortDate(m.periodStartIso)} – ${formatShortDate(m.periodEndIso)}`;
  const nextDateLabel = formatShortDate(nextSendMs);
  const generatedLabel = new Date(m.generatedAtIso).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Dhaka',
  });

  const kpiCards = [
    {
      label: 'Approved Revenue',
      value: formatCurrencyTotals(m.sales.approvedRevenueByCurrency),
      sub: `${m.sales.approvedOrCompletedDeals} approved/completed deals`,
    },
    {
      label: 'Affiliate Referrals',
      value: `${m.affiliates.totalReferrals} total`,
      sub: `+${m.affiliates.newReferrals15d} in last 15 days`,
    },
    {
      label: 'Website Inquiries',
      value: `${m.website.totalLeads} total`,
      sub: `+${m.website.newLeads15d} in last 15 days`,
    },
    {
      label: 'Active Team & Partners',
      value: `${m.team.activeEmployees} staff · ${m.affiliates.activeAffiliates} affiliates`,
      sub: `+${m.affiliates.newAffiliates15d} new affiliates (15d)`,
    },
  ];

  const kpiGridHtml = `
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
      <tr>
        <td width="50%" valign="top" style="padding:0 6px 12px 0;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#0F172A;border-radius:14px;padding:16px 18px;">
            <tr><td>
              <p style="margin:0 0 6px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#94A3B8;">${escapeHtml(kpiCards[0].label)}</p>
              <p style="margin:0;font-size:17px;font-weight:800;color:#CEFB3D;line-height:1.25;">${escapeHtml(kpiCards[0].value)}</p>
              <p style="margin:5px 0 0;font-size:11px;color:#CBD5E1;">${escapeHtml(kpiCards[0].sub)}</p>
            </td></tr>
          </table>
        </td>
        <td width="50%" valign="top" style="padding:0 0 12px 6px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#F0F9FF;border:1px solid #BAE6FD;border-radius:14px;padding:16px 18px;">
            <tr><td>
              <p style="margin:0 0 6px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#0369A1;">${escapeHtml(kpiCards[1].label)}</p>
              <p style="margin:0;font-size:17px;font-weight:800;color:#0F172A;line-height:1.25;">${escapeHtml(kpiCards[1].value)}</p>
              <p style="margin:5px 0 0;font-size:11px;color:#475569;">${escapeHtml(kpiCards[1].sub)}</p>
            </td></tr>
          </table>
        </td>
      </tr>
      <tr>
        <td width="50%" valign="top" style="padding:0 6px 0 0;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#F0F9FF;border:1px solid #BAE6FD;border-radius:14px;padding:16px 18px;">
            <tr><td>
              <p style="margin:0 0 6px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#0369A1;">${escapeHtml(kpiCards[2].label)}</p>
              <p style="margin:0;font-size:17px;font-weight:800;color:#0F172A;line-height:1.25;">${escapeHtml(kpiCards[2].value)}</p>
              <p style="margin:5px 0 0;font-size:11px;color:#475569;">${escapeHtml(kpiCards[2].sub)}</p>
            </td></tr>
          </table>
        </td>
        <td width="50%" valign="top" style="padding:0 0 0 6px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:16px 18px;">
            <tr><td>
              <p style="margin:0 0 6px;font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#475569;">${escapeHtml(kpiCards[3].label)}</p>
              <p style="margin:0;font-size:15px;font-weight:800;color:#0F172A;line-height:1.3;">${escapeHtml(kpiCards[3].value)}</p>
              <p style="margin:5px 0 0;font-size:11px;color:#475569;">${escapeHtml(kpiCards[3].sub)}</p>
            </td></tr>
          </table>
        </td>
      </tr>
    </table>`;

  const salesSection = renderSectionTable('1. Client Sales & Revenue', 'Portal Deals', [
    ['Total Deals Recorded', `${m.sales.totalDeals} (+${m.sales.newDeals15d} last 15d)`],
    ['Reported Deal Volume (excl. Draft/Rejected)', formatCurrencyTotals(m.sales.dealVolumeByCurrency)],
    ['Approved & Completed Revenue', formatCurrencyTotals(m.sales.approvedRevenueByCurrency)],
    ['Completed Projects', String(m.sales.completedDeals)],
    ['Pending Review / Revision', String(m.sales.pendingReviewDeals)],
    ['Invoice Status (Paid / Partial / Unpaid)', `${m.sales.paidDeals} / ${m.sales.partialDeals} / ${m.sales.unpaidDeals}`],
    ['Employee Commissions Approved', formatCurrencyTotals(m.sales.employeeCommissionApprovedByCurrency)],
  ]);

  const affiliateSection = renderSectionTable('2. Affiliate Program Performance', 'Partner Network', [
    ['Registered Affiliates (Active / Total)', `${m.affiliates.activeAffiliates} / ${m.affiliates.totalAffiliates} (+${m.affiliates.newAffiliates15d} last 15d)`],
    ['Total Referrals Submitted', `${m.affiliates.totalReferrals} (+${m.affiliates.newReferrals15d} last 15d)`],
    ['Referral Pipeline (Pending / Approved / Completed / Rejected)', `${m.affiliates.pendingReferrals} / ${m.affiliates.approvedReferrals} / ${m.affiliates.completedReferrals} / ${m.affiliates.rejectedReferrals}`],
    ['Total Affiliate Commissions Credited', formatCurrencyTotals(m.affiliates.commissionsCreditedByCurrency)],
    ['Affiliate Payouts Completed', formatCurrencyTotals(m.affiliates.payoutsPaidByCurrency)],
    ['Affiliate Payouts Pending / Unpaid', formatCurrencyTotals(m.affiliates.payoutsPendingByCurrency)],
  ]);

  const teamSection = renderSectionTable('3. Workforce, Payroll & Hiring', 'Operations', [
    ['Team Members (Active / Pending Login / Total)', `${m.team.activeEmployees} / ${m.team.pendingAuthEmployees} / ${m.team.totalEmployees}`],
    ['Payroll Net Payable (All Cycles)', formatCurrencyTotals(m.team.payrollNetPayableByCurrency)],
    ['Payroll Paid', formatCurrencyTotals(m.team.payrollPaidByCurrency)],
    ['Payroll Outstanding Balance', formatCurrencyTotals(m.team.payrollOutstandingByCurrency)],
    ['Direct Payments Recorded (Last 15 Days)', formatCurrencyTotals(m.team.directPayments15dByCurrency)],
    ['Job Applications (Last 15d / Total)', `+${m.hiring.newApplications15d} / ${m.hiring.totalApplications}`],
    ['Hiring Queue (Pending / Review / Accepted / Rejected)', `${m.hiring.pendingApplications} / ${m.hiring.underReviewApplications} / ${m.hiring.acceptedApplications} / ${m.hiring.rejectedApplications}`],
  ]);

  const websiteSection = renderSectionTable('4. Website Inquiries & Showcase', 'Inbound Growth', [
    ['Total Inbound Leads (Last 15d / All-Time)', `+${m.website.newLeads15d} / ${m.website.totalLeads}`],
    ['Consultation Bookings (15d / Total)', `+${m.website.consultations15d} / ${m.website.consultationsTotal}`],
    ['Free AI Audit Requests (15d / Total)', `+${m.website.freeAudits15d} / ${m.website.freeAuditsTotal}`],
    ['General Contact Messages (15d / Total)', `+${m.website.contactMessages15d} / ${m.website.contactMessagesTotal}`],
    ['Published Portfolio Projects', String(m.website.portfolioProjectsTotal)],
  ]);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>Floraxen Labs — 15-Day Executive Business Summary</title>
</head>
<body style="margin:0;padding:0;background-color:#EEF4FA;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#EEF4FA;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;background-color:#FFFFFF;border:1px solid #DBE4EF;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(15,23,42,0.08);">
          <!-- EXECUTIVE MASTHEAD -->
          <tr>
            <td style="background:linear-gradient(135deg,#0B1120 0%,#075985 68%,#0284C7 100%);padding:28px 28px 26px;color:#FFFFFF;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:20px;">
                <tr>
                  <td width="46" valign="middle" style="padding-right:12px;">
                    <div style="width:44px;height:44px;background:#FFFFFF;border-radius:12px;padding:6px;box-sizing:border-box;">
                      <img src="${FLORAXEN_LOGO_URL}" alt="Floraxen Labs Logo" width="32" height="32" style="display:block;width:32px;height:32px;border:0;outline:none;text-decoration:none;" />
                    </div>
                  </td>
                  <td valign="middle">
                    <span style="display:block;font-size:16px;font-weight:900;letter-spacing:0.12em;color:#FFFFFF;line-height:1.1;">FLORAXEN</span>
                    <span style="display:block;font-size:9px;font-weight:700;letter-spacing:0.34em;color:#CEFB3D;line-height:1.3;">LABS</span>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.22);border-radius:999px;padding:5px 12px;font-size:10px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#E0F2FE;">
                      Cycle #${m.reportNumber}
                    </span>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 6px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#CEFB3D;">
                15-Day Executive Business Summary
              </p>
              <h1 style="margin:0;font-size:24px;line-height:1.25;font-weight:800;color:#FFFFFF;">
                Company Performance Briefing
              </h1>
              <p style="margin:8px 0 0;font-size:13px;line-height:1.5;color:#CBE7FA;">
                Prepared for <strong style="color:#FFFFFF;">Nihab Al Mahjabin</strong> (Founder &amp; CEO) &nbsp;·&nbsp; Reporting Window: <strong style="color:#FFFFFF;">${escapeHtml(periodLabel)}</strong>
              </p>
            </td>
          </tr>

          <!-- KPI SNAPSHOT -->
          <tr>
            <td style="padding:24px 28px 6px;">
              <p style="margin:0 0 12px;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#0284C7;">
                Key Performance Snapshot
              </p>
              ${kpiGridHtml}
            </td>
          </tr>

          <!-- DETAILED BREAKDOWN SECTIONS -->
          ${salesSection}
          ${affiliateSection}
          ${teamSection}
          ${websiteSection}

          <!-- NOTE ON CLICK TRACKING ACCURACY -->
          <tr>
            <td style="padding:16px 28px 0;">
              <p style="margin:0;font-size:11px;line-height:1.55;color:#64748B;">
                <strong style="color:#334155;">Data Scope:</strong> All figures above are aggregated directly from live Floraxen Labs database records as of ${escapeHtml(generatedLabel)} (BST). Affiliate engagement is reported via verified referral submissions rather than unverified raw link clicks.
              </p>
            </td>
          </tr>

          <!-- SCHEDULE & PRIMARY ACTION -->
          <tr>
            <td style="padding:22px 28px 28px;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#F0F9FF;border:1px solid #BAE6FD;border-radius:14px;padding:16px 18px;margin-bottom:20px;">
                <tr>
                  <td valign="middle">
                    <p style="margin:0;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#0369A1;">Automatic Delivery Schedule</p>
                    <p style="margin:4px 0 0;font-size:13px;color:#0F172A;font-weight:600;">
                      Next bi-weekly executive report scheduled for <strong>${escapeHtml(nextDateLabel)}</strong> (09:00 BST).
                    </p>
                  </td>
                </tr>
              </table>

              <div style="text-align:center;">
                <a href="${WEBSITE_URL}/admin" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#CEFB3D;color:#0F172A;text-decoration:none;font-size:14px;font-weight:800;letter-spacing:0.02em;padding:14px 30px;border-radius:999px;border:1px solid #A3E635;">
                  Open Admin Dashboard
                </a>
                <p style="margin:10px 0 0;font-size:11px;color:#64748B;">
                  <a href="${WEBSITE_URL}/admin" target="_blank" rel="noopener noreferrer" style="color:#0284C7;text-decoration:underline;">${WEBSITE_URL}/admin</a>
                </p>
              </div>
            </td>
          </tr>

          <!-- CORPORATE FOOTER -->
          <tr>
            <td style="background-color:#0B1120;padding:20px 28px;text-align:center;">
              <p style="margin:0;font-size:12px;font-weight:800;letter-spacing:0.08em;color:#FFFFFF;">FLORAXEN LABS</p>
              <p style="margin:5px 0 0;font-size:11px;color:#94A3B8;">
                Confidential Executive Briefing &nbsp;·&nbsp; Delivered automatically every 15 days from ${OFFICIAL_EMAIL}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
}

function buildExecutiveSummaryText(m: ExecutiveSummaryMetrics, nextSendMs: number): string {
  const periodLabel = `${formatShortDate(m.periodStartIso)} – ${formatShortDate(m.periodEndIso)}`;
  return [
    'FLORAXEN LABS — 15-DAY EXECUTIVE BUSINESS SUMMARY',
    `Cycle #${m.reportNumber} | Period: ${periodLabel}`,
    'Prepared for: Nihab Al Mahjabin (Founder & CEO)',
    '====================================================',
    '',
    '1. CLIENT SALES & REVENUE',
    `Total Deals: ${m.sales.totalDeals} (+${m.sales.newDeals15d} last 15d)`,
    `Deal Volume: ${formatCurrencyTotals(m.sales.dealVolumeByCurrency)}`,
    `Approved/Completed Revenue: ${formatCurrencyTotals(m.sales.approvedRevenueByCurrency)}`,
    `Completed: ${m.sales.completedDeals} | Pending Review: ${m.sales.pendingReviewDeals}`,
    `Invoice Status (Paid/Partial/Unpaid): ${m.sales.paidDeals}/${m.sales.partialDeals}/${m.sales.unpaidDeals}`,
    `Employee Commissions Approved: ${formatCurrencyTotals(m.sales.employeeCommissionApprovedByCurrency)}`,
    '',
    '2. AFFILIATE PROGRAM',
    `Affiliates (Active/Total): ${m.affiliates.activeAffiliates}/${m.affiliates.totalAffiliates} (+${m.affiliates.newAffiliates15d} last 15d)`,
    `Referrals: ${m.affiliates.totalReferrals} (+${m.affiliates.newReferrals15d} last 15d)`,
    `Pipeline (Pending/Approved/Completed/Rejected): ${m.affiliates.pendingReferrals}/${m.affiliates.approvedReferrals}/${m.affiliates.completedReferrals}/${m.affiliates.rejectedReferrals}`,
    `Commissions Credited: ${formatCurrencyTotals(m.affiliates.commissionsCreditedByCurrency)}`,
    `Payouts Paid: ${formatCurrencyTotals(m.affiliates.payoutsPaidByCurrency)}`,
    `Payouts Pending: ${formatCurrencyTotals(m.affiliates.payoutsPendingByCurrency)}`,
    '',
    '3. WORKFORCE, PAYROLL & HIRING',
    `Team (Active/Pending/Total): ${m.team.activeEmployees}/${m.team.pendingAuthEmployees}/${m.team.totalEmployees}`,
    `Payroll Net Payable: ${formatCurrencyTotals(m.team.payrollNetPayableByCurrency)}`,
    `Payroll Paid: ${formatCurrencyTotals(m.team.payrollPaidByCurrency)}`,
    `Payroll Outstanding: ${formatCurrencyTotals(m.team.payrollOutstandingByCurrency)}`,
    `Direct Payments (15d): ${formatCurrencyTotals(m.team.directPayments15dByCurrency)}`,
    `Job Applications: +${m.hiring.newApplications15d} (15d) / ${m.hiring.totalApplications} total`,
    `Queue (Pending/Review/Accepted/Rejected): ${m.hiring.pendingApplications}/${m.hiring.underReviewApplications}/${m.hiring.acceptedApplications}/${m.hiring.rejectedApplications}`,
    '',
    '4. WEBSITE INQUIRIES & SHOWCASE',
    `Inbound Leads: +${m.website.newLeads15d} (15d) / ${m.website.totalLeads} total`,
    `Consultations: +${m.website.consultations15d}/${m.website.consultationsTotal} | AI Audits: +${m.website.freeAudits15d}/${m.website.freeAuditsTotal} | Contact: +${m.website.contactMessages15d}/${m.website.contactMessagesTotal}`,
    `Portfolio Projects Published: ${m.website.portfolioProjectsTotal}`,
    '',
    `Next Automatic Report: ${formatShortDate(nextSendMs)} (09:00 BST)`,
    `Open Admin Dashboard: ${WEBSITE_URL}/admin`,
    '',
    `— Floraxen Labs (${OFFICIAL_EMAIL})`,
  ].join('\n');
}

function sanitizeIncomingAdminMetrics(raw: unknown, reportNumber: number): ExecutiveSummaryMetrics | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const src = raw as Record<string, Record<string, unknown>>;
  const nowMs = Date.now();
  const startMs = nowMs - REPORT_INTERVAL_MS;
  const s = src.sales || {};
  const a = src.affiliates || {};
  const t = src.team || {};
  const h = src.hiring || {};
  const w = src.website || {};

  return {
    generatedAtIso: new Date(nowMs).toISOString(),
    periodStartIso: new Date(startMs).toISOString(),
    periodEndIso: new Date(nowMs).toISOString(),
    reportNumber,
    dataSource: 'admin_session',
    sales: {
      totalDeals: safeNum(s.totalDeals),
      newDeals15d: safeNum(s.newDeals15d),
      approvedOrCompletedDeals: safeNum(s.approvedOrCompletedDeals),
      completedDeals: safeNum(s.completedDeals),
      pendingReviewDeals: safeNum(s.pendingReviewDeals),
      paidDeals: safeNum(s.paidDeals),
      partialDeals: safeNum(s.partialDeals),
      unpaidDeals: safeNum(s.unpaidDeals),
      dealVolumeByCurrency: sanitizeTotals(s.dealVolumeByCurrency),
      approvedRevenueByCurrency: sanitizeTotals(s.approvedRevenueByCurrency),
      employeeCommissionApprovedByCurrency: sanitizeTotals(s.employeeCommissionApprovedByCurrency),
    },
    affiliates: {
      totalAffiliates: safeNum(a.totalAffiliates),
      activeAffiliates: safeNum(a.activeAffiliates),
      newAffiliates15d: safeNum(a.newAffiliates15d),
      totalReferrals: safeNum(a.totalReferrals),
      newReferrals15d: safeNum(a.newReferrals15d),
      pendingReferrals: safeNum(a.pendingReferrals),
      approvedReferrals: safeNum(a.approvedReferrals),
      completedReferrals: safeNum(a.completedReferrals),
      rejectedReferrals: safeNum(a.rejectedReferrals),
      commissionsCreditedByCurrency: sanitizeTotals(a.commissionsCreditedByCurrency),
      payoutsPaidByCurrency: sanitizeTotals(a.payoutsPaidByCurrency),
      payoutsPendingByCurrency: sanitizeTotals(a.payoutsPendingByCurrency),
    },
    team: {
      totalEmployees: safeNum(t.totalEmployees),
      activeEmployees: safeNum(t.activeEmployees),
      pendingAuthEmployees: safeNum(t.pendingAuthEmployees),
      payrollNetPayableByCurrency: sanitizeTotals(t.payrollNetPayableByCurrency),
      payrollPaidByCurrency: sanitizeTotals(t.payrollPaidByCurrency),
      payrollOutstandingByCurrency: sanitizeTotals(t.payrollOutstandingByCurrency),
      directPayments15dByCurrency: sanitizeTotals(t.directPayments15dByCurrency),
    },
    hiring: {
      totalApplications: safeNum(h.totalApplications),
      newApplications15d: safeNum(h.newApplications15d),
      pendingApplications: safeNum(h.pendingApplications),
      underReviewApplications: safeNum(h.underReviewApplications),
      acceptedApplications: safeNum(h.acceptedApplications),
      rejectedApplications: safeNum(h.rejectedApplications),
    },
    website: {
      totalLeads: safeNum(w.totalLeads),
      newLeads15d: safeNum(w.newLeads15d),
      consultationsTotal: safeNum(w.consultationsTotal),
      consultations15d: safeNum(w.consultations15d),
      freeAuditsTotal: safeNum(w.freeAuditsTotal),
      freeAudits15d: safeNum(w.freeAudits15d),
      contactMessagesTotal: safeNum(w.contactMessagesTotal),
      contactMessages15d: safeNum(w.contactMessages15d),
      portfolioProjectsTotal: safeNum(w.portfolioProjectsTotal),
    },
  };
}

export async function handleScheduledExecutiveSummary(
  authHeader: string | undefined,
  force = false
): Promise<{ statusCode: number; body: Record<string, unknown> }> {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const isCronAuthorized = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);

  let isAdminAuthorized = false;
  if (!isCronAuthorized && authHeader?.startsWith('Bearer ')) {
    const admin = await verifyFirebaseIdToken(authHeader);
    isAdminAuthorized = Boolean(admin && admin.emailVerified && ALLOWED_ADMIN_EMAILS.has(admin.email));
  }

  if (!isCronAuthorized && !isAdminAuthorized) {
    return {
      statusCode: 401,
      body: { ok: false, error: 'Unauthorized. Valid CRON_SECRET or admin sign-in required.' },
    };
  }

  const creds = parseServiceAccount();
  if (!creds) {
    return {
      statusCode: 200,
      body: {
        ok: false,
        sent: false,
        reason: 'missing_service_account',
        error:
          'FIREBASE_SERVICE_ACCOUNT_JSON is not configured in server environment variables. Add it in Vercel to enable fully unattended 15-day Firestore reports.',
      },
    };
  }

  const meta = loadFirebaseProjectMeta();
  if (!meta.projectId) {
    return {
      statusCode: 500,
      body: { ok: false, sent: false, error: 'Firebase project ID is missing.' },
    };
  }

  const accessToken = await getGoogleAccessToken(creds);
  if (!accessToken) {
    return {
      statusCode: 502,
      body: { ok: false, sent: false, error: 'Could not authenticate with Google Firestore REST API.' },
    };
  }

  const nowMs = Date.now();
  const state = await readScheduleState(meta, accessToken);

  if (!force && state && nowMs < state.nextSendAtMs) {
    const daysRemaining = Math.ceil((state.nextSendAtMs - nowMs) / (24 * 60 * 60 * 1000));
    return {
      statusCode: 200,
      body: {
        ok: true,
        sent: false,
        skipped: true,
        reason: 'not_due_yet',
        reportNumber: state.reportNumber,
        nextSendAt: new Date(state.nextSendAtMs).toISOString(),
        daysRemaining,
      },
    };
  }

  const nextReportNumber = (state?.reportNumber ?? 0) + 1;
  const periodStartMs = state?.lastSentAtMs || nowMs - REPORT_INTERVAL_MS;
  const nextSendAtMs = nowMs + REPORT_INTERVAL_MS;

  const metrics = await aggregateLiveFirestoreMetrics(
    meta,
    accessToken,
    nextReportNumber,
    periodStartMs,
    nowMs
  );

  const html = buildExecutiveSummaryHtml(metrics, nextSendAtMs);
  const text = buildExecutiveSummaryText(metrics, nextSendAtMs);
  const periodLabel = `${formatShortDate(periodStartMs)} – ${formatShortDate(nowMs)}`;
  const mailResult = await deliverEmail({
    to: EXECUTIVE_RECIPIENT_EMAIL,
    replyTo: OFFICIAL_EMAIL,
    subject: `Floraxen Labs 15-Day Executive Summary (#${nextReportNumber}) · ${periodLabel}`,
    html,
    text,
  });

  if (mailResult.sent) {
    await writeScheduleState(meta, accessToken, {
      lastSentAtMs: nowMs,
      nextSendAtMs,
      reportNumber: nextReportNumber,
    });
  }

  return {
    statusCode: 200,
    body: {
      ok: true,
      sent: mailResult.sent,
      provider: mailResult.provider,
      reason: mailResult.reason,
      recipient: EXECUTIVE_RECIPIENT_EMAIL,
      reportNumber: nextReportNumber,
      nextSendAt: new Date(nextSendAtMs).toISOString(),
      error: mailResult.error,
    },
  };
}

export async function handleAdminExecutiveSummary(
  rawBody: unknown,
  authHeader: string | undefined
): Promise<{ statusCode: number; body: Record<string, unknown> }> {
  const verifiedAdmin = await verifyFirebaseIdToken(authHeader);
  if (!verifiedAdmin || !verifiedAdmin.emailVerified || !ALLOWED_ADMIN_EMAILS.has(verifiedAdmin.email)) {
    return {
      statusCode: 403,
      body: { ok: false, sent: false, reason: 'unauthorized', error: 'Authorized admin sign-in required.' },
    };
  }

  const nowMs = Date.now();
  const nextSendAtMs = nowMs + REPORT_INTERVAL_MS;
  const creds = parseServiceAccount();
  const meta = loadFirebaseProjectMeta();

  let metrics: ExecutiveSummaryMetrics | null = null;
  let accessToken: string | null = null;
  let reportNumber = 1;

  if (creds && meta.projectId) {
    accessToken = await getGoogleAccessToken(creds);
    if (accessToken) {
      const state = await readScheduleState(meta, accessToken);
      reportNumber = (state?.reportNumber ?? 0) + 1;
      const periodStartMs = state?.lastSentAtMs || nowMs - REPORT_INTERVAL_MS;
      metrics = await aggregateLiveFirestoreMetrics(meta, accessToken, reportNumber, periodStartMs, nowMs);
    }
  }

  if (!metrics) {
    const bodyObj = rawBody && typeof rawBody === 'object' ? (rawBody as Record<string, unknown>) : {};
    const requestedNum = Math.max(1, Math.floor(safeNum(bodyObj.reportNumber)) || 1);
    reportNumber = requestedNum;
    metrics = sanitizeIncomingAdminMetrics(bodyObj.metrics, reportNumber);
  }

  if (!metrics) {
    return {
      statusCode: 400,
      body: {
        ok: false,
        sent: false,
        reason: 'missing_metrics',
        error: 'Unable to collect live report data. Please refresh and try again.',
      },
    };
  }

  const html = buildExecutiveSummaryHtml(metrics, nextSendAtMs);
  const text = buildExecutiveSummaryText(metrics, nextSendAtMs);
  const periodLabel = `${formatShortDate(metrics.periodStartIso)} – ${formatShortDate(metrics.periodEndIso)}`;
  const mailResult = await deliverEmail({
    to: EXECUTIVE_RECIPIENT_EMAIL,
    replyTo: OFFICIAL_EMAIL,
    subject: `Floraxen Labs 15-Day Executive Summary (#${reportNumber}) · ${periodLabel}`,
    html,
    text,
  });

  if (mailResult.sent && accessToken && meta.projectId) {
    await writeScheduleState(meta, accessToken, {
      lastSentAtMs: nowMs,
      nextSendAtMs,
      reportNumber,
    });
  }

  return {
    statusCode: 200,
    body: {
      ok: true,
      sent: mailResult.sent,
      provider: mailResult.provider,
      reason: mailResult.reason,
      recipient: EXECUTIVE_RECIPIENT_EMAIL,
      reportNumber,
      nextSendAt: new Date(nextSendAtMs).toISOString(),
      automatedCronReady: Boolean(creds && process.env.CRON_SECRET?.trim()),
      dataSource: metrics.dataSource,
      error: mailResult.error,
      message: mailResult.sent
        ? `Executive Summary (#${reportNumber}) sent from ${OFFICIAL_EMAIL} to ${EXECUTIVE_RECIPIENT_EMAIL}.`
        : mailResult.error,
    },
  };
}
