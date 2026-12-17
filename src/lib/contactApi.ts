import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { buildMailtoUrl, buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';

export type InquiryType =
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

export interface InquiryPayload {
  inquiryType: InquiryType;
  name: string;
  company?: string;
  email: string;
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
  agentType?: string;
  callVolume?: string;
  languages?: string;
  integrations?: string;
  /** Throw a real error if backend database storage cannot be completed */
  requirePersistentStorage?: boolean;
  /** Structured label->value map rendered individually in emails and WhatsApp summaries */
  serviceDetails?: Record<string, string>;
}

export interface EmailDeliveryStatus {
  sent: boolean;
  recipient: string;
  reason?: 'delivered' | 'not_configured' | 'provider_error' | 'filtered' | 'network_error';
  clientConfirmationSent?: boolean;
  error?: string;
}

export interface WhatsAppDeliveryStatus {
  sent: boolean;
  mode: 'cloud_api' | 'fallback';
  recipient: string;
  prefillUrl: string;
  error?: string;
}

export interface ContactDeliveryResult {
  ok: boolean;
  inquiryId: string;
  inquiryLabel: string;
  timestamp: string;
  firestoreSaved: boolean;
  email: EmailDeliveryStatus;
  whatsapp: WhatsAppDeliveryStatus;
  mailtoFallbackUrl: string;
  formattedMessage: string;
}

function getFirestoreCollection(type: InquiryType): 'consultations' | 'free_audits' | 'contact_messages' {
  if (type === 'consultation' || type === 'strategy' || type === 'voice-agents') return 'consultations';
  if (type === 'audit') return 'free_audits';
  return 'contact_messages';
}

const LABEL_MAP: Record<InquiryType, string> = {
  contact: 'Contact Inquiry',
  consultation: 'Consultation Request',
  audit: 'Free AI Audit Request',
  strategy: 'Strategy Call Request',
  quote: 'Custom Project Quote Request',
  'logo-branding': 'Logo Design & Brand Identity Brief',
  'social-media': 'Social Media Management Inquiry',
  'ai-automation': 'AI Automation Project Brief',
  'voice-agents': 'Voice Agents Consultation Request',
  'web-development': 'Web Development Project Brief',
};

function sanitizeServiceDetails(raw?: Record<string, string>): Record<string, string> | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const entries = Object.entries(raw)
    .map(([k, v]) => [k.trim().slice(0, 60), String(v ?? '').trim().slice(0, 1000)] as const)
    .filter(([k, v]) => k.length > 0 && v.length > 0)
    .slice(0, 25);
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

function buildClientFallbackSummary(payload: InquiryPayload, inquiryId: string): {
  subject: string;
  text: string;
} {
  const label = LABEL_MAP[payload.inquiryType] || 'Contact Inquiry';
  const detailLines = payload.serviceDetails
    ? Object.entries(payload.serviceDetails).map(([k, v]) => `${k}: ${v}`)
    : [];

  const lines = [
    `Hello Floraxen Labs! New ${label}`,
    '',
    `Name: ${payload.name}`,
    ...(payload.company ? [`Company / Brand: ${payload.company}`] : []),
    `Email: ${payload.email}`,
    ...(payload.phone ? [`Phone / WhatsApp: ${payload.phone}`] : []),
    ...(payload.country ? [`Country: ${payload.country}`] : []),
    ...(payload.website ? [`Website: ${payload.website}`] : []),
    ...(payload.interest ? [`Package / Service: ${payload.interest}`] : []),
    ...(payload.industry ? [`Industry: ${payload.industry}`] : []),
    ...(payload.preferredDate
      ? [`Preferred Slot: ${payload.preferredDate}${payload.preferredTime ? ` at ${payload.preferredTime}` : ''}`]
      : []),
    ...(payload.budgetRange ? [`Budget: ${payload.budgetRange}`] : []),
    ...detailLines,
    ...(payload.challenges ? [`Challenges: ${payload.challenges}`] : []),
    ...(payload.goals ? [`Goals: ${payload.goals}`] : []),
    ...(payload.message ? [`Notes: ${payload.message}`] : []),
    '',
    `Ref: ${inquiryId}`,
  ];

  return {
    subject: `New ${label} — ${payload.name}${payload.company ? ` (${payload.company})` : ''}`,
    text: lines.join('\n'),
  };
}

export async function submitCentralizedInquiry(
  payload: InquiryPayload
): Promise<ContactDeliveryResult> {
  const cleanDetails = sanitizeServiceDetails(payload.serviceDetails);

  const cleanPayload: InquiryPayload = {
    ...payload,
    name: payload.name.trim(),
    company: payload.company?.trim() || '',
    email: payload.email.trim(),
    phone: payload.phone?.trim() || '',
    country: payload.country?.trim() || '',
    website: payload.website?.trim() || '',
    interest: payload.interest?.trim() || '',
    industry: payload.industry?.trim() || '',
    preferredDate: payload.preferredDate?.trim() || '',
    preferredTime: payload.preferredTime?.trim() || '',
    budgetRange: payload.budgetRange?.trim() || '',
    challenges: payload.challenges?.trim() || '',
    goals: payload.goals?.trim() || '',
    message: payload.message?.trim() || '',
    sourcePage: payload.sourcePage || (typeof window !== 'undefined' ? window.location.pathname : '/'),
    ...(cleanDetails ? { serviceDetails: cleanDetails } : {}),
  };

  // Format readable specification summary for Firestore contact_messages compatibility
  const formattedSpecsForFirestore = cleanDetails
    ? [
        ...Object.entries(cleanDetails).map(([k, v]) => `${k}: ${v}`),
        cleanPayload.message ? `\nAdditional Notes:\n${cleanPayload.message}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    : cleanPayload.message;

  let firestoreSaved = false;
  if (db) {
    try {
      const targetCollection = getFirestoreCollection(cleanPayload.inquiryType);
      const recordData =
        targetCollection === 'consultations'
          ? {
              firstName: cleanPayload.name.slice(0, 160),
              name: cleanPayload.name.slice(0, 160),
              company: (cleanPayload.company || '').slice(0, 160),
              email: cleanPayload.email.slice(0, 200),
              phone: (cleanPayload.phone || '').slice(0, 60),
              country: (cleanPayload.country || '').slice(0, 100),
              website: (cleanPayload.website || '').slice(0, 300),
              ...(cleanPayload.industry ? { industry: cleanPayload.industry.slice(0, 160) } : {}),
              ...(payload.agentType ? { agentType: payload.agentType.trim().slice(0, 80) } : {}),
              ...(payload.callVolume ? { callVolume: payload.callVolume.trim().slice(0, 120) } : {}),
              ...(payload.languages ? { languages: payload.languages.trim().slice(0, 240) } : {}),
              ...(payload.integrations ? { integrations: payload.integrations.trim().slice(0, 1000) } : {}),
              preferredDate: (cleanPayload.preferredDate || '').slice(0, 60),
              preferredTime: (cleanPayload.preferredTime || '').slice(0, 60),
              challenges: (cleanPayload.challenges || cleanPayload.message || '').slice(0, 4000),
              ...(cleanPayload.goals ? { goals: cleanPayload.goals.slice(0, 4000) } : {}),
              budgetRange: (cleanPayload.budgetRange || '').slice(0, 120),
              inquiryType: cleanPayload.inquiryType.slice(0, 40),
              sourcePage: (cleanPayload.sourcePage || '/').slice(0, 200),
              createdAt: serverTimestamp(),
            }
          : {
              inquiryType: cleanPayload.inquiryType.slice(0, 40),
              name: cleanPayload.name.slice(0, 160),
              company: (cleanPayload.company || '').slice(0, 160),
              email: cleanPayload.email.slice(0, 200),
              phone: (cleanPayload.phone || '').slice(0, 60),
              country: (cleanPayload.country || '').slice(0, 100),
              website: (cleanPayload.website || '').slice(0, 300),
              interest: (cleanPayload.interest || '').slice(0, 160),
              industry: (cleanPayload.industry || '').slice(0, 160),
              preferredDate: (cleanPayload.preferredDate || '').slice(0, 60),
              preferredTime: (cleanPayload.preferredTime || '').slice(0, 60),
              budgetRange: (cleanPayload.budgetRange || '').slice(0, 120),
              challenges: (cleanPayload.challenges || '').slice(0, 4000),
              goals: (cleanPayload.goals || '').slice(0, 4000),
              message: (formattedSpecsForFirestore || '').slice(0, 5000),
              sourcePage: (cleanPayload.sourcePage || '/').slice(0, 200),
              createdAt: serverTimestamp(),
            };

      await addDoc(collection(db, targetCollection), recordData);
      firestoreSaved = true;
    } catch (err) {
      console.error('Firestore lead record save skipped/failed:', err);
      if (payload.requirePersistentStorage) {
        throw new Error(
          `We could not save your consultation request to our database right now. Please try again or reach us directly on WhatsApp (${CONTACT_INFO.whatsappDisplay}).`
        );
      }
    }
  } else if (payload.requirePersistentStorage) {
    throw new Error(
      `Database storage is not configured on this environment yet. Please contact us directly on WhatsApp (${CONTACT_INFO.whatsappDisplay}) or email (${CONTACT_INFO.email}).`
    );
  }

  const localRefId = `FLX-${Date.now().toString(36).toUpperCase()}`;
  const fallback = buildClientFallbackSummary(cleanPayload, localRefId);
  const localWhatsAppUrl = buildWhatsAppUrl(fallback.text);
  const localMailtoUrl = buildMailtoUrl(fallback.subject, fallback.text);

  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cleanPayload),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status >= 500 || response.status === 404) {
        return {
          ok: true,
          inquiryId: localRefId,
          inquiryLabel: LABEL_MAP[cleanPayload.inquiryType] || 'Inquiry',
          timestamp: new Date().toISOString(),
          firestoreSaved,
          email: {
            sent: false,
            recipient: CONTACT_INFO.email,
            reason: 'network_error',
            error: `Backend email endpoint returned HTTP ${response.status}.`,
          },
          whatsapp: {
            sent: false,
            mode: 'fallback',
            recipient: CONTACT_INFO.whatsappDisplay,
            prefillUrl: localWhatsAppUrl,
          },
          mailtoFallbackUrl: localMailtoUrl,
          formattedMessage: fallback.text,
        };
      }

      const errMessage =
        (data && typeof data.error === 'string' && data.error) ||
        `Please review your details and try again (HTTP ${response.status}).`;
      throw new Error(errMessage);
    }

    if (data && data.ok) {
      return {
        ok: true,
        inquiryId: data.inquiryId || localRefId,
        inquiryLabel: data.inquiryLabel || LABEL_MAP[cleanPayload.inquiryType] || 'Inquiry',
        timestamp: data.timestamp || new Date().toISOString(),
        firestoreSaved,
        email: data.email || {
          sent: false,
          recipient: CONTACT_INFO.email,
          reason: 'not_configured',
        },
        whatsapp: data.whatsapp || {
          sent: false,
          mode: 'fallback',
          recipient: CONTACT_INFO.whatsappDisplay,
          prefillUrl: localWhatsAppUrl,
        },
        mailtoFallbackUrl: data.mailtoFallbackUrl || localMailtoUrl,
        formattedMessage: data.formattedMessage || fallback.text,
      };
    }
  } catch (err) {
    if (err instanceof Error && !err.message.includes('Failed to fetch') && !err.message.includes('NetworkError')) {
      throw err;
    }

    return {
      ok: true,
      inquiryId: localRefId,
      inquiryLabel: LABEL_MAP[cleanPayload.inquiryType] || 'Inquiry',
      timestamp: new Date().toISOString(),
      firestoreSaved,
      email: {
        sent: false,
        recipient: CONTACT_INFO.email,
        reason: 'network_error',
        error: 'Could not reach automated email endpoint.',
      },
      whatsapp: {
        sent: false,
        mode: 'fallback',
        recipient: CONTACT_INFO.whatsappDisplay,
        prefillUrl: localWhatsAppUrl,
      },
      mailtoFallbackUrl: localMailtoUrl,
      formattedMessage: fallback.text,
    };
  }

  return {
    ok: true,
    inquiryId: localRefId,
    inquiryLabel: LABEL_MAP[cleanPayload.inquiryType] || 'Inquiry',
    timestamp: new Date().toISOString(),
    firestoreSaved,
    email: {
      sent: false,
      recipient: CONTACT_INFO.email,
      reason: 'not_configured',
    },
    whatsapp: {
      sent: false,
      mode: 'fallback',
      recipient: CONTACT_INFO.whatsappDisplay,
      prefillUrl: localWhatsAppUrl,
    },
    mailtoFallbackUrl: localMailtoUrl,
    formattedMessage: fallback.text,
  };
}
