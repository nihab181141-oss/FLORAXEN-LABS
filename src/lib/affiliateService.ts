import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { createUserWithEmailAndPassword, type User } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import {
  DEFAULT_AFFILIATE_SETTINGS,
  type AffiliateAccountStatus,
  type AffiliateCommissionRecord,
  type AffiliateCurrency,
  type AffiliateNotificationRecord,
  type AffiliatePayoutRecord,
  type AffiliateRecord,
  type AffiliateReferralRecord,
  type AffiliateSettingsRecord,
  type CommissionPaymentStatus,
  type ReferralProjectStage,
} from '@/types/affiliate';
import {
  generateAffiliateCode,
  generateReferralCode,
  generateTransactionCode,
} from '@/lib/affiliateFinance';
import {
  generateTempPassword,
  getCurrentMonthKey,
  getTimestampMs,
  makeSafeId,
} from '@/lib/portalFinance';

const COLLECTIONS = {
  settings: 'affiliateSettings',
  affiliates: 'affiliates',
  referrals: 'affiliateReferrals',
  commissions: 'affiliateCommissions',
  payouts: 'affiliatePayouts',
  notifications: 'affiliateNotifications',
  auditLogs: 'auditLogs',
} as const;

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== null) {
      if (typeof v === 'string') {
        if (v.trim() !== '') {
          out[k] = v.trim();
        }
      } else {
        out[k] = v;
      }
    }
  }
  return out as Partial<T>;
}

function sortByFieldDesc<T>(items: T[], field: keyof T): T[] {
  return [...items].sort((a, b) => getTimestampMs(b[field]) - getTimestampMs(a[field]));
}

function addAuditEntryInBatch(
  batch: ReturnType<typeof writeBatch>,
  actor: { uid: string; email: string },
  action: string,
  entityType: string,
  entityId: string,
  summary: string
) {
  const logId = makeSafeId('alog');
  batch.set(doc(db, COLLECTIONS.auditLogs, logId), {
    id: logId,
    actorId: actor.uid,
    actorEmail: actor.email.toLowerCase(),
    actorRole: 'admin',
    action: action.slice(0, 80),
    entityType: entityType.slice(0, 60),
    entityId: entityId.slice(0, 128),
    summary: summary.slice(0, 400),
    createdAt: serverTimestamp(),
  });
}

// =============================================================================
// 1. PROGRAM SETTINGS (affiliateSettings/global)
// =============================================================================

export function subscribeAffiliateSettings(
  onChange: (settings: AffiliateSettingsRecord) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, COLLECTIONS.settings, 'global'),
    (snap) => {
      if (!snap.exists()) {
        onChange({ ...DEFAULT_AFFILIATE_SETTINGS, updatedAt: null });
        return;
      }
      const data = snap.data() as Partial<AffiliateSettingsRecord>;
      onChange({
        ...DEFAULT_AFFILIATE_SETTINGS,
        ...data,
        exchangeRates: {
          ...DEFAULT_AFFILIATE_SETTINGS.exchangeRates,
          ...(data.exchangeRates || {}),
        },
        earningExamples:
          Array.isArray(data.earningExamples) && data.earningExamples.length > 0
            ? data.earningExamples
            : DEFAULT_AFFILIATE_SETTINGS.earningExamples,
        updatedAt: data.updatedAt ?? null,
      });
    },
    (err) => {
      if (onError) onError(err);
      else onChange({ ...DEFAULT_AFFILIATE_SETTINGS, updatedAt: null });
    }
  );
}

export async function saveAffiliateSettings(
  updates: Omit<AffiliateSettingsRecord, 'updatedAt' | 'updatedBy'>,
  adminEmail: string
): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.settings, 'global'), {
    ...updates,
    updatedBy: adminEmail.toLowerCase(),
    updatedAt: serverTimestamp(),
  });
}

// =============================================================================
// 2. AFFILIATE ACCOUNTS & INSTANT SELF-REGISTRATION
// =============================================================================

export interface AffiliateRegistrationInput {
  fullName: string;
  whatsapp: string;
  country: string;
  email: string;
  facebookUrl: string;
  bkashNumber: string;
  altContact?: string;
  altPaymentMethod?: string;
  altPaymentAccount?: string;
  experience?: string;
  clientPlan?: string;
  notes?: string;
}

/**
 * Registers an affiliate immediately: creates a Firebase Auth user on the primary
 * auth instance (signing them in right away), writes their Firestore profile with
 * a unique FLX##### code, and dispatches welcome + admin notifications.
 * The generated 1st password is returned once in-memory and NEVER stored in Firestore.
 */
export async function registerAffiliateAccount(
  input: AffiliateRegistrationInput
): Promise<{ affiliate: AffiliateRecord; initialPassword: string }> {
  const emailLower = input.email.trim().toLowerCase();
  const initialPassword = generateTempPassword(12);
  const affiliateCode = generateAffiliateCode();

  const credential = await createUserWithEmailAndPassword(auth, emailLower, initialPassword);
  const uid = credential.user.uid;

  const baseRecord = stripUndefined({
    id: uid,
    affiliateCode,
    role: 'affiliate' as const,
    status: 'active' as const,
    fullName: input.fullName,
    email: emailLower,
    whatsapp: input.whatsapp,
    country: input.country,
    facebookUrl: input.facebookUrl,
    bkashNumber: input.bkashNumber,
    altContact: input.altContact,
    altPaymentMethod: input.altPaymentMethod,
    altPaymentAccount: input.altPaymentAccount,
    experience: input.experience,
    clientPlan: input.clientPlan,
    notes: input.notes,
  });

  const batch = writeBatch(db);
  batch.set(doc(db, COLLECTIONS.affiliates, uid), {
    ...baseRecord,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  });

  const welcomeId = makeSafeId('antf');
  batch.set(doc(db, COLLECTIONS.notifications, welcomeId), {
    id: welcomeId,
    recipientId: uid,
    recipientRole: 'affiliate',
    type: 'registration',
    title: 'Welcome to Floraxen Labs Affiliate Program!',
    message: `Your affiliate account (${affiliateCode}) is active. Start submitting genuine client referrals from My Referrals to earn rewards on completed projects.`,
    link: '/affiliate/dashboard/referrals',
    isRead: false,
    createdBy: uid,
    createdAt: serverTimestamp(),
  });

  const adminNtfId = makeSafeId('antf');
  batch.set(doc(db, COLLECTIONS.notifications, adminNtfId), {
    id: adminNtfId,
    recipientId: 'ADMIN',
    recipientRole: 'admin',
    type: 'registration',
    title: 'New Affiliate Registered',
    message: `${input.fullName.trim()} (${affiliateCode}) from ${input.country.trim()} joined the Global Affiliate Program.`,
    link: '/admin/affiliates/accounts',
    isRead: false,
    createdBy: uid,
    createdAt: serverTimestamp(),
  });

  await batch.commit();

  return {
    affiliate: {
      ...(baseRecord as AffiliateRecord),
      createdAt: null,
      updatedAt: null,
      lastLoginAt: null,
    },
    initialPassword,
  };
}

export interface AffiliateGoogleRegistrationInput {
  fullName: string;
  whatsapp: string;
  country: string;
  facebookUrl: string;
  bkashNumber: string;
  altContact?: string;
  altPaymentMethod?: string;
  altPaymentAccount?: string;
  experience?: string;
  clientPlan?: string;
  notes?: string;
}

/**
 * Registers an already signed-in Google user as an active Affiliate immediately.
 * Zero passwords are created, shown, or stored.
 */
export async function registerAffiliateWithGoogle(
  user: User,
  input: AffiliateGoogleRegistrationInput
): Promise<{ affiliate: AffiliateRecord }> {
  if (!user.email) {
    throw new Error('Your Google account does not have an email address.');
  }
  const emailLower = user.email.trim().toLowerCase();
  const uid = user.uid;
  const affiliateCode = generateAffiliateCode();

  const baseRecord = stripUndefined({
    id: uid,
    affiliateCode,
    role: 'affiliate' as const,
    status: 'active' as const,
    fullName: input.fullName,
    email: emailLower,
    whatsapp: input.whatsapp,
    country: input.country,
    facebookUrl: input.facebookUrl,
    bkashNumber: input.bkashNumber,
    altContact: input.altContact,
    altPaymentMethod: input.altPaymentMethod,
    altPaymentAccount: input.altPaymentAccount,
    experience: input.experience,
    clientPlan: input.clientPlan,
    notes: input.notes,
  });

  const batch = writeBatch(db);
  batch.set(doc(db, COLLECTIONS.affiliates, uid), {
    ...baseRecord,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  });

  const welcomeId = makeSafeId('antf');
  batch.set(doc(db, COLLECTIONS.notifications, welcomeId), {
    id: welcomeId,
    recipientId: uid,
    recipientRole: 'affiliate',
    type: 'registration',
    title: 'Welcome to Floraxen Labs Affiliate Program!',
    message: `Your affiliate account (${affiliateCode}) is active. Sign in anytime with Google — no password needed.`,
    link: '/affiliate/dashboard/referrals',
    isRead: false,
    createdBy: uid,
    createdAt: serverTimestamp(),
  });

  const adminNtfId = makeSafeId('antf');
  batch.set(doc(db, COLLECTIONS.notifications, adminNtfId), {
    id: adminNtfId,
    recipientId: 'ADMIN',
    recipientRole: 'admin',
    type: 'registration',
    title: 'New Affiliate Registered',
    message: `${input.fullName.trim()} (${affiliateCode}) from ${input.country.trim()} joined via Google Sign-In.`,
    link: '/admin/affiliates/accounts',
    isRead: false,
    createdBy: uid,
    createdAt: serverTimestamp(),
  });

  await batch.commit();

  return {
    affiliate: {
      ...(baseRecord as AffiliateRecord),
      createdAt: null,
      updatedAt: null,
      lastLoginAt: null,
    },
  };
}

export async function getAffiliateByUid(uid: string): Promise<AffiliateRecord | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.affiliates, uid));
  if (!snap.exists()) return null;
  return { ...(snap.data() as AffiliateRecord), id: snap.id };
}

export function subscribeAffiliateSelf(
  uid: string,
  onChange: (affiliate: AffiliateRecord | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, COLLECTIONS.affiliates, uid),
    (snap) => {
      if (!snap.exists()) {
        onChange(null);
        return;
      }
      onChange({ ...(snap.data() as AffiliateRecord), id: snap.id });
    },
    (err) => onError?.(err)
  );
}

export function subscribeAllAffiliates(
  onChange: (affiliates: AffiliateRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, COLLECTIONS.affiliates), limit(500));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ ...(d.data() as AffiliateRecord), id: d.id }));
      onChange(sortByFieldDesc(rows, 'createdAt'));
    },
    (err) => onError?.(err)
  );
}

export async function recordAffiliateLogin(uid: string): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.affiliates, uid), {
    lastLoginAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateAffiliateSelf(
  uid: string,
  updates: {
    whatsapp?: string;
    facebookUrl?: string;
    altContact?: string;
    altPaymentMethod?: string;
    altPaymentAccount?: string;
    experience?: string;
    clientPlan?: string;
    notes?: string;
  }
): Promise<void> {
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.whatsapp && updates.whatsapp.trim().length >= 5) {
    payload.whatsapp = updates.whatsapp.trim();
  }
  if (updates.facebookUrl && updates.facebookUrl.trim().length >= 4) {
    payload.facebookUrl = updates.facebookUrl.trim();
  }
  if (updates.altContact !== undefined) payload.altContact = updates.altContact.trim();
  if (updates.altPaymentMethod !== undefined) payload.altPaymentMethod = updates.altPaymentMethod.trim();
  if (updates.altPaymentAccount !== undefined) payload.altPaymentAccount = updates.altPaymentAccount.trim();
  if (updates.experience !== undefined) payload.experience = updates.experience.trim();
  if (updates.clientPlan !== undefined) payload.clientPlan = updates.clientPlan.trim();
  if (updates.notes !== undefined) payload.notes = updates.notes.trim();

  await updateDoc(doc(db, COLLECTIONS.affiliates, uid), payload);
}

export async function updateAffiliateAccountStatus(
  affiliate: AffiliateRecord,
  status: AffiliateAccountStatus,
  admin: { uid: string; email: string }
): Promise<void> {
  const batch = writeBatch(db);
  batch.update(doc(db, COLLECTIONS.affiliates, affiliate.id), {
    status,
    updatedAt: serverTimestamp(),
  });
  addAuditEntryInBatch(
    batch,
    admin,
    'affiliate_status_change',
    'affiliate',
    affiliate.id,
    `Changed affiliate ${affiliate.affiliateCode} (${affiliate.fullName}) status to ${status}.`
  );
  await batch.commit();
}

export async function updateAffiliateAdminDetails(
  affiliate: AffiliateRecord,
  updates: {
    fullName?: string;
    whatsapp?: string;
    country?: string;
    bkashNumber?: string;
    altPaymentMethod?: string;
    altPaymentAccount?: string;
    notes?: string;
  },
  admin: { uid: string; email: string }
): Promise<void> {
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.fullName && updates.fullName.trim().length >= 2) clean.fullName = updates.fullName.trim();
  if (updates.whatsapp && updates.whatsapp.trim().length >= 5) clean.whatsapp = updates.whatsapp.trim();
  if (updates.country && updates.country.trim().length >= 2) clean.country = updates.country.trim();
  if (updates.bkashNumber && updates.bkashNumber.trim().length >= 4) clean.bkashNumber = updates.bkashNumber.trim();
  if (updates.altPaymentMethod !== undefined) clean.altPaymentMethod = updates.altPaymentMethod.trim();
  if (updates.altPaymentAccount !== undefined) clean.altPaymentAccount = updates.altPaymentAccount.trim();
  if (updates.notes !== undefined) clean.notes = updates.notes.trim();

  const batch = writeBatch(db);
  batch.update(doc(db, COLLECTIONS.affiliates, affiliate.id), clean);
  addAuditEntryInBatch(
    batch,
    admin,
    'affiliate_profile_update',
    'affiliate',
    affiliate.id,
    `Updated profile details for affiliate ${affiliate.affiliateCode} (${affiliate.fullName}).`
  );
  await batch.commit();
}

// =============================================================================
// 3. CLIENT REFERRALS
// =============================================================================

export interface NewReferralInput {
  clientName: string;
  description: string;
  contactPerson?: string;
  clientEmail?: string;
  clientPhone?: string;
  website?: string;
  socialUrl?: string;
  requiredService?: string;
  estimatedRequirements?: string;
  additionalNotes?: string;
}

export async function submitAffiliateReferral(
  affiliate: AffiliateRecord,
  input: NewReferralInput
): Promise<string> {
  const refId = makeSafeId('aref');
  const referralCode = generateReferralCode();

  const docData = stripUndefined({
    id: refId,
    referralCode,
    affiliateUid: affiliate.id,
    affiliateCode: affiliate.affiliateCode,
    affiliateName: affiliate.fullName,
    affiliateEmail: affiliate.email,
    clientName: input.clientName,
    description: input.description,
    contactPerson: input.contactPerson,
    clientEmail: input.clientEmail,
    clientPhone: input.clientPhone,
    website: input.website,
    socialUrl: input.socialUrl,
    requiredService: input.requiredService,
    estimatedRequirements: input.estimatedRequirements,
    additionalNotes: input.additionalNotes,
    status: 'Pending Review' as const,
    projectStage: 'Pending Review' as const,
  });

  const batch = writeBatch(db);
  batch.set(doc(db, COLLECTIONS.referrals, refId), {
    ...docData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const ntfId = makeSafeId('antf');
  batch.set(doc(db, COLLECTIONS.notifications, ntfId), {
    id: ntfId,
    recipientId: 'ADMIN',
    recipientRole: 'admin',
    type: 'referral_submitted',
    title: 'New Client Referral Submitted',
    message: `${affiliate.fullName} (${affiliate.affiliateCode}) referred "${input.clientName.trim()}" (${referralCode}).`,
    link: '/admin/affiliates/referrals',
    isRead: false,
    createdBy: affiliate.id,
    createdAt: serverTimestamp(),
  });

  await batch.commit();
  return referralCode;
}

export function subscribeReferralsForAffiliate(
  affiliateUid: string,
  onChange: (referrals: AffiliateReferralRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  // Single-field where query + client-side sort avoids composite index requirement
  const q = query(
    collection(db, COLLECTIONS.referrals),
    where('affiliateUid', '==', affiliateUid),
    limit(300)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ ...(d.data() as AffiliateReferralRecord), id: d.id }));
      onChange(sortByFieldDesc(rows, 'createdAt'));
    },
    (err) => onError?.(err)
  );
}

export function subscribeAllAffiliateReferrals(
  onChange: (referrals: AffiliateReferralRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, COLLECTIONS.referrals), limit(500));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ ...(d.data() as AffiliateReferralRecord), id: d.id }));
      onChange(sortByFieldDesc(rows, 'createdAt'));
    },
    (err) => onError?.(err)
  );
}

export async function approveAffiliateReferral(
  referral: AffiliateReferralRecord,
  admin: { uid: string; email: string },
  adminNotes?: string
): Promise<void> {
  const batch = writeBatch(db);
  const updatePayload: Record<string, unknown> = {
    status: 'Approved',
    projectStage: 'Referral Approved',
    reviewedBy: admin.email.toLowerCase(),
    reviewedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (adminNotes && adminNotes.trim()) {
    updatePayload.adminNotes = adminNotes.trim();
  }
  batch.update(doc(db, COLLECTIONS.referrals, referral.id), updatePayload);

  const ntfId = makeSafeId('antf');
  batch.set(doc(db, COLLECTIONS.notifications, ntfId), {
    id: ntfId,
    recipientId: referral.affiliateUid,
    recipientRole: 'affiliate',
    type: 'referral_approved',
    title: `Referral Approved: ${referral.clientName}`,
    message: `Great news! Your referral ${referral.referralCode} for "${referral.clientName}" has been approved. Our team will contact the client and keep your stage tracker updated.`,
    link: '/affiliate/dashboard/referrals',
    isRead: false,
    createdBy: admin.uid,
    createdAt: serverTimestamp(),
  });

  addAuditEntryInBatch(
    batch,
    admin,
    'referral_approved',
    'affiliateReferral',
    referral.id,
    `Approved referral ${referral.referralCode} (${referral.clientName}) from ${referral.affiliateCode}.`
  );
  await batch.commit();
}

export async function rejectAffiliateReferral(
  referral: AffiliateReferralRecord,
  reason: string,
  admin: { uid: string; email: string },
  adminNotes?: string
): Promise<void> {
  const cleanReason = reason.trim();
  const batch = writeBatch(db);
  const updatePayload: Record<string, unknown> = {
    status: 'Rejected',
    projectStage: 'Rejected',
    rejectionReason: cleanReason,
    reviewedBy: admin.email.toLowerCase(),
    reviewedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (adminNotes && adminNotes.trim()) {
    updatePayload.adminNotes = adminNotes.trim();
  }
  batch.update(doc(db, COLLECTIONS.referrals, referral.id), updatePayload);

  const ntfId = makeSafeId('antf');
  batch.set(doc(db, COLLECTIONS.notifications, ntfId), {
    id: ntfId,
    recipientId: referral.affiliateUid,
    recipientRole: 'affiliate',
    type: 'referral_rejected',
    title: `Referral Update: ${referral.clientName}`,
    message: `Your referral ${referral.referralCode} could not be approved. Reason: ${cleanReason}`,
    link: '/affiliate/dashboard/referrals',
    isRead: false,
    createdBy: admin.uid,
    createdAt: serverTimestamp(),
  });

  addAuditEntryInBatch(
    batch,
    admin,
    'referral_rejected',
    'affiliateReferral',
    referral.id,
    `Rejected referral ${referral.referralCode} (${referral.clientName}): ${cleanReason}`
  );
  await batch.commit();
}

export async function updateReferralProjectStage(
  referral: AffiliateReferralRecord,
  stage: ReferralProjectStage,
  admin: { uid: string; email: string },
  adminNotes?: string
): Promise<void> {
  const batch = writeBatch(db);
  const updatePayload: Record<string, unknown> = {
    projectStage: stage,
    updatedAt: serverTimestamp(),
  };
  if (adminNotes !== undefined) {
    updatePayload.adminNotes = adminNotes.trim();
  }
  batch.update(doc(db, COLLECTIONS.referrals, referral.id), updatePayload);

  if (stage !== referral.projectStage) {
    const ntfId = makeSafeId('antf');
    batch.set(doc(db, COLLECTIONS.notifications, ntfId), {
      id: ntfId,
      recipientId: referral.affiliateUid,
      recipientRole: 'affiliate',
      type: 'project_stage',
      title: `Progress Update: ${referral.clientName}`,
      message: `Referral ${referral.referralCode} moved to "${stage}".`,
      link: '/affiliate/dashboard/referrals',
      isRead: false,
      createdBy: admin.uid,
      createdAt: serverTimestamp(),
    });
  }

  addAuditEntryInBatch(
    batch,
    admin,
    'referral_stage_updated',
    'affiliateReferral',
    referral.id,
    `Moved referral ${referral.referralCode} to stage "${stage}".`
  );
  await batch.commit();
}

// =============================================================================
// 4. COMMISSIONS (DETERMINISTIC ID PREVENTS DOUBLE CREDITING)
// =============================================================================

export interface CreditCommissionInput {
  referral: AffiliateReferralRecord;
  amount: number;
  currency: AffiliateCurrency;
  paymentExplanation?: string;
  internalNote?: string;
  admin: { uid: string; email: string };
}

/**
 * Atomically marks a referral as "Work Completed" and creates an immutable
 * commission entry using deterministic ID `comm_${referral.id}`.
 * Firestore security rules reject duplicate creation of the same commission ID.
 */
export async function creditReferralCommission({
  referral,
  amount,
  currency,
  paymentExplanation,
  internalNote,
  admin,
}: CreditCommissionInput): Promise<string> {
  const roundedAmount = Math.round(amount * 100) / 100;
  if (!(roundedAmount > 0)) {
    throw new Error('Commission amount must be greater than zero.');
  }
  if (referral.status !== 'Approved') {
    throw new Error('Only Approved referrals can be marked Work Completed and credited.');
  }

  const commId = `comm_${referral.id}`;
  const existingSnap = await getDoc(doc(db, COLLECTIONS.commissions, commId));
  if (existingSnap.exists()) {
    throw new Error('Commission has already been credited for this referral.');
  }

  const transactionCode = generateTransactionCode('TXN');
  const batch = writeBatch(db);

  const commData = stripUndefined({
    id: commId,
    transactionCode,
    affiliateUid: referral.affiliateUid,
    affiliateCode: referral.affiliateCode,
    affiliateName: referral.affiliateName,
    affiliateEmail: referral.affiliateEmail,
    referralId: referral.id,
    referralCode: referral.referralCode,
    clientName: referral.clientName,
    projectDescription: referral.description.slice(0, 1500),
    amount: roundedAmount,
    currency,
    paymentExplanation,
    internalNote,
    paymentStatus: 'Unpaid' as const,
    creditedBy: admin.email.toLowerCase(),
  });

  batch.set(doc(db, COLLECTIONS.commissions, commId), {
    ...commData,
    creditedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, COLLECTIONS.referrals, referral.id), {
    projectStage: 'Work Completed',
    completedAt: serverTimestamp(),
    commissionId: commId,
    commissionAmount: roundedAmount,
    commissionCurrency: currency,
    commissionPaymentStatus: 'Unpaid',
    updatedAt: serverTimestamp(),
  });

  const ntfId = makeSafeId('antf');
  batch.set(doc(db, COLLECTIONS.notifications, ntfId), {
    id: ntfId,
    recipientId: referral.affiliateUid,
    recipientRole: 'affiliate',
    type: 'commission_credited',
    title: `Commission Credited: ${referral.clientName}`,
    message: `Work for ${referral.referralCode} ("${referral.clientName}") is complete! ${currency} ${roundedAmount.toLocaleString()} has been added to your unpaid balance (${transactionCode}).`,
    link: '/affiliate/dashboard/earnings',
    isRead: false,
    createdBy: admin.uid,
    createdAt: serverTimestamp(),
  });

  addAuditEntryInBatch(
    batch,
    admin,
    'affiliate_commission_credited',
    'affiliateCommission',
    commId,
    `Credited ${currency} ${roundedAmount} to ${referral.affiliateCode} for ${referral.referralCode} (${transactionCode}).`
  );

  await batch.commit();
  return transactionCode;
}

export function subscribeCommissionsForAffiliate(
  affiliateUid: string,
  onChange: (items: AffiliateCommissionRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, COLLECTIONS.commissions),
    where('affiliateUid', '==', affiliateUid),
    limit(300)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ ...(d.data() as AffiliateCommissionRecord), id: d.id }));
      onChange(sortByFieldDesc(rows, 'creditedAt'));
    },
    (err) => onError?.(err)
  );
}

export function subscribeAllAffiliateCommissions(
  onChange: (items: AffiliateCommissionRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, COLLECTIONS.commissions), limit(500));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ ...(d.data() as AffiliateCommissionRecord), id: d.id }));
      onChange(sortByFieldDesc(rows, 'creditedAt'));
    },
    (err) => onError?.(err)
  );
}

// =============================================================================
// 5. PAYOUTS
// =============================================================================

export interface CreatePayoutInput {
  affiliate: AffiliateRecord;
  commissions: AffiliateCommissionRecord[];
  currency: AffiliateCurrency;
  paymentMethod: string;
  paymentAccount: string;
  monthKey?: string;
  status: CommissionPaymentStatus;
  transactionReference?: string;
  notes?: string;
  admin: { uid: string; email: string };
}

export async function createAffiliatePayout(input: CreatePayoutInput): Promise<string> {
  if (input.commissions.length === 0) {
    throw new Error('Select at least one unpaid commission to create a payout.');
  }
  const totalAmount =
    Math.round(input.commissions.reduce((sum, c) => sum + c.amount, 0) * 100) / 100;
  if (!(totalAmount > 0)) {
    throw new Error('Payout total must be greater than zero.');
  }

  const payoutId = makeSafeId('apay');
  const monthKey = input.monthKey || getCurrentMonthKey();
  const payoutCode = generateTransactionCode(`PAY-${monthKey.replace('-', '')}`);
  const commissionIds = input.commissions.map((c) => c.id);

  const batch = writeBatch(db);
  const payoutDoc = stripUndefined({
    id: payoutId,
    payoutCode,
    affiliateUid: input.affiliate.id,
    affiliateCode: input.affiliate.affiliateCode,
    affiliateName: input.affiliate.fullName,
    affiliateEmail: input.affiliate.email,
    amount: totalAmount,
    currency: input.currency,
    paymentMethod: input.paymentMethod,
    paymentAccount: input.paymentAccount,
    monthKey,
    commissionIds,
    transactionReference: input.transactionReference,
    status: input.status,
    notes: input.notes,
    processedBy: input.admin.email.toLowerCase(),
  });

  batch.set(doc(db, COLLECTIONS.payouts, payoutId), {
    ...payoutDoc,
    ...(input.status === 'Paid' ? { paidAt: serverTimestamp() } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  for (const comm of input.commissions) {
    batch.update(doc(db, COLLECTIONS.commissions, comm.id), {
      paymentStatus: input.status,
      payoutId,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, COLLECTIONS.referrals, comm.referralId), {
      commissionPaymentStatus: input.status,
      updatedAt: serverTimestamp(),
    });
  }

  const ntfId = makeSafeId('antf');
  batch.set(doc(db, COLLECTIONS.notifications, ntfId), {
    id: ntfId,
    recipientId: input.affiliate.id,
    recipientRole: 'affiliate',
    type: 'payout_updated',
    title: `Payout ${input.status}: ${input.currency} ${totalAmount.toLocaleString()}`,
    message: `Payout ${payoutCode} via ${input.paymentMethod} (${input.paymentAccount}) is marked "${input.status}".${
      input.transactionReference ? ` Ref: ${input.transactionReference}` : ''
    }`,
    link: '/affiliate/dashboard/earnings',
    isRead: false,
    createdBy: input.admin.uid,
    createdAt: serverTimestamp(),
  });

  addAuditEntryInBatch(
    batch,
    input.admin,
    'affiliate_payout_created',
    'affiliatePayout',
    payoutId,
    `Created payout ${payoutCode} (${input.status}) for ${input.affiliate.affiliateCode}: ${input.currency} ${totalAmount}.`
  );

  await batch.commit();
  return payoutCode;
}

export async function updateAffiliatePayoutStatus(
  payout: AffiliatePayoutRecord,
  commissions: AffiliateCommissionRecord[],
  status: CommissionPaymentStatus,
  admin: { uid: string; email: string },
  opts?: { transactionReference?: string; notes?: string }
): Promise<void> {
  const batch = writeBatch(db);
  const updateData: Record<string, unknown> = {
    status,
    processedBy: admin.email.toLowerCase(),
    updatedAt: serverTimestamp(),
  };
  if (opts?.transactionReference !== undefined) {
    updateData.transactionReference = opts.transactionReference.trim();
  }
  if (opts?.notes !== undefined) {
    updateData.notes = opts.notes.trim();
  }
  if (status === 'Paid') {
    updateData.paidAt = serverTimestamp();
  }

  batch.update(doc(db, COLLECTIONS.payouts, payout.id), updateData);

  const commStatus: CommissionPaymentStatus = status === 'Failed' ? 'Unpaid' : status;
  for (const commId of payout.commissionIds) {
    const comm = commissions.find((c) => c.id === commId);
    batch.update(doc(db, COLLECTIONS.commissions, commId), {
      paymentStatus: commStatus,
      updatedAt: serverTimestamp(),
    });
    if (comm) {
      batch.update(doc(db, COLLECTIONS.referrals, comm.referralId), {
        commissionPaymentStatus: commStatus,
        updatedAt: serverTimestamp(),
      });
    }
  }

  const ntfId = makeSafeId('antf');
  batch.set(doc(db, COLLECTIONS.notifications, ntfId), {
    id: ntfId,
    recipientId: payout.affiliateUid,
    recipientRole: 'affiliate',
    type: 'payout_updated',
    title: `Payout Status: ${status}`,
    message: `Your payout ${payout.payoutCode} (${payout.currency} ${payout.amount.toLocaleString()}) is now "${status}".${
      opts?.transactionReference ? ` Ref: ${opts.transactionReference.trim()}` : ''
    }`,
    link: '/affiliate/dashboard/earnings',
    isRead: false,
    createdBy: admin.uid,
    createdAt: serverTimestamp(),
  });

  addAuditEntryInBatch(
    batch,
    admin,
    'affiliate_payout_updated',
    'affiliatePayout',
    payout.id,
    `Updated payout ${payout.payoutCode} status to ${status}.`
  );

  await batch.commit();
}

export function subscribePayoutsForAffiliate(
  affiliateUid: string,
  onChange: (items: AffiliatePayoutRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, COLLECTIONS.payouts),
    where('affiliateUid', '==', affiliateUid),
    limit(200)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ ...(d.data() as AffiliatePayoutRecord), id: d.id }));
      onChange(sortByFieldDesc(rows, 'createdAt'));
    },
    (err) => onError?.(err)
  );
}

export function subscribeAllAffiliatePayouts(
  onChange: (items: AffiliatePayoutRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, COLLECTIONS.payouts), limit(400));
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ ...(d.data() as AffiliatePayoutRecord), id: d.id }));
      onChange(sortByFieldDesc(rows, 'createdAt'));
    },
    (err) => onError?.(err)
  );
}

// =============================================================================
// 6. NOTIFICATIONS
// =============================================================================

export function subscribeAffiliateNotifications(
  recipientId: string,
  onChange: (items: AffiliateNotificationRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, COLLECTIONS.notifications),
    where('recipientId', '==', recipientId),
    limit(150)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs.map((d) => ({ ...(d.data() as AffiliateNotificationRecord), id: d.id }));
      onChange(sortByFieldDesc(rows, 'createdAt'));
    },
    (err) => onError?.(err)
  );
}

export async function markAffiliateNotificationRead(id: string): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.notifications, id), { isRead: true });
}

export async function markAllAffiliateNotificationsRead(
  items: AffiliateNotificationRecord[]
): Promise<void> {
  const unread = items.filter((n) => !n.isRead);
  if (unread.length === 0) return;
  const batch = writeBatch(db);
  for (const n of unread.slice(0, 200)) {
    batch.update(doc(db, COLLECTIONS.notifications, n.id), { isRead: true });
  }
  await batch.commit();
}
