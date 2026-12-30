import nodemailer from 'nodemailer';
import fs from 'node:fs';
import path from 'node:path';

export const OFFICIAL_EMAIL = 'floraxenlabs@gmail.com';
export const EXECUTIVE_RECIPIENT_EMAIL = 'nihabalmahjabin@gmail.com';
export const WEBSITE_URL = 'https://floraxen-labs.vercel.app';
export const FLORAXEN_LOGO_URL = `${WEBSITE_URL}/brand/floraxen-mark.png`;
export const PORTAL_LOGIN_URL = `${WEBSITE_URL}/employee/login`;
export const APPLY_STATUS_BASE_URL = `${WEBSITE_URL}/apply/form?track=`;

export const ALLOWED_ADMIN_EMAILS: ReadonlySet<string> = new Set([
  'floraxenlabs@gmail.com',
  'nihabalmahjabin@gmail.com',
]);

let cachedFirebaseApiKey: string | null = null;
function resolveFirebaseWebApiKey(explicitKey?: string): string {
  const fromEnv =
    explicitKey?.trim() ||
    process.env.FIREBASE_WEB_API_KEY?.trim() ||
    process.env.VITE_FIREBASE_API_KEY?.trim();
  if (fromEnv) return fromEnv;
  if (cachedFirebaseApiKey !== null) return cachedFirebaseApiKey;
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { apiKey?: string };
    cachedFirebaseApiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '';
  } catch {
    cachedFirebaseApiKey = '';
  }
  return cachedFirebaseApiKey;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_PUBLIC_EMAILS_PER_WINDOW = 6;
const MAX_AUTH_EMAILS_PER_WINDOW = 25;
const rateBuckets = new Map<string, number[]>();

export type LifecycleEmailEvent =
  | 'affiliate_welcome'
  | 'application_received'
  | 'employee_accepted'
  | 'employee_rejected'
  | 'founder_test_welcome'
  | 'crm_client_reply';

export interface NotifyEmailResponseBody {
  ok: boolean;
  sent: boolean;
  event?: LifecycleEmailEvent;
  provider?: 'gmail_smtp' | 'resend';
  reason?: 'delivered' | 'not_configured' | 'provider_error' | 'unauthorized' | 'invalid_request' | 'rate_limited';
  recipient?: string;
  messageId?: string;
  adminCopySent?: boolean;
  message?: string;
  error?: string;
}

export interface NotifyEmailServiceResult {
  statusCode: number;
  body: NotifyEmailResponseBody;
}

interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

function isRateLimited(bucketKey: string, limit: number): boolean {
  const now = Date.now();
  const existing = rateBuckets.get(bucketKey) ?? [];
  const active = existing.filter((ts) => now - ts < RATE_WINDOW_MS);

  if (active.length >= limit) {
    rateBuckets.set(bucketKey, active);
    return true;
  }

  active.push(now);
  rateBuckets.set(bucketKey, active);

  if (rateBuckets.size > 600) {
    for (const [k, timestamps] of rateBuckets.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (fresh.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, fresh);
    }
  }

  return false;
}

function cleanLine(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function cleanMultiline(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function cleanEmail(value: unknown): string {
  const cleaned = cleanLine(value, 200).toLowerCase();
  return EMAIL_REGEX.test(cleaned) ? cleaned : '';
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatReadableDate(raw?: string): string {
  const cleaned = cleanLine(raw, 40);
  if (cleaned) return cleaned;
  return new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export async function verifyFirebaseIdToken(
  authHeader: string | undefined,
  firebaseApiKey?: string
): Promise<VerifiedFirebaseUser | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length < 20 || idToken.length > 4096) {
    return null;
  }

  const key = resolveFirebaseWebApiKey(firebaseApiKey);
  if (!key) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
        signal: controller.signal,
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
      }>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user.email) return null;
    return {
      uid: user.localId,
      email: user.email.trim().toLowerCase(),
      emailVerified: Boolean(user.emailVerified),
    };
  } catch (err) {
    console.error('Firebase ID token verification failed:', err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

interface SmtpSendResult {
  sent: boolean;
  provider?: 'gmail_smtp' | 'resend';
  reason: 'delivered' | 'not_configured' | 'provider_error';
  messageId?: string;
  error?: string;
}

function isGmailConfigured(): { user: string; pass: string } | null {
  const user = (process.env.GMAIL_USER?.trim() || OFFICIAL_EMAIL).toLowerCase();
  const rawPass = process.env.GMAIL_APP_PASSWORD?.trim() || '';
  // Google displays App Passwords in 4 groups of 4 separated by spaces; strip spaces cleanly.
  const pass = rawPass.replace(/\s+/g, '');
  if (!user || !pass) return null;
  return { user, pass };
}

export async function deliverEmail(params: {
  to: string | string[];
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}): Promise<SmtpSendResult> {
  const safeSubject = cleanLine(params.subject, 220);
  const safeReplyTo = params.replyTo ? cleanEmail(params.replyTo) : undefined;
  const recipients = Array.isArray(params.to) ? params.to : [params.to];

  // Primary: Gmail SMTP with App Password (24/7 automatic from floraxenlabs@gmail.com)
  const gmail = isGmailConfigured();
  if (gmail) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmail.user,
          pass: gmail.pass,
        },
        connectionTimeout: 9000,
        greetingTimeout: 9000,
        socketTimeout: 12000,
      });
      const info = await transporter.sendMail({
        from: `Floraxen Labs <${gmail.user}>`,
        to: recipients.join(', '),
        ...(safeReplyTo ? { replyTo: safeReplyTo } : {}),
        subject: safeSubject,
        text: params.text,
        html: params.html,
      });
      return {
        sent: true,
        provider: 'gmail_smtp',
        reason: 'delivered',
        messageId: typeof info.messageId === 'string' ? info.messageId.slice(0, 200) : undefined,
      };
    } catch (err) {
      console.error('Gmail SMTP delivery error:', err);
      return {
        sent: false,
        provider: 'gmail_smtp',
        reason: 'provider_error',
        error: 'Gmail SMTP could not send the email. Verify GMAIL_APP_PASSWORD is valid.',
      };
    }
  }

  // Optional fallback if RESEND_API_KEY is configured and Gmail App Password isn't set yet
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const resendFrom =
    process.env.RESEND_FROM_EMAIL?.trim() || 'Floraxen Labs <onboarding@resend.dev>';
  if (resendApiKey) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: recipients,
          ...(safeReplyTo ? { reply_to: safeReplyTo } : {}),
          subject: safeSubject,
          html: params.html,
          text: params.text,
        }),
        signal: controller.signal,
      });
      if (resp.ok) {
        return {
          sent: true,
          provider: 'resend',
          reason: 'delivered',
        };
      }
      const errBody = await resp.text().catch(() => '');
      console.error('Resend fallback delivery error:', resp.status, errBody);
      return {
        sent: false,
        provider: 'resend',
        reason: 'provider_error',
        error: 'Fallback email provider returned an error.',
      };
    } catch (err) {
      console.error('Resend fallback request exception:', err);
      return {
        sent: false,
        provider: 'resend',
        reason: 'provider_error',
        error: 'Unable to reach fallback email provider.',
      };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    sent: false,
    reason: 'not_configured',
    error: 'GMAIL_APP_PASSWORD is not configured on the server yet.',
  };
}

/**
 * Shared branded Floraxen Labs email shell.
 * Strict order requested by user:
 *   1. Account / Application Details Table FIRST
 *   2. Welcome / Confirmation / Decision Note SECOND
 *   3. Prominent Action Button THIRD
 */
function buildBrandedEmailHtml(params: {
  eyebrow: string;
  headline: string;
  subline?: string;
  accentTone?: 'sky' | 'emerald' | 'slate';
  detailsTitle: string;
  rows: Array<[string, string]>;
  noteTitle: string;
  noteParagraphs: string[];
  ctaLabel: string;
  ctaUrl: string;
  ctaHelperText?: string;
  footerNote?: string;
}): string {
  const headerGradient =
    params.accentTone === 'emerald'
      ? 'linear-gradient(135deg,#065F46,#0284C7)'
      : params.accentTone === 'slate'
        ? 'linear-gradient(135deg,#0F172A,#0369A1)'
        : 'linear-gradient(135deg,#075985,#0284C7)';

  const rowsHtml = params.rows
    .map(
      ([label, value], idx) => `
        <tr>
          <td style="padding:11px 14px;border-bottom:${idx === params.rows.length - 1 ? 'none' : '1px solid #E2E8F0'};font-size:12px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.04em;width:40%;vertical-align:top;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:11px 14px;border-bottom:${idx === params.rows.length - 1 ? 'none' : '1px solid #E2E8F0'};font-size:14px;font-weight:600;color:#0F172A;vertical-align:top;word-break:break-word;">
            ${escapeHtml(value)}
          </td>
        </tr>`
    )
    .join('');

  const noteHtml = params.noteParagraphs
    .map(
      (p) =>
        `<p style="margin:0 0 12px;font-size:14px;line-height:1.65;color:#334155;white-space:pre-line;">${escapeHtml(p)}</p>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${escapeHtml(params.headline)}</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F9FD;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#F4F9FD;padding:28px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:20px;overflow:hidden;box-shadow:0 6px 24px rgba(15,23,42,0.06);">
          <tr>
            <td style="background:${headerGradient};padding:26px 28px 26px;color:#FFFFFF;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:18px;">
                <tr>
                  <td width="44" valign="middle" style="padding-right:12px;">
                    <div style="width:42px;height:42px;background:#FFFFFF;border-radius:11px;padding:5px;box-sizing:border-box;text-align:center;">
                      <img src="${FLORAXEN_LOGO_URL}" alt="Floraxen Labs" width="32" height="32" style="display:block;width:32px;height:32px;border:0;outline:none;text-decoration:none;" />
                    </div>
                  </td>
                  <td valign="middle">
                    <span style="display:block;font-size:15px;font-weight:900;letter-spacing:0.12em;color:#FFFFFF;line-height:1.1;">FLORAXEN</span>
                    <span style="display:block;font-size:9px;font-weight:700;letter-spacing:0.32em;color:#CEFB3D;line-height:1.3;">LABS</span>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 8px;font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#CEFB3D;">
                ${escapeHtml(params.eyebrow)}
              </p>
              <h1 style="margin:0;font-size:24px;line-height:1.25;font-weight:800;color:#FFFFFF;">
                ${escapeHtml(params.headline)}
              </h1>
              ${
                params.subline
                  ? `<p style="margin:8px 0 0;font-size:14px;line-height:1.5;color:#E0F2FE;">${escapeHtml(params.subline)}</p>`
                  : ''
              }
            </td>
          </tr>

          <tr>
            <td style="padding:26px 28px 10px;">
              <p style="margin:0 0 10px;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#0284C7;">
                ${escapeHtml(params.detailsTitle)}
              </p>
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;border-collapse:separate;border-spacing:0;overflow:hidden;">
                ${rowsHtml}
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:22px 28px 8px;">
              <p style="margin:0 0 10px;font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#075985;">
                ${escapeHtml(params.noteTitle)}
              </p>
              ${noteHtml}
            </td>
          </tr>

          <tr>
            <td align="center" style="padding:18px 28px 28px;">
              <a href="${escapeHtml(params.ctaUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background-color:#CEFB3D;color:#0F172A;text-decoration:none;font-size:14px;font-weight:800;letter-spacing:0.02em;padding:14px 28px;border-radius:999px;border:1px solid #A3E635;">
                ${escapeHtml(params.ctaLabel)}
              </a>
              ${
                params.ctaHelperText
                  ? `<p style="margin:12px 0 0;font-size:12px;line-height:1.5;color:#64748B;">${escapeHtml(params.ctaHelperText)}<br /><a href="${escapeHtml(params.ctaUrl)}" target="_blank" rel="noopener noreferrer" style="color:#0284C7;text-decoration:underline;word-break:break-all;">${escapeHtml(params.ctaUrl)}</a></p>`
                  : `<p style="margin:10px 0 0;font-size:11px;color:#64748B;word-break:break-all;">${escapeHtml(params.ctaUrl)}</p>`
              }
            </td>
          </tr>

          <tr>
            <td style="background-color:#F8FAFC;border-top:1px solid #E2E8F0;padding:18px 28px;text-align:center;">
              <p style="margin:0;font-size:12px;font-weight:700;color:#0F172A;">Floraxen Labs</p>
              <p style="margin:4px 0 0;font-size:11px;color:#64748B;">
                ${escapeHtml(params.footerNote || `Sent automatically from ${OFFICIAL_EMAIL}`)}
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

function buildPlainTextEmail(params: {
  headline: string;
  detailsTitle: string;
  rows: Array<[string, string]>;
  noteTitle: string;
  noteParagraphs: string[];
  ctaLabel: string;
  ctaUrl: string;
}): string {
  const detailsBlock = params.rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const noteBlock = params.noteParagraphs.join('\n\n');
  return [
    'FLORAXEN LABS',
    params.headline,
    '========================================',
    '',
    params.detailsTitle.toUpperCase(),
    detailsBlock,
    '',
    params.noteTitle.toUpperCase(),
    noteBlock,
    '',
    `${params.ctaLabel}: ${params.ctaUrl}`,
    '',
    `— Floraxen Labs (${OFFICIAL_EMAIL})`,
  ].join('\n');
}

export async function handleNotifyEmail(
  rawBody: unknown,
  authHeader: string | undefined,
  clientIp = 'unknown',
  firebaseApiKey?: string
): Promise<NotifyEmailServiceResult> {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      statusCode: 400,
      body: { ok: false, sent: false, reason: 'invalid_request', error: 'Invalid JSON request body.' },
    };
  }

  const body = rawBody as Record<string, unknown>;
  const event = cleanLine(body.event, 40) as LifecycleEmailEvent;

  const allowedEvents: ReadonlySet<string> = new Set([
    'affiliate_welcome',
    'application_received',
    'employee_accepted',
    'employee_rejected',
    'founder_test_welcome',
    'crm_client_reply',
  ]);
  if (!allowedEvents.has(event)) {
    return {
      statusCode: 400,
      body: { ok: false, sent: false, reason: 'invalid_request', error: 'Unsupported email event type.' },
    };
  }

  // ---------------------------------------------------------------------------
  // 1. AFFILIATE WELCOME (Requires signed-in Google user matching recipient email)
  // ---------------------------------------------------------------------------
  if (event === 'affiliate_welcome') {
    const verified = await verifyFirebaseIdToken(authHeader, firebaseApiKey);
    if (!verified || !verified.emailVerified) {
      return {
        statusCode: 401,
        body: { ok: false, sent: false, reason: 'unauthorized', error: 'Valid Google authentication required.' },
      };
    }

    if (isRateLimited(`aff:${verified.uid}`, MAX_AUTH_EMAILS_PER_WINDOW)) {
      return {
        statusCode: 429,
        body: { ok: false, sent: false, reason: 'rate_limited', error: 'Too many requests. Please wait a moment.' },
      };
    }

    const fullName = cleanLine(body.fullName, 140) || 'Partner';
    const recipientEmail = cleanEmail(body.email) || verified.email;
    if (recipientEmail !== verified.email) {
      return {
        statusCode: 403,
        body: { ok: false, sent: false, reason: 'unauthorized', error: 'Recipient email must match your Google account.' },
      };
    }

    const affiliateCode = cleanLine(body.affiliateCode, 40) || 'Pending';
    const country = cleanLine(body.country, 80) || 'Not specified';
    const whatsapp = cleanLine(body.whatsapp, 40) || 'Not specified';
    const bkashNumber = cleanLine(body.bkashNumber, 80) || 'Not specified';
    const altPaymentMethod = cleanLine(body.altPaymentMethod, 60);
    const altPaymentAccount = cleanLine(body.altPaymentAccount, 80);
    const joinedDate = formatReadableDate(typeof body.joinedDate === 'string' ? body.joinedDate : undefined);

    const rows: Array<[string, string]> = [
      ['Full Name', fullName],
      ['Affiliate Code', affiliateCode],
      ['Account Gmail', recipientEmail],
      ['Sign-In Method', 'Google Sign-In (No password needed)'],
      ['Country', country],
      ['WhatsApp', whatsapp],
      ['Primary Payout (bKash)', bkashNumber],
      ...(altPaymentMethod && altPaymentAccount
        ? [[`Alt Payout (${altPaymentMethod})`, altPaymentAccount] as [string, string]]
        : []),
      ['Account Status', 'Active'],
      ['Joined Date', joinedDate],
    ];

    const noteParagraphs = [
      `Welcome to the Floraxen Labs Global Affiliate Program, ${fullName}!`,
      'Your affiliate partner account is now active and ready to use. You can submit client referrals, track commissions in real time, and manage payouts directly from your Affiliate Dashboard — anytime with one-click Google Sign-In.',
      'If you ever need help closing a client or have questions about commissions, simply reply directly to this email and our team will support you.',
    ];

    const html = buildBrandedEmailHtml({
      eyebrow: 'Floraxen Labs Affiliate Program',
      headline: 'Your Affiliate Account Is Active',
      subline: 'All your partner account details and portal access link are below.',
      accentTone: 'sky',
      detailsTitle: '1. Account Information',
      rows,
      noteTitle: '2. Welcome to Floraxen Labs',
      noteParagraphs,
      ctaLabel: 'Open Login Portal',
      ctaUrl: PORTAL_LOGIN_URL,
      ctaHelperText: 'Tap the button above and select "Continue with Google" using your registered Gmail:',
    });

    const text = buildPlainTextEmail({
      headline: 'Your Affiliate Account Is Active',
      detailsTitle: '1. Account Information',
      rows,
      noteTitle: '2. Welcome to Floraxen Labs',
      noteParagraphs,
      ctaLabel: 'Open Login Portal',
      ctaUrl: PORTAL_LOGIN_URL,
    });

    const userResult = await deliverEmail({
      to: recipientEmail,
      replyTo: OFFICIAL_EMAIL,
      subject: `Welcome to Floraxen Labs Affiliate Program — ${affiliateCode}`,
      html,
      text,
    });

    let adminCopySent = false;
    if (userResult.reason !== 'not_configured') {
      const adminRows: Array<[string, string]> = [
        ['Affiliate Name', fullName],
        ['Affiliate Code', affiliateCode],
        ['Email', recipientEmail],
        ['Country', country],
        ['WhatsApp', whatsapp],
        ['Primary Payout', bkashNumber],
        ...(altPaymentMethod && altPaymentAccount
          ? [[`Alt Payout (${altPaymentMethod})`, altPaymentAccount] as [string, string]]
          : []),
        ['Joined At', joinedDate],
      ];
      const adminHtml = buildBrandedEmailHtml({
        eyebrow: 'Admin Alert · New Affiliate',
        headline: `New Affiliate Joined: ${fullName}`,
        subline: `Code ${affiliateCode} from ${country}`,
        accentTone: 'slate',
        detailsTitle: 'Affiliate Registration Details',
        rows: adminRows,
        noteTitle: 'Action Note',
        noteParagraphs: [
          'A new partner registered via Google Sign-In and their affiliate account is now active. A welcome email has been dispatched to them.',
        ],
        ctaLabel: 'Open Admin Portal',
        ctaUrl: `${WEBSITE_URL}/admin/affiliates/accounts`,
        footerNote: 'Internal Floraxen Labs Admin Notification',
      });
      const adminRes = await deliverEmail({
        to: OFFICIAL_EMAIL,
        replyTo: recipientEmail,
        subject: `[New Affiliate] ${fullName} (${affiliateCode}) — ${country}`,
        html: adminHtml,
        text: buildPlainTextEmail({
          headline: `New Affiliate Joined: ${fullName}`,
          detailsTitle: 'Affiliate Registration Details',
          rows: adminRows,
          noteTitle: 'Action Note',
          noteParagraphs: ['A new partner joined via Google Sign-In.'],
          ctaLabel: 'Open Admin Portal',
          ctaUrl: `${WEBSITE_URL}/admin/affiliates/accounts`,
        }),
      });
      adminCopySent = adminRes.sent;
    }

    return {
      statusCode: 200,
      body: {
        ok: true,
        sent: userResult.sent,
        event,
        provider: userResult.provider,
        reason: userResult.reason,
        recipient: recipientEmail,
        adminCopySent,
        error: userResult.error,
        message: userResult.sent
          ? `Welcome email sent to ${recipientEmail}.`
          : userResult.error,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 2. EMPLOYEE APPLICATION RECEIVED (Public, strictly rate-limited, NO KYC IDs)
  // ---------------------------------------------------------------------------
  if (event === 'application_received') {
    if (isRateLimited(`apply:${clientIp}`, MAX_PUBLIC_EMAILS_PER_WINDOW)) {
      return {
        statusCode: 429,
        body: { ok: false, sent: false, reason: 'rate_limited', error: 'Too many requests from this network.' },
      };
    }

    const fullName = cleanLine(body.fullName, 140);
    const recipientEmail = cleanEmail(body.email);
    const trackingCode = cleanLine(body.trackingCode, 40).toUpperCase();
    const positionApplied = cleanLine(body.positionApplied, 120) || 'Team Member';
    const department = cleanLine(body.department, 100) || 'General';
    const employmentType = cleanLine(body.employmentType, 60) || 'Full-time';
    const workSetup = cleanLine(body.workSetup, 60) || 'Remote';
    const phone = cleanLine(body.phone, 40) || 'Not specified';
    const submittedDate = formatReadableDate(typeof body.submittedDate === 'string' ? body.submittedDate : undefined);

    if (fullName.length < 2 || !recipientEmail || !/^FLX-[A-Z0-9-]{4,32}$/.test(trackingCode)) {
      return {
        statusCode: 400,
        body: { ok: false, sent: false, reason: 'invalid_request', error: 'Missing required application summary details.' },
      };
    }

    const trackUrl = `${APPLY_STATUS_BASE_URL}${encodeURIComponent(trackingCode)}`;

    const rows: Array<[string, string]> = [
      ['Applicant Name', fullName],
      ['Tracking Code', trackingCode],
      ['Email Address', recipientEmail],
      ['Phone', phone],
      ['Position Applied', positionApplied],
      ['Department', department],
      ['Employment Type', employmentType],
      ['Work Setup', workSetup],
      ['Current Status', 'Pending Review'],
      ['Submitted Date', submittedDate],
    ];

    const noteParagraphs = [
      `Thank you for applying to join Floraxen Labs, ${fullName}!`,
      'Our management team has received your application and will review your profile carefully. Once a decision is made, you will receive another email automatically from floraxenlabs@gmail.com — and you can check your live review status anytime using the button below.',
    ];

    const html = buildBrandedEmailHtml({
      eyebrow: 'Floraxen Labs Careers',
      headline: 'Application Received Successfully',
      subline: 'Save your tracking code to follow your review progress live.',
      accentTone: 'sky',
      detailsTitle: '1. Application Summary',
      rows,
      noteTitle: '2. Next Steps & Review Note',
      noteParagraphs,
      ctaLabel: 'Track Application Status',
      ctaUrl: trackUrl,
      ctaHelperText: 'Tap below to view your real-time application status:',
    });

    const text = buildPlainTextEmail({
      headline: 'Application Received Successfully',
      detailsTitle: '1. Application Summary',
      rows,
      noteTitle: '2. Next Steps & Review Note',
      noteParagraphs,
      ctaLabel: 'Track Application Status',
      ctaUrl: trackUrl,
    });

    const userResult = await deliverEmail({
      to: recipientEmail,
      replyTo: OFFICIAL_EMAIL,
      subject: `Application Received — ${positionApplied} (${trackingCode})`,
      html,
      text,
    });

    let adminCopySent = false;
    if (userResult.reason !== 'not_configured') {
      const adminRows: Array<[string, string]> = [
        ['Applicant Name', fullName],
        ['Tracking Code', trackingCode],
        ['Position Applied', positionApplied],
        ['Department', department],
        ['Employment Type', employmentType],
        ['Email', recipientEmail],
        ['Phone', phone],
        ['Work Setup', workSetup],
        ['Submitted At', submittedDate],
      ];
      const adminHtml = buildBrandedEmailHtml({
        eyebrow: 'Admin Alert · New Application',
        headline: `New Application: ${fullName}`,
        subline: `${positionApplied} (${trackingCode})`,
        accentTone: 'slate',
        detailsTitle: 'Applicant Summary (IDs kept inside Admin Portal)',
        rows: adminRows,
        noteTitle: 'Action Required',
        noteParagraphs: [
          'Review this application in the Admin Portal to mark it Under Review, Accept (auto-provisions Employee Portal access), or Reject.',
        ],
        ctaLabel: 'Review in Admin Portal',
        ctaUrl: `${WEBSITE_URL}/admin/applications`,
        footerNote: 'Internal Floraxen Labs Admin Notification',
      });
      const adminRes = await deliverEmail({
        to: OFFICIAL_EMAIL,
        replyTo: recipientEmail,
        subject: `[New Application] ${fullName} — ${positionApplied} (${trackingCode})`,
        html: adminHtml,
        text: buildPlainTextEmail({
          headline: `New Application: ${fullName}`,
          detailsTitle: 'Applicant Summary',
          rows: adminRows,
          noteTitle: 'Action Required',
          noteParagraphs: ['Open Admin Portal → Applications to review this candidate.'],
          ctaLabel: 'Review in Admin Portal',
          ctaUrl: `${WEBSITE_URL}/admin/applications`,
        }),
      });
      adminCopySent = adminRes.sent;
    }

    return {
      statusCode: 200,
      body: {
        ok: true,
        sent: userResult.sent,
        event,
        provider: userResult.provider,
        reason: userResult.reason,
        recipient: recipientEmail,
        adminCopySent,
        error: userResult.error,
        message: userResult.sent
          ? `Confirmation email sent to ${recipientEmail}.`
          : userResult.error,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 3 & 4. ADMIN-ONLY EVENTS: EMPLOYEE ACCEPTED / EMPLOYEE REJECTED
  // ---------------------------------------------------------------------------
  const verifiedAdmin = await verifyFirebaseIdToken(authHeader, firebaseApiKey);
  if (!verifiedAdmin || !verifiedAdmin.emailVerified || !ALLOWED_ADMIN_EMAILS.has(verifiedAdmin.email)) {
    return {
      statusCode: 403,
      body: { ok: false, sent: false, reason: 'unauthorized', error: 'Authorized admin sign-in required to send decision emails.' },
    };
  }

  if (isRateLimited(`admin:${verifiedAdmin.uid}`, MAX_AUTH_EMAILS_PER_WINDOW)) {
    return {
      statusCode: 429,
      body: { ok: false, sent: false, reason: 'rate_limited', error: 'Too many requests. Please wait a moment.' },
    };
  }

  if (event === 'employee_accepted') {
    const fullName = cleanLine(body.fullName, 140) || 'Team Member';
    const officialEmail = cleanEmail(body.officialEmail || body.email);
    const personalEmail = cleanEmail(body.personalEmail);
    const employeeCode = cleanLine(body.employeeCode, 40) || 'Assigned in Portal';
    const designation = cleanLine(body.designation, 120) || 'Team Member';
    const department = cleanLine(body.department, 100) || 'General';
    const employmentType = cleanLine(body.employmentType, 60) || 'Full-time';
    const joiningDate = formatReadableDate(typeof body.joiningDate === 'string' ? body.joiningDate : undefined);
    const salaryText = cleanLine(body.salaryText, 80);
    const commissionText = cleanLine(body.commissionText, 40);
    const trackingCode = cleanLine(body.trackingCode, 40).toUpperCase();
    const tempPassword = cleanLine(body.tempPassword, 80);

    if (!officialEmail) {
      return {
        statusCode: 400,
        body: { ok: false, sent: false, reason: 'invalid_request', error: 'A valid official/login email is required.' },
      };
    }

    const recipients = Array.from(
      new Set([officialEmail, ...(personalEmail && personalEmail !== officialEmail ? [personalEmail] : [])])
    );

    const rows: Array<[string, string]> = [
      ['Full Name', fullName],
      ['Employee ID', employeeCode],
      ['Role / Designation', designation],
      ['Department', department],
      ['Employment Type', employmentType],
      ['Joining Date', joiningDate],
      ['Authorized Login Email', officialEmail],
      ['Sign-In Method', tempPassword ? 'Google Sign-In or Temporary Password' : 'Continue with Google (No password needed)'],
      ...(tempPassword ? [['Temporary Password', tempPassword] as [string, string]] : []),
      ...(salaryText ? [['Monthly Salary', salaryText] as [string, string]] : []),
      ...(commissionText ? [['Commission Rate', commissionText] as [string, string]] : []),
      ...(trackingCode ? [['Application Reference', trackingCode] as [string, string]] : []),
    ];

    const noteParagraphs = [
      `Congratulations, ${fullName}! We are thrilled to officially welcome you to Floraxen Labs as our ${designation}.`,
      `Your Employee Portal access is now live and ready. Simply tap the button below, click "Continue with Google", and sign in using ${officialEmail}${tempPassword ? ' (or your temporary password shown above, which you should change after your first login)' : ''}.`,
      'Inside the portal you will find your profile, assignments, attendance/updates, and payout information. Welcome aboard — we are excited to build great things together!',
    ];

    const html = buildBrandedEmailHtml({
      eyebrow: 'Floraxen Labs · Official Offer & Access',
      headline: 'Welcome to the Floraxen Labs Team!',
      subline: `Your application for ${designation} has been approved.`,
      accentTone: 'emerald',
      detailsTitle: '1. Official Employee & Login Information',
      rows,
      noteTitle: '2. Welcome Note',
      noteParagraphs,
      ctaLabel: 'Open Login Portal',
      ctaUrl: PORTAL_LOGIN_URL,
      ctaHelperText: 'Tap the button above to access the Employee Portal with Google Sign-In:',
    });

    const text = buildPlainTextEmail({
      headline: 'Welcome to the Floraxen Labs Team!',
      detailsTitle: '1. Official Employee & Login Information',
      rows,
      noteTitle: '2. Welcome Note',
      noteParagraphs,
      ctaLabel: 'Open Login Portal',
      ctaUrl: PORTAL_LOGIN_URL,
    });

    const result = await deliverEmail({
      to: recipients,
      replyTo: OFFICIAL_EMAIL,
      subject: `Welcome to Floraxen Labs — Your Employee Portal Access (${employeeCode})`,
      html,
      text,
    });

    return {
      statusCode: 200,
      body: {
        ok: true,
        sent: result.sent,
        event,
        provider: result.provider,
        reason: result.reason,
        recipient: recipients.join(', '),
        error: result.error,
        message: result.sent
          ? `Welcome email sent to ${recipients.join(', ')}.`
          : result.error,
      },
    };
  }

  if (event === 'founder_test_welcome') {
    const targetEmail = 'nihabalmahjabin@gmail.com';
    const sentAt = new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Dhaka',
    });

    const rows: Array<[string, string]> = [
      ['Name', 'Nihab Al Mahjabin'],
      ['Title', 'Founder & Chief Executive Officer (CEO)'],
      ['Organization', 'Floraxen Labs'],
      ['Recipient Gmail', targetEmail],
      ['Official Sender Gmail', OFFICIAL_EMAIL],
      ['Email System Status', 'Live & Connected via Gmail SMTP'],
      ['Sent Timestamp', `${sentAt} (BST)`],
    ];

    const noteParagraphs = [
      'Welcome, Sir! Assalamu Alaikum & warmest greetings to Mr. Nihab Al Mahjabin, the visionary Founder & CEO of Floraxen Labs.',
      'This official test email confirms that your automated email delivery system from floraxenlabs@gmail.com is working smoothly and securely. From this moment onward, every new Affiliate who joins, every candidate who submits an Employee Application, and every applicant you Accept or Reject in the Admin Portal will automatically receive a crisp, branded email from Floraxen Labs — with all their account information displayed first, followed by a warm welcoming or decision note, and a direct clickable button back to the main Login Portal.',
      'Thank you for building Floraxen Labs with vision, excellence, and innovation. We are honored to power every milestone ahead — here is to scaling new heights, empowering talented people, and delivering world-class digital solutions globally.',
      'With highest respect and warm regards,\nFloraxen Labs Automated Onboarding System',
    ];

    const html = buildBrandedEmailHtml({
      eyebrow: 'Floraxen Labs · Official Founder Welcome Test',
      headline: 'Welcome, Sir — Nihab Al Mahjabin',
      subline: 'Founder & CEO of Floraxen Labs · Automated Email System Test',
      accentTone: 'emerald',
      detailsTitle: '1. Founder & System Details',
      rows,
      noteTitle: '2. Official Welcome Message',
      noteParagraphs,
      ctaLabel: 'Open Login Portal',
      ctaUrl: PORTAL_LOGIN_URL,
      ctaHelperText: 'Tap below to access the Floraxen Labs Portal directly:',
      footerNote: `Official automated test email sent from ${OFFICIAL_EMAIL} to Founder & CEO`,
    });

    const text = buildPlainTextEmail({
      headline: 'Welcome, Sir — Nihab Al Mahjabin (Founder & CEO, Floraxen Labs)',
      detailsTitle: '1. Founder & System Details',
      rows,
      noteTitle: '2. Official Welcome Message',
      noteParagraphs,
      ctaLabel: 'Open Login Portal',
      ctaUrl: PORTAL_LOGIN_URL,
    });

    const result = await deliverEmail({
      to: targetEmail,
      replyTo: OFFICIAL_EMAIL,
      subject: 'Welcome, Sir! — Nihab Al Mahjabin | Founder & CEO, Floraxen Labs',
      html,
      text,
    });

    return {
      statusCode: 200,
      body: {
        ok: true,
        sent: result.sent,
        event,
        provider: result.provider,
        reason: result.reason,
        recipient: targetEmail,
        error: result.error,
        message: result.sent
          ? `Founder welcome test email sent from ${OFFICIAL_EMAIL} to ${targetEmail}!`
          : result.error,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 5. ADMIN-ONLY: CRM CLIENT REPLY VIA GMAIL SMTP
  // ---------------------------------------------------------------------------
  if (event === 'crm_client_reply') {
    const recipientEmail = cleanEmail(body.to || body.email);
    const clientName = cleanLine(body.clientName, 140) || 'there';
    const subject = cleanLine(body.subject, 200);
    const messageBody = cleanMultiline(body.body || body.message, 6000);
    const referenceCode = cleanLine(body.referenceCode, 64);

    if (!recipientEmail || subject.length < 2 || messageBody.length < 2) {
      return {
        statusCode: 400,
        body: {
          ok: false,
          sent: false,
          reason: 'invalid_request',
          error: 'Recipient email, subject, and message body are required.',
        },
      };
    }

    const replyRows: Array<[string, string]> = [
      ['From', `Floraxen Labs (${OFFICIAL_EMAIL})`],
      ['To', `${clientName} <${recipientEmail}>`],
      ['Subject', subject],
      ...(referenceCode ? [['Reference', referenceCode] as [string, string]] : []),
    ];

    const paragraphs = messageBody
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    const html = buildBrandedEmailHtml({
      eyebrow: 'Floraxen Labs · Client Communication',
      headline: subject,
      subline: `Direct response regarding your inquiry with Floraxen Labs`,
      accentTone: 'sky',
      detailsTitle: 'Message Details',
      rows: replyRows,
      noteTitle: 'Response',
      noteParagraphs: paragraphs.length > 0 ? paragraphs : [messageBody],
      ctaLabel: 'Visit Floraxen Labs',
      ctaUrl: WEBSITE_URL,
      ctaHelperText: 'Simply reply directly to this email to continue our conversation:',
      footerNote: `Sent directly from ${OFFICIAL_EMAIL} via Floraxen Labs CRM`,
    });

    const text = buildPlainTextEmail({
      headline: subject,
      detailsTitle: 'Message Details',
      rows: replyRows,
      noteTitle: 'Response',
      noteParagraphs: paragraphs.length > 0 ? paragraphs : [messageBody],
      ctaLabel: 'Visit Floraxen Labs',
      ctaUrl: WEBSITE_URL,
    });

    const result = await deliverEmail({
      to: recipientEmail,
      replyTo: OFFICIAL_EMAIL,
      subject,
      html,
      text,
    });

    return {
      statusCode: 200,
      body: {
        ok: true,
        sent: result.sent,
        event,
        provider: result.provider,
        reason: result.reason,
        recipient: recipientEmail,
        messageId: result.messageId,
        error: result.error,
        message: result.sent
          ? `Reply sent from ${OFFICIAL_EMAIL} to ${recipientEmail}.`
          : result.error,
      },
    };
  }

  // employee_rejected
  const fullName = cleanLine(body.fullName, 140) || 'Applicant';
  const recipientEmail = cleanEmail(body.email);
  const trackingCode = cleanLine(body.trackingCode, 40).toUpperCase() || 'N/A';
  const positionApplied = cleanLine(body.positionApplied, 120) || 'Open Role';
  const reasonLabel = cleanLine(body.reasonLabel, 160) || 'Application not selected at this time';
  const decisionMessage =
    cleanMultiline(body.decisionMessage, 2500) ||
    'Thank you for your interest in joining Floraxen Labs. After careful review, we will not be moving forward with your application at this time.';
  const reviewedDate = formatReadableDate(typeof body.reviewedDate === 'string' ? body.reviewedDate : undefined);

  if (!recipientEmail) {
    return {
      statusCode: 400,
      body: { ok: false, sent: false, reason: 'invalid_request', error: 'A valid applicant email is required.' },
    };
  }

  const statusUrl =
    trackingCode !== 'N/A'
      ? `${APPLY_STATUS_BASE_URL}${encodeURIComponent(trackingCode)}`
      : `${WEBSITE_URL}/careers`;

  const rows: Array<[string, string]> = [
    ['Applicant Name', fullName],
    ['Reference Code', trackingCode],
    ['Position Applied', positionApplied],
    ['Application Status', 'Not Selected'],
    ['Review Summary', reasonLabel],
    ['Decision Date', reviewedDate],
  ];

  const noteParagraphs = [
    `Hello ${fullName},`,
    decisionMessage,
    'We appreciate the time and effort you invested in applying and encourage you to check our Careers page for future openings that match your skills.',
  ];

  const html = buildBrandedEmailHtml({
    eyebrow: 'Floraxen Labs Hiring Update',
    headline: 'Application Decision Update',
    subline: `Regarding your application for ${positionApplied}`,
    accentTone: 'slate',
    detailsTitle: '1. Application Reference',
    rows,
    noteTitle: '2. Message from Our Hiring Team',
    noteParagraphs,
    ctaLabel: trackingCode !== 'N/A' ? 'View Status & Decision Letter' : 'Explore Future Openings',
    ctaUrl: statusUrl,
    ctaHelperText:
      trackingCode !== 'N/A'
        ? 'You can view and download your official decision letter PDF here:'
        : 'Browse open opportunities at Floraxen Labs:',
  });

  const text = buildPlainTextEmail({
    headline: 'Application Decision Update',
    detailsTitle: '1. Application Reference',
    rows,
    noteTitle: '2. Message from Our Hiring Team',
    noteParagraphs,
    ctaLabel: trackingCode !== 'N/A' ? 'View Status & Decision Letter' : 'Explore Future Openings',
    ctaUrl: statusUrl,
  });

  const result = await deliverEmail({
    to: recipientEmail,
    replyTo: OFFICIAL_EMAIL,
    subject: `Floraxen Labs Application Update — ${positionApplied} (${trackingCode})`,
    html,
    text,
  });

  return {
    statusCode: 200,
    body: {
      ok: true,
      sent: result.sent,
      event,
      provider: result.provider,
      reason: result.reason,
      recipient: recipientEmail,
      error: result.error,
      message: result.sent
        ? `Decision email sent to ${recipientEmail}.`
        : result.error,
    },
  };
}
