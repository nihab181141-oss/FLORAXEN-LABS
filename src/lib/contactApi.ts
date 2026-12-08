import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { buildMailtoUrl, buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';

export type InquiryType = 'contact' | 'consultation' | 'audit' | 'strategy' | 'quote';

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
}

export interface EmailDeliveryStatus {
  sent: boolean;
  recipient: string;
  reason?: 'delivered' | 'not_configured' | 'provider_error' | 'filtered' | 'network_error';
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
  if (type === 'consultation' || type === 'strategy') return 'consultations';
  if (type === 'audit') return 'free_audits';
  return 'contact_messages';
}

function buildClientFallbackSummary(payload: InquiryPayload, inquiryId: string): {
  subject: string;
  text: string;
} {
  const labelMap: Record<InquiryType, string> = {
    contact: 'Contact Inquiry',
    consultation: 'Consultation Request',
    audit: 'Free AI Audit Request',
    strategy: 'Strategy Call Request',
    quote: 'Custom Project Quote Request',
  };
  const label = labelMap[payload.inquiryType] || 'Contact Inquiry';
  const lines = [
    `Hello Floraxen Labs! New ${label}`,
    '',
    `Name: ${payload.name}`,
    ...(payload.company ? [`Company: ${payload.company}`] : []),
    `Email: ${payload.email}`,
    ...(payload.phone ? [`Phone: ${payload.phone}`] : []),
    ...(payload.country ? [`Country: ${payload.country}`] : []),
    ...(payload.interest ? [`Interest: ${payload.interest}`] : []),
    ...(payload.industry ? [`Industry: ${payload.industry}`] : []),
    ...(payload.preferredDate
      ? [`Preferred Slot: ${payload.preferredDate}${payload.preferredTime ? ` at ${payload.preferredTime}` : ''}`]
      : []),
    ...(payload.budgetRange ? [`Budget: ${payload.budgetRange}`] : []),
    ...(payload.challenges ? [`Challenges: ${payload.challenges}`] : []),
    ...(payload.goals ? [`Goals: ${payload.goals}`] : []),
    ...(payload.message ? [`Message: ${payload.message}`] : []),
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
  };

  let firestoreSaved = false;
  if (db) {
    try {
      const targetCollection = getFirestoreCollection(cleanPayload.inquiryType);
      const recordData =
        targetCollection === 'consultations'
          ? {
              firstName: cleanPayload.name,
              name: cleanPayload.name,
              company: cleanPayload.company,
              email: cleanPayload.email,
              phone: cleanPayload.phone,
              country: cleanPayload.country,
              website: cleanPayload.website,
              preferredDate: cleanPayload.preferredDate,
              preferredTime: cleanPayload.preferredTime,
              challenges: cleanPayload.challenges || cleanPayload.message,
              budgetRange: cleanPayload.budgetRange,
              inquiryType: cleanPayload.inquiryType,
              createdAt: serverTimestamp(),
            }
          : {
              ...cleanPayload,
              createdAt: serverTimestamp(),
            };

      await addDoc(collection(db, targetCollection), recordData);
      firestoreSaved = true;
    } catch (err) {
      console.error('Firestore lead record save skipped/failed:', err);
    }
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
          inquiryLabel: 'Inquiry',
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
        inquiryLabel: data.inquiryLabel || 'Inquiry',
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
      inquiryLabel: 'Inquiry',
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
    inquiryLabel: 'Inquiry',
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
