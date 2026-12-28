import type { User } from 'firebase/auth';

export type LifecycleEmailEvent =
  | 'affiliate_welcome'
  | 'application_received'
  | 'employee_accepted'
  | 'employee_rejected'
  | 'founder_test_welcome';

export interface NotifyEmailResult {
  ok: boolean;
  sent: boolean;
  event?: LifecycleEmailEvent;
  provider?: 'gmail_smtp' | 'resend';
  reason?:
    | 'delivered'
    | 'not_configured'
    | 'provider_error'
    | 'unauthorized'
    | 'invalid_request'
    | 'rate_limited'
    | 'network_error';
  recipient?: string;
  adminCopySent?: boolean;
  message?: string;
  error?: string;
}

async function postNotifyEmail(
  payload: Record<string, unknown>,
  user?: User | null,
  timeoutMs = 15000
): Promise<NotifyEmailResult> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (user) {
    try {
      const idToken = await user.getIdToken();
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }
    } catch {
      // Proceed; server will respond with clear unauthorized error if token required
    }
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch('/api/notify-email', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = (await resp.json().catch(() => null)) as NotifyEmailResult | null;
    if (!data) {
      return {
        ok: false,
        sent: false,
        reason: 'network_error',
        error: 'Could not read response from email service.',
      };
    }
    return data;
  } catch (err) {
    return {
      ok: false,
      sent: false,
      reason: 'network_error',
      error: err instanceof Error && err.name === 'AbortError'
        ? 'Email delivery timed out — you can resend it anytime.'
        : 'Unable to reach email service right now.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export function sendAffiliateWelcomeEmail(
  user: User,
  details: {
    fullName: string;
    email: string;
    affiliateCode: string;
    country: string;
    whatsapp: string;
    bkashNumber: string;
    altPaymentMethod?: string;
    altPaymentAccount?: string;
    joinedDate?: string;
  }
): Promise<NotifyEmailResult> {
  return postNotifyEmail({ event: 'affiliate_welcome', ...details }, user);
}

export function sendApplicationReceivedEmail(details: {
  fullName: string;
  email: string;
  trackingCode: string;
  positionApplied: string;
  department: string;
  employmentType: string;
  workSetup: string;
  phone: string;
  submittedDate?: string;
}): Promise<NotifyEmailResult> {
  return postNotifyEmail({ event: 'application_received', ...details }, null);
}

export function sendEmployeeAcceptedEmail(
  adminUser: User,
  details: {
    fullName: string;
    officialEmail: string;
    personalEmail?: string;
    employeeCode: string;
    designation: string;
    department: string;
    employmentType: string;
    joiningDate?: string;
    salaryText?: string;
    commissionText?: string;
    trackingCode?: string;
    tempPassword?: string;
  }
): Promise<NotifyEmailResult> {
  return postNotifyEmail({ event: 'employee_accepted', ...details }, adminUser);
}

export function sendEmployeeRejectedEmail(
  adminUser: User,
  details: {
    fullName: string;
    email: string;
    trackingCode: string;
    positionApplied: string;
    reasonLabel?: string;
    decisionMessage: string;
    reviewedDate?: string;
  }
): Promise<NotifyEmailResult> {
  return postNotifyEmail({ event: 'employee_rejected', ...details }, adminUser);
}

export function sendFounderTestWelcomeEmail(adminUser: User): Promise<NotifyEmailResult> {
  return postNotifyEmail({ event: 'founder_test_welcome' }, adminUser);
}
