import type { IncomingMessage, ServerResponse } from 'node:http';
import nodemailer from 'nodemailer';

const OFFICIAL_EMAIL = 'floraxenlabs@gmail.com';
const WHATSAPP_INTL = '8801902646475';
const WHATSAPP_DISPLAY = '+8801902646475';

type InquiryType =
  | 'contact'
  | 'consultation'
  | 'audit'
  | 'strategy'
  | 'quote'
  | 'logo-branding'
  | 'social-media'
  | 'ai-automation'
  | 'voice-agents'
  | 'web-development';

interface ContactSubmissionInput {
  inquiryType?: InquiryType;
  name?: string;
  firstName?: string;
  company?: string;
  email?: string;
  phone?: string;
  country?: string;
  website?: string;
  interest?: string;
  industry?: string;
  preferredDate?: string;
  preferredTime?: string;
  budgetRange?: string;
  challenges?: string;
  goals?: string;
  message?: string;
  sourcePage?: string;
  honeypot?: string;
  serviceDetails?: Record<string, unknown>;
}

interface VercelRequest extends IncomingMessage {
  body?: unknown;
  method?: string;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelResponse extends ServerResponse {
  status?: (code: number) => VercelResponse;
  json?: (payload: unknown) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_INQUIRY_TYPES: ReadonlySet<string> = new Set([
  'contact',
  'consultation',
  'audit',
  'strategy',
  'quote',
  'logo-branding',
  'social-media',
  'ai-automation',
  'voice-agents',
  'web-development',
]);

const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 8;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(clientIp: string): boolean {
  const now = Date.now();
  const key = clientIp || 'unknown';
  const existing = rateBuckets.get(key) ?? [];
  const active = existing.filter((ts) => now - ts < RATE_WINDOW_MS);

  if (active.length >= MAX_REQUESTS_PER_WINDOW) {
    rateBuckets.set(key, active);
    return true;
  }

  active.push(now);
  rateBuckets.set(key, active);

  if (rateBuckets.size > 500) {
    for (const [ip, timestamps] of rateBuckets.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (fresh.length === 0) rateBuckets.delete(ip);
      else rateBuckets.set(ip, fresh);
    }
  }

  return false;
}

function cleanSingleLineText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, maxLen);
}

function cleanMultilineText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 9000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function cleanServiceDetails(raw: unknown): Array<[string, string]> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return [];
  const out: Array<[string, string]> = [];
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const key = cleanSingleLineText(k, 60);
    const val = cleanMultilineText(v, 1000);
    if (key && val) {
      out.push([key, val]);
    }
    if (out.length >= 25) break;
  }
  return out;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatInquiryLabel(type: InquiryType): string {
  switch (type) {
    case 'consultation':
      return 'Consultation Request';
    case 'audit':
      return 'Free AI Audit Request';
    case 'strategy':
      return 'Strategy Call Request';
    case 'quote':
      return 'Custom Project Quote Request';
    case 'logo-branding':
      return 'Logo Design & Brand Identity Brief';
    case 'social-media':
      return 'Social Media Management Inquiry';
    case 'ai-automation':
      return 'AI Automation Project Brief';
    case 'voice-agents':
      return 'Voice Agents Consultation Request';
    case 'web-development':
      return 'Web Development Project Brief';
    default:
      return 'Contact Inquiry';
  }
}

function sendJson(res: VercelResponse, statusCode: number, payload: unknown) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(statusCode).json(payload);
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readRequestBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return JSON.parse(req.body);
    }
    if (Buffer.isBuffer(req.body)) {
      return JSON.parse(req.body.toString('utf8'));
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    totalBytes += buf.length;
    if (totalBytes > 32 * 1024) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

async function sendSingleEmail(params: {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
}) {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const resendFrom =
    process.env.RESEND_FROM_EMAIL?.trim() || 'Floraxen Labs <onboarding@resend.dev>';

  if (resendApiKey) {
    try {
      const safeSubject = cleanSingleLineText(params.subject, 240);
      const safeReplyTo = params.replyTo ? cleanSingleLineText(params.replyTo, 200) : undefined;
      const resendResponse = await fetchWithTimeout('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [params.to],
          ...(safeReplyTo ? { reply_to: safeReplyTo } : {}),
          subject: safeSubject,
          html: params.html,
          text: params.text,
        }),
      });

      if (resendResponse.ok) {
        return { sent: true, recipient: params.to, provider: 'resend', reason: 'delivered' };
      }
      const errPayload = await resendResponse.text().catch(() => '');
      console.error('Resend API delivery error:', resendResponse.status, errPayload);
      return {
        sent: false,
        recipient: params.to,
        provider: 'resend',
        reason: 'provider_error',
        error: 'Email delivery failed on the provider side.',
      };
    } catch (err) {
      console.error('Resend API request exception:', err);
      return {
        sent: false,
        recipient: params.to,
        provider: 'resend',
        reason: 'provider_error',
        error: 'Unable to reach email service.',
      };
    }
  }

  const gmailUser = process.env.GMAIL_USER?.trim() || OFFICIAL_EMAIL;
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();

  if (gmailUser && gmailPass) {
    try {
      const safeSubject = cleanSingleLineText(params.subject, 240);
      const safeReplyTo = params.replyTo ? cleanSingleLineText(params.replyTo, 200) : undefined;
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: gmailUser, pass: gmailPass },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
      });
      await transporter.sendMail({
        from: `Floraxen Labs <${gmailUser}>`,
        to: params.to,
        ...(safeReplyTo ? { replyTo: safeReplyTo } : {}),
        subject: safeSubject,
        text: params.text,
        html: params.html,
      });
      return { sent: true, recipient: params.to, provider: 'gmail_smtp', reason: 'delivered' };
    } catch (err) {
      console.error('Gmail SMTP delivery error:', err);
      return {
        sent: false,
        recipient: params.to,
        provider: 'gmail_smtp',
        reason: 'provider_error',
        error: 'Gmail SMTP delivery failed.',
      };
    }
  }

  return {
    sent: false,
    recipient: params.to,
    reason: 'not_configured',
    error: 'Transactional email service (RESEND_API_KEY) is not configured yet.',
  };
}

async function dispatchEmailNotification(params: {
  replyTo: string;
  subject: string;
  html: string;
  text: string;
  sendClientConfirmation?: boolean;
  clientName?: string;
  inquiryId?: string;
  inquiryLabel?: string;
  preferredDate?: string;
  preferredTime?: string;
}) {
  const adminResult = await sendSingleEmail({
    to: OFFICIAL_EMAIL,
    replyTo: params.replyTo,
    subject: params.subject,
    html: params.html,
    text: params.text,
  });

  if (params.sendClientConfirmation && adminResult.reason !== 'not_configured') {
    const safeName = escapeHtml(params.clientName || 'there');
    const safeRef = escapeHtml(params.inquiryId || '');
    const safeSlot = params.preferredDate
      ? escapeHtml(`${params.preferredDate}${params.preferredTime ? ` (${params.preferredTime})` : ''}`)
      : 'To be coordinated';
    const clientConfirm = await sendSingleEmail({
      to: params.replyTo,
      replyTo: OFFICIAL_EMAIL,
      subject: `We Received Your ${params.inquiryLabel || 'Consultation Request'} (${params.inquiryId || 'Floraxen Labs'})`,
      text: `Hi ${params.clientName || 'there'},\n\nThank you for contacting Floraxen Labs regarding ${params.inquiryLabel || 'your project'}.\nReference ID: ${params.inquiryId}\nPreferred Meeting Window: ${params.preferredDate ? `${params.preferredDate}${params.preferredTime ? ` (${params.preferredTime})` : ''}` : 'To be coordinated'}\n\nOur team will review your requirements and reach out shortly to confirm next steps.\n\nBest regards,\nFloraxen Labs\n${OFFICIAL_EMAIL}`,
      html: `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:24px;color:#1e293b;"><p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#0284C7;">Floraxen Labs</p><h1 style="margin:0 0 12px;font-size:20px;color:#000000;">Consultation Request Received</h1><p style="margin:0 0 12px;font-size:14px;line-height:1.6;">Hi ${safeName}, thank you for sharing your Voice Agents requirements with Floraxen Labs.</p><p style="margin:0 0 12px;font-size:14px;line-height:1.6;"><strong>Reference ID:</strong> ${safeRef}<br/><strong>Requested Slot:</strong> ${safeSlot}</p><p style="margin:0;font-size:14px;line-height:1.6;">Our team will review your brief and follow up by email or WhatsApp to confirm availability and next steps.</p></div>`,
    });
    return {
      ...adminResult,
      clientConfirmationSent: clientConfirm.sent,
    };
  }

  return adminResult;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    }

    let rawInput: unknown;
    try {
      rawInput = await readRequestBody(req);
    } catch (err) {
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        return sendJson(res, 413, { ok: false, error: 'Request payload is too large.' });
      }
      return sendJson(res, 400, { ok: false, error: 'Invalid JSON payload.' });
    }

    if (!rawInput || typeof rawInput !== 'object') {
      return sendJson(res, 400, { ok: false, error: 'Invalid request body.' });
    }

    const forwarded = req.headers['x-forwarded-for'];
    const clientIp = Array.isArray(forwarded)
      ? forwarded[0]
      : typeof forwarded === 'string'
        ? forwarded.split(',')[0].trim()
        : req.socket?.remoteAddress || 'unknown';

    if (isRateLimited(clientIp)) {
      return sendJson(res, 429, {
        ok: false,
        error: `Too many requests from this network. Please wait a few minutes or message us directly on WhatsApp (${WHATSAPP_DISPLAY}).`,
      });
    }

    const input = rawInput as ContactSubmissionInput;

    if (typeof input.honeypot === 'string' && input.honeypot.trim().length > 0) {
      return sendJson(res, 200, {
        ok: true,
        ignored: true,
        email: { sent: false, recipient: OFFICIAL_EMAIL, reason: 'filtered' },
        whatsapp: {
          sent: false,
          mode: 'fallback',
          recipient: WHATSAPP_DISPLAY,
          prefillUrl: `https://wa.me/${WHATSAPP_INTL}`,
        },
      });
    }

    const rawType = typeof input.inquiryType === 'string' ? input.inquiryType.trim() : 'contact';
    const inquiryType: InquiryType = ALLOWED_INQUIRY_TYPES.has(rawType)
      ? (rawType as InquiryType)
      : 'contact';

    const fullName = cleanSingleLineText(input.name ?? input.firstName, 120);
    const company = cleanSingleLineText(input.company, 140);
    const email = cleanSingleLineText(input.email, 200);
    const phone = cleanSingleLineText(input.phone, 40);
    const country = cleanSingleLineText(input.country, 80);
    const website = cleanSingleLineText(input.website, 300);
    const interest = cleanSingleLineText(input.interest, 120);
    const industry = cleanSingleLineText(input.industry, 100);
    const preferredDate = cleanSingleLineText(input.preferredDate, 40);
    const preferredTime = cleanSingleLineText(input.preferredTime, 40);
    const budgetRange = cleanSingleLineText(input.budgetRange, 80);
    const challenges = cleanMultilineText(input.challenges, 2500);
    const goals = cleanMultilineText(input.goals, 2500);
    const message = cleanMultilineText(input.message, 3000);
    const sourcePage = cleanSingleLineText(input.sourcePage, 160) || '/';

    const serviceDetails = cleanServiceDetails(input.serviceDetails);

    if (fullName.length < 2) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Please enter your full name (at least 2 characters).',
      });
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      return sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
    }

    const requiresPhone =
      inquiryType === 'consultation' ||
      inquiryType === 'audit' ||
      inquiryType === 'strategy' ||
      inquiryType === 'logo-branding' ||
      inquiryType === 'social-media' ||
      inquiryType === 'ai-automation' ||
      inquiryType === 'voice-agents' ||
      inquiryType === 'web-development';

    if (requiresPhone) {
      if (phone.replace(/\D/g, '').length < 7) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Please enter a valid phone or WhatsApp number.',
        });
      }
    } else if (phone && phone.replace(/\D/g, '').length < 7) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Please enter a valid phone number or leave it blank.',
      });
    }

    if (website && !isValidHttpUrl(website)) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Website URL must start with http:// or https://.',
      });
    }

    const combinedBodyText = [
      message,
      challenges,
      goals,
      ...serviceDetails.map(([, val]) => val),
    ]
      .filter(Boolean)
      .join(' ')
      .trim();
    if (combinedBodyText.length < 3) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Please share details about your inquiry or project.',
      });
    }

    const inquiryId = `FLX-${Date.now().toString(36).toUpperCase()}`;
    const timestamp = new Date().toISOString();
    const inquiryLabel = formatInquiryLabel(inquiryType);

    const detailRows: Array<[string, string]> = [
      ['Reference ID', inquiryId],
      ['Inquiry Type', inquiryLabel],
      ['Full Name', fullName],
      ['Email', email],
      ...(company ? [['Company / Brand', company] as [string, string]] : []),
      ...(phone ? [['Phone / WhatsApp', phone] as [string, string]] : []),
      ...(country ? [['Country', country] as [string, string]] : []),
      ...(industry ? [['Industry', industry] as [string, string]] : []),
      ...(interest ? [['Selected Package / Service', interest] as [string, string]] : []),
      ...(website ? [['Website', website] as [string, string]] : []),
      ...(preferredDate ? [['Preferred Date', preferredDate] as [string, string]] : []),
      ...(preferredTime ? [['Preferred Time', preferredTime] as [string, string]] : []),
      ...(budgetRange ? [['Budget Range', budgetRange] as [string, string]] : []),
      ...serviceDetails,
      ...(challenges ? [['Challenges', challenges] as [string, string]] : []),
      ...(goals ? [['Goals', goals] as [string, string]] : []),
      ...(message ? [['Message / Instructions', message] as [string, string]] : []),
      ['Source Page', sourcePage],
      ['Submitted At', timestamp],
    ];

    const plainTextBody = detailRows.map(([k, v]) => `${k}: ${v}`).join('\n');

    const whatsappSummaryLines = [
      `Hello Floraxen Labs! New ${inquiryLabel}`,
      '',
      `Name: ${fullName}`,
      ...(company ? [`Company / Brand: ${company}`] : []),
      `Email: ${email}`,
      ...(phone ? [`Phone / WhatsApp: ${phone}`] : []),
      ...(website ? [`Website: ${website}`] : []),
      ...(interest ? [`Package / Service: ${interest}`] : []),
      ...(industry ? [`Industry: ${industry}`] : []),
      ...(preferredDate
        ? [`Preferred Slot: ${preferredDate}${preferredTime ? ` at ${preferredTime}` : ''}`]
        : []),
      ...(budgetRange ? [`Budget: ${budgetRange}`] : []),
      ...serviceDetails.map(([k, v]) => `${k}: ${v}`),
      ...(challenges ? [`Challenges: ${challenges}`] : []),
      ...(goals ? [`Goals: ${goals}`] : []),
      ...(message ? [`Notes: ${message}`] : []),
      '',
      `Ref: ${inquiryId}`,
    ];
    const formattedMessage = whatsappSummaryLines.join('\n');
    const prefillUrl = `https://wa.me/${WHATSAPP_INTL}?text=${encodeURIComponent(formattedMessage)}`;

    const emailSubject = cleanSingleLineText(
      `New ${inquiryLabel} — ${fullName}${company ? ` (${company})` : ''}`,
      240
    );
    const mailtoFallbackUrl = `mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(plainTextBody)}`;

    const htmlRows = detailRows
      .map(
        ([label, val]) =>
          `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;vertical-align:top;width:180px;">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#334155;white-space:pre-wrap;">${escapeHtml(val)}</td></tr>`
      )
      .join('');

    const htmlBody = `
      <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#075985,#0284C7);padding:24px;color:#ffffff;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#CEFB3D;">Floraxen Labs Lead System</p>
          <h1 style="margin:0;font-size:22px;font-weight:800;">${escapeHtml(inquiryLabel)}</h1>
        </div>
        <div style="padding:20px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">${htmlRows}</table>
        </div>
      </div>
    `.trim();

    const waAccessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
    const waPhoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
    const waRecipient = (
      process.env.WHATSAPP_RECIPIENT_NUMBER?.trim() || WHATSAPP_INTL
    ).replace(/\D/g, '');

    const whatsappPromise = (async () => {
      if (waAccessToken && waPhoneNumberId && waRecipient) {
        try {
          const waResponse = await fetchWithTimeout(
            `https://graph.facebook.com/v21.0/${encodeURIComponent(waPhoneNumberId)}/messages`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${waAccessToken}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                messaging_product: 'whatsapp',
                to: waRecipient,
                type: 'text',
                text: { body: formattedMessage.slice(0, 4000) },
              }),
            }
          );

          if (waResponse.ok) {
            return {
              sent: true,
              mode: 'cloud_api',
              recipient: WHATSAPP_DISPLAY,
              prefillUrl,
            };
          }
          const waErr = await waResponse.text().catch(() => '');
          console.error('WhatsApp Cloud API error:', waResponse.status, waErr);
          return {
            sent: false,
            mode: 'fallback',
            recipient: WHATSAPP_DISPLAY,
            prefillUrl,
            error: 'WhatsApp API could not deliver automatically; use the direct pre-filled link.',
          };
        } catch (err) {
          console.error('WhatsApp Cloud API request exception:', err);
          return {
            sent: false,
            mode: 'fallback',
            recipient: WHATSAPP_DISPLAY,
            prefillUrl,
            error: 'Unable to reach WhatsApp Cloud API; use the direct pre-filled link.',
          };
        }
      }

      return {
        sent: false,
        mode: 'fallback',
        recipient: WHATSAPP_DISPLAY,
        prefillUrl,
      };
    })();

    const [emailStatus, whatsappStatus] = await Promise.all([
      dispatchEmailNotification({
        replyTo: email,
        subject: emailSubject,
        html: htmlBody,
        text: plainTextBody,
        sendClientConfirmation: inquiryType === 'voice-agents',
        clientName: fullName,
        inquiryId,
        inquiryLabel,
        preferredDate,
        preferredTime,
      }),
      whatsappPromise,
    ]);

    return sendJson(res, 200, {
      ok: true,
      inquiryId,
      inquiryLabel,
      timestamp,
      email: emailStatus,
      whatsapp: whatsappStatus,
      mailtoFallbackUrl,
      formattedMessage,
    });
  } catch (err) {
    console.error('Unhandled /api/contact error:', err);
    return sendJson(res, 500, {
      ok: false,
      error: 'Unexpected server error while processing your request.',
    });
  }
}
