import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { makeSafeId } from './portalFinance';
import { createPortalNotification, createPortalTask, writePortalAuditLog } from './portalService';
import type {
  CrmClientRecord,
  CrmFollowUpRecord,
  CrmLeadRecord,
  CrmLeadStage,
  CrmMessageRecord,
  CrmNoteRecord,
  CrmProjectRecord,
  CrmQuotationRecord,
  CrmTransactionRecord,
} from '@/types/crm';
import type { PortalCurrency } from '@/types/portal';

function cleanUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

function clampStr(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function clampOptionalStr(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : undefined;
}

function clampNum(value: unknown, min = 0, max = 1_000_000_000): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.round(n * 100) / 100));
}

function sanitizeIdPart(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 96) || makeSafeId('id').slice(0, 48);
}

// =============================================================================
// REAL-TIME SUBSCRIPTIONS (BOUNDED WITH LIMIT FOR QUOTA EFFICIENCY)
// =============================================================================

export function subscribeCrmLeads(cb: (items: CrmLeadRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'crm_leads'), orderBy('updatedAt', 'desc'), limit(400));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as CrmLeadRecord)),
    (err) => handleFirestoreError(err, OperationType.LIST, 'crm_leads')
  );
}

export function subscribeCrmMessages(cb: (items: CrmMessageRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'crm_messages'), orderBy('createdAt', 'desc'), limit(400));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as CrmMessageRecord)),
    (err) => handleFirestoreError(err, OperationType.LIST, 'crm_messages')
  );
}

export function subscribeCrmQuotations(cb: (items: CrmQuotationRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'crm_quotations'), orderBy('updatedAt', 'desc'), limit(250));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as CrmQuotationRecord)),
    (err) => handleFirestoreError(err, OperationType.LIST, 'crm_quotations')
  );
}

export function subscribeCrmClients(cb: (items: CrmClientRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'crm_clients'), orderBy('updatedAt', 'desc'), limit(300));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as CrmClientRecord)),
    (err) => handleFirestoreError(err, OperationType.LIST, 'crm_clients')
  );
}

export function subscribeCrmProjects(cb: (items: CrmProjectRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'crm_projects'), orderBy('updatedAt', 'desc'), limit(300));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as CrmProjectRecord)),
    (err) => handleFirestoreError(err, OperationType.LIST, 'crm_projects')
  );
}

export function subscribeCrmTransactions(cb: (items: CrmTransactionRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'crm_transactions'), orderBy('transactionDate', 'desc'), limit(500));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as CrmTransactionRecord)),
    (err) => handleFirestoreError(err, OperationType.LIST, 'crm_transactions')
  );
}

export function subscribeCrmFollowUps(cb: (items: CrmFollowUpRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'crm_followups'), orderBy('dueDate', 'asc'), limit(300));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as CrmFollowUpRecord)),
    (err) => handleFirestoreError(err, OperationType.LIST, 'crm_followups')
  );
}

export function subscribeCrmNotes(cb: (items: CrmNoteRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'crm_notes'), orderBy('updatedAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as CrmNoteRecord)),
    (err) => handleFirestoreError(err, OperationType.LIST, 'crm_notes')
  );
}

// =============================================================================
// LEADS CRUD + IDEMPOTENT LEGACY SYNC
// =============================================================================

export async function createCrmLead(
  input: Omit<CrmLeadRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt' | 'lastContactedAt'> & {
    id?: string;
  }
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');
  const id = input.id ? sanitizeIdPart(input.id) : makeSafeId('lead');

  try {
    await setDoc(
      doc(db, 'crm_leads', id),
      cleanUndefined({
        id,
        fullName: clampStr(input.fullName, 160) || 'Unnamed Lead',
        email: clampStr(input.email, 200).toLowerCase(),
        phone: clampOptionalStr(input.phone, 40),
        company: clampOptionalStr(input.company, 160),
        website: clampOptionalStr(input.website, 300),
        country: clampOptionalStr(input.country, 80),
        serviceCategory: clampStr(input.serviceCategory, 100) || 'General Inquiry',
        sourceType: input.sourceType,
        legacyCollection: input.legacyCollection,
        legacyDocId: clampOptionalStr(input.legacyDocId, 128),
        stage: input.stage,
        estimatedValue: clampNum(input.estimatedValue, 0, 100_000_000),
        currency: input.currency || 'USD',
        priority: input.priority || 'medium',
        budgetText: clampOptionalStr(input.budgetText, 120),
        summary: clampOptionalStr(input.summary, 2000),
        notes: clampOptionalStr(input.notes, 3000),
        ownerUid: user.uid,
        convertedClientId: clampOptionalStr(input.convertedClientId, 128),
        convertedProjectId: clampOptionalStr(input.convertedProjectId, 128),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    await writePortalAuditLog({
      actorId: user.uid,
      actorEmail: user.email || 'admin',
      actorRole: 'admin',
      action: 'crm_lead_created',
      entityType: 'crm_leads',
      entityId: id,
      summary: `Created CRM lead: ${clampStr(input.fullName, 80)} (${input.sourceType}).`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `crm_leads/${id}`);
  }
}

export async function updateCrmLead(
  leadId: string,
  updates: Partial<
    Pick<
      CrmLeadRecord,
      | 'fullName'
      | 'email'
      | 'phone'
      | 'company'
      | 'website'
      | 'country'
      | 'serviceCategory'
      | 'stage'
      | 'estimatedValue'
      | 'currency'
      | 'priority'
      | 'budgetText'
      | 'summary'
      | 'notes'
      | 'convertedClientId'
      | 'convertedProjectId'
    >
  > & { touchContacted?: boolean }
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const { touchContacted, ...rest } = updates;
  const payload = cleanUndefined({
    ...(rest.fullName !== undefined ? { fullName: clampStr(rest.fullName, 160) } : {}),
    ...(rest.email !== undefined ? { email: clampStr(rest.email, 200).toLowerCase() } : {}),
    ...(rest.phone !== undefined ? { phone: clampOptionalStr(rest.phone, 40) } : {}),
    ...(rest.company !== undefined ? { company: clampOptionalStr(rest.company, 160) } : {}),
    ...(rest.website !== undefined ? { website: clampOptionalStr(rest.website, 300) } : {}),
    ...(rest.country !== undefined ? { country: clampOptionalStr(rest.country, 80) } : {}),
    ...(rest.serviceCategory !== undefined
      ? { serviceCategory: clampStr(rest.serviceCategory, 100) }
      : {}),
    ...(rest.stage !== undefined ? { stage: rest.stage } : {}),
    ...(rest.estimatedValue !== undefined
      ? { estimatedValue: clampNum(rest.estimatedValue, 0, 100_000_000) }
      : {}),
    ...(rest.currency !== undefined ? { currency: rest.currency } : {}),
    ...(rest.priority !== undefined ? { priority: rest.priority } : {}),
    ...(rest.budgetText !== undefined ? { budgetText: clampOptionalStr(rest.budgetText, 120) } : {}),
    ...(rest.summary !== undefined ? { summary: clampOptionalStr(rest.summary, 2000) } : {}),
    ...(rest.notes !== undefined ? { notes: clampOptionalStr(rest.notes, 3000) } : {}),
    ...(rest.convertedClientId !== undefined
      ? { convertedClientId: clampOptionalStr(rest.convertedClientId, 128) }
      : {}),
    ...(rest.convertedProjectId !== undefined
      ? { convertedProjectId: clampOptionalStr(rest.convertedProjectId, 128) }
      : {}),
    ...(touchContacted ? { lastContactedAt: serverTimestamp() } : {}),
    updatedAt: serverTimestamp(),
  });

  try {
    await updateDoc(doc(db, 'crm_leads', leadId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `crm_leads/${leadId}`);
  }
}

export async function deleteCrmLead(leadId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'crm_leads', leadId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `crm_leads/${leadId}`);
  }
}

/**
 * Idempotent backward-compatible sync from legacy website inquiry collections
 * into unified crm_leads without ever modifying or deleting legacy records.
 */
export async function syncLegacyLeadsToCrm(existingLeadIds: Set<string>): Promise<{
  syncedCount: number;
  skippedCount: number;
}> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');

  let syncedCount = 0;
  let skippedCount = 0;
  const pendingWrites: Array<{ id: string; data: Record<string, unknown> }> = [];

  const [consSnap, msgSnap, audSnap, subSnap] = await Promise.all([
    getDocs(query(collection(db, 'consultations'), limit(150))).catch(() => null),
    getDocs(query(collection(db, 'contact_messages'), limit(150))).catch(() => null),
    getDocs(query(collection(db, 'free_audits'), limit(150))).catch(() => null),
    getDocs(query(collection(db, 'newsletter_subscribers'), limit(150))).catch(() => null),
  ]);

  if (consSnap) {
    for (const d of consSnap.docs) {
      const id = `leg_c_${sanitizeIdPart(d.id)}`;
      if (existingLeadIds.has(id)) {
        skippedCount += 1;
        continue;
      }
      const raw = d.data() as Record<string, unknown>;
      const fullName =
        clampStr(
          `${String(raw.firstName || '')} ${String(raw.lastName || '')}`.trim() ||
            String(raw.name || ''),
          160
        ) || 'Consultation Lead';
      pendingWrites.push({
        id,
        data: cleanUndefined({
          id,
          fullName,
          email: clampStr(raw.email, 200).toLowerCase() || 'unknown@lead.local',
          phone: clampOptionalStr(raw.phone, 40),
          company: clampOptionalStr(raw.company, 160),
          website: clampOptionalStr(raw.website, 300),
          country: clampOptionalStr(raw.country, 80),
          serviceCategory: clampStr(raw.interest || raw.agentType, 100) || 'Consultation',
          sourceType: 'consultation',
          legacyCollection: 'consultations',
          legacyDocId: d.id.slice(0, 128),
          stage: 'new' as CrmLeadStage,
          estimatedValue: 0,
          currency: 'USD' as PortalCurrency,
          priority: 'high',
          budgetText: clampOptionalStr(raw.budgetRange, 120),
          summary: clampOptionalStr(
            String(raw.challenges || raw.goals || raw.notes || ''),
            2000
          ),
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
      });
    }
  }

  if (msgSnap) {
    for (const d of msgSnap.docs) {
      const id = `leg_m_${sanitizeIdPart(d.id)}`;
      if (existingLeadIds.has(id)) {
        skippedCount += 1;
        continue;
      }
      const raw = d.data() as Record<string, unknown>;
      pendingWrites.push({
        id,
        data: cleanUndefined({
          id,
          fullName: clampStr(raw.name, 160) || 'Contact Inquiry',
          email: clampStr(raw.email, 200).toLowerCase() || 'unknown@lead.local',
          phone: clampOptionalStr(raw.phone, 40),
          company: clampOptionalStr(raw.company, 160),
          serviceCategory: clampStr(raw.interest || raw.inquiryType, 100) || 'Contact Form',
          sourceType: 'contact',
          legacyCollection: 'contact_messages',
          legacyDocId: d.id.slice(0, 128),
          stage: 'new' as CrmLeadStage,
          estimatedValue: 0,
          currency: 'USD' as PortalCurrency,
          priority: 'medium',
          budgetText: clampOptionalStr(raw.budgetRange, 120),
          summary: clampOptionalStr(String(raw.subject ? `${raw.subject}: ` : '') + String(raw.message || ''), 2000),
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
      });
    }
  }

  if (audSnap) {
    for (const d of audSnap.docs) {
      const id = `leg_a_${sanitizeIdPart(d.id)}`;
      if (existingLeadIds.has(id)) {
        skippedCount += 1;
        continue;
      }
      const raw = d.data() as Record<string, unknown>;
      pendingWrites.push({
        id,
        data: cleanUndefined({
          id,
          fullName: clampStr(raw.name || raw.company, 160) || 'Free Audit Lead',
          email: clampStr(raw.email, 200).toLowerCase() || 'unknown@lead.local',
          phone: clampOptionalStr(raw.phone, 40),
          company: clampOptionalStr(raw.company, 160),
          website: clampOptionalStr(raw.website, 300),
          serviceCategory: clampStr(raw.industry || 'Free Audit', 100) || 'Free Audit',
          sourceType: 'free_audit',
          legacyCollection: 'free_audits',
          legacyDocId: d.id.slice(0, 128),
          stage: 'new' as CrmLeadStage,
          estimatedValue: 0,
          currency: 'USD' as PortalCurrency,
          priority: 'medium',
          budgetText: clampOptionalStr(raw.budgetRange, 120),
          summary: clampOptionalStr(String(raw.challenges || raw.goals || ''), 2000),
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
      });
    }
  }

  if (subSnap) {
    for (const d of subSnap.docs) {
      const id = `leg_n_${sanitizeIdPart(d.id)}`;
      if (existingLeadIds.has(id)) {
        skippedCount += 1;
        continue;
      }
      const raw = d.data() as Record<string, unknown>;
      const email = clampStr(raw.email, 200).toLowerCase();
      if (!email) continue;
      pendingWrites.push({
        id,
        data: cleanUndefined({
          id,
          fullName: clampStr(raw.name, 160) || email.split('@')[0],
          email,
          serviceCategory: 'Newsletter',
          sourceType: 'newsletter',
          legacyCollection: 'newsletter_subscribers',
          legacyDocId: d.id.slice(0, 128),
          stage: 'new' as CrmLeadStage,
          estimatedValue: 0,
          currency: 'USD' as PortalCurrency,
          priority: 'low',
          summary: clampOptionalStr(String(raw.source || 'Subscribed via website footer'), 2000),
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
      });
    }
  }

  // Batch write in chunks of 400 (Firestore max 500)
  for (let i = 0; i < pendingWrites.length; i += 400) {
    const batch = writeBatch(db);
    const slice = pendingWrites.slice(i, i + 400);
    for (const item of slice) {
      batch.set(doc(db, 'crm_leads', item.id), item.data);
    }
    await batch.commit();
    syncedCount += slice.length;
  }

  if (syncedCount > 0) {
    await writePortalAuditLog({
      actorId: user.uid,
      actorEmail: user.email || 'admin',
      actorRole: 'admin',
      action: 'crm_legacy_sync',
      entityType: 'crm_leads',
      entityId: 'sync',
      summary: `Synced ${syncedCount} legacy website inquiries into CRM Lead Inbox (${skippedCount} already linked).`,
    });
  }

  return { syncedCount, skippedCount };
}

// =============================================================================
// CLIENT CONVERSATIONS & GMAIL SMTP REPLY
// =============================================================================

export async function logCrmMessage(
  input: Omit<CrmMessageRecord, 'id' | 'authorUid' | 'authorEmail' | 'createdAt'>
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');
  const id = makeSafeId('cmsg');
  try {
    await setDoc(
      doc(db, 'crm_messages', id),
      cleanUndefined({
        id,
        leadId: clampOptionalStr(input.leadId, 128),
        clientId: clampOptionalStr(input.clientId, 128),
        recipientEmail: clampStr(input.recipientEmail, 200).toLowerCase(),
        recipientName: clampStr(input.recipientName, 160) || 'Client',
        direction: input.direction,
        channel: input.channel,
        subject: clampStr(input.subject, 200) || '(No subject)',
        body: clampStr(input.body, 6000),
        deliveryStatus: input.deliveryStatus,
        smtpMessageId: clampOptionalStr(input.smtpMessageId, 200),
        provider: clampOptionalStr(input.provider, 40),
        errorText: clampOptionalStr(input.errorText, 400),
        authorUid: user.uid,
        authorEmail: (user.email || 'admin').toLowerCase().slice(0, 200),
        createdAt: serverTimestamp(),
      })
    );
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `crm_messages/${id}`);
  }
}

export async function sendCrmClientReply(params: {
  leadId?: string;
  clientId?: string;
  to: string;
  clientName: string;
  subject: string;
  body: string;
  referenceCode?: string;
  advanceLeadStage?: boolean;
}): Promise<{ sent: boolean; messageId?: string; error?: string; logId: string }> {
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');

  const idToken = await user.getIdToken();
  let sent = false;
  let smtpMessageId: string | undefined;
  let provider: string | undefined;
  let errorText: string | undefined;

  try {
    const resp = await fetch('/api/notify-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        event: 'crm_client_reply',
        to: params.to.trim().toLowerCase(),
        clientName: params.clientName.trim(),
        subject: params.subject.trim(),
        body: params.body.trim(),
        referenceCode: params.referenceCode,
      }),
    });
    const json = (await resp.json().catch(() => ({}))) as {
      sent?: boolean;
      messageId?: string;
      provider?: string;
      error?: string;
      message?: string;
    };
    sent = Boolean(json.sent);
    smtpMessageId = json.messageId;
    provider = json.provider;
    if (!sent) {
      errorText = json.error || json.message || `Server returned HTTP ${resp.status}.`;
    }
  } catch (err) {
    errorText = err instanceof Error ? err.message : 'Unable to reach email delivery service.';
  }

  const logId = await logCrmMessage({
    leadId: params.leadId,
    clientId: params.clientId,
    recipientEmail: params.to,
    recipientName: params.clientName,
    direction: 'outbound',
    channel: 'email',
    subject: params.subject,
    body: params.body,
    deliveryStatus: sent ? 'sent' : 'failed',
    smtpMessageId,
    provider,
    errorText,
  });

  if (params.leadId && sent) {
    await updateCrmLead(params.leadId, {
      touchContacted: true,
      ...(params.advanceLeadStage ? { stage: 'contacted' } : {}),
    }).catch(() => undefined);
  }

  await writePortalAuditLog({
    actorId: user.uid,
    actorEmail: user.email || 'admin',
    actorRole: 'admin',
    action: sent ? 'crm_reply_sent' : 'crm_reply_failed',
    entityType: 'crm_messages',
    entityId: logId,
    summary: `${sent ? 'Sent' : 'Failed sending'} Gmail reply to ${params.to} (${params.subject.slice(0, 60)}).`,
  });

  return { sent, messageId: smtpMessageId, error: errorText, logId };
}

// =============================================================================
// QUOTATIONS & PROPOSALS
// =============================================================================

export async function saveCrmQuotation(
  input: Omit<CrmQuotationRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');
  const isNew = !input.id;
  const id = input.id ? sanitizeIdPart(input.id) : makeSafeId('qt');
  const safeItems = input.items.slice(0, 40).map((it) => ({
    description: clampStr(it.description, 240) || 'Line item',
    quantity: clampNum(it.quantity, 0.01, 10000),
    unitPrice: clampNum(it.unitPrice, 0, 100_000_000),
  }));
  const subtotal = Math.round(
    safeItems.reduce((s, it) => s + it.quantity * it.unitPrice, 0) * 100
  ) / 100;
  const discount = clampNum(input.discount, 0, subtotal);
  const tax = clampNum(input.tax, 0, 100_000_000);
  const total = Math.round(Math.max(0, subtotal - discount + tax) * 100) / 100;

  try {
    const baseData = cleanUndefined({
      id,
      quoteNumber: clampStr(input.quoteNumber, 48) || `QT-${Date.now().toString().slice(-6)}`,
      leadId: clampOptionalStr(input.leadId, 128),
      clientId: clampOptionalStr(input.clientId, 128),
      clientName: clampStr(input.clientName, 160),
      clientEmail: clampStr(input.clientEmail, 200).toLowerCase(),
      company: clampOptionalStr(input.company, 160),
      title: clampStr(input.title, 200),
      currency: input.currency || 'USD',
      items: safeItems,
      subtotal,
      discount,
      tax,
      total,
      validUntil: clampStr(input.validUntil, 20) || new Date().toISOString().slice(0, 10),
      notes: clampOptionalStr(input.notes, 2500),
      status: input.status,
      ownerUid: user.uid,
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    });

    if (isNew) {
      await setDoc(doc(db, 'crm_quotations', id), baseData);
    } else {
      await updateDoc(doc(db, 'crm_quotations', id), baseData);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `crm_quotations/${id}`);
  }
}

export async function deleteCrmQuotation(quoteId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'crm_quotations', quoteId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `crm_quotations/${quoteId}`);
  }
}

// =============================================================================
// CONFIRMED CLIENTS & OWNER-MANAGED PROJECTS (+ OPTIONAL DELEGATION)
// =============================================================================

export async function saveCrmClient(
  input: Omit<CrmClientRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');
  const isNew = !input.id;
  const id = input.id ? sanitizeIdPart(input.id) : makeSafeId('cli');
  try {
    const data = cleanUndefined({
      id,
      leadId: clampOptionalStr(input.leadId, 128),
      fullName: clampStr(input.fullName, 160),
      email: clampStr(input.email, 200).toLowerCase(),
      phone: clampOptionalStr(input.phone, 40),
      company: clampOptionalStr(input.company, 160),
      website: clampOptionalStr(input.website, 300),
      country: clampOptionalStr(input.country, 80),
      primaryService: clampStr(input.primaryService, 100) || 'Digital Solutions',
      status: input.status || 'active',
      ownershipMode: input.ownershipMode || 'owner_managed',
      ownerUid: user.uid,
      notes: clampOptionalStr(input.notes, 3000),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    });
    if (isNew) {
      await setDoc(doc(db, 'crm_clients', id), data);
    } else {
      await updateDoc(doc(db, 'crm_clients', id), data);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `crm_clients/${id}`);
  }
}

export async function saveCrmProject(
  input: Omit<CrmProjectRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');
  const isNew = !input.id;
  const id = input.id ? sanitizeIdPart(input.id) : makeSafeId('cprj');
  try {
    const data = cleanUndefined({
      id,
      clientId: clampStr(input.clientId, 128),
      clientName: clampStr(input.clientName, 160),
      leadId: clampOptionalStr(input.leadId, 128),
      title: clampStr(input.title, 200),
      serviceCategory: clampStr(input.serviceCategory, 100) || 'Web Development',
      description: clampOptionalStr(input.description, 3000),
      contractValue: clampNum(input.contractValue, 0, 100_000_000),
      currency: input.currency || 'USD',
      status: input.status || 'planning',
      ownershipMode: input.ownershipMode || 'owner_managed',
      ownerUid: user.uid,
      delegatedEmployeeId: clampOptionalStr(input.delegatedEmployeeId, 128),
      delegatedEmployeeName: clampOptionalStr(input.delegatedEmployeeName, 160),
      delegatedTaskId: clampOptionalStr(input.delegatedTaskId, 128),
      startDate: clampOptionalStr(input.startDate, 20),
      dueDate: clampOptionalStr(input.dueDate, 20),
      milestoneSummary: clampOptionalStr(input.milestoneSummary, 1000),
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    });
    if (isNew) {
      await setDoc(doc(db, 'crm_projects', id), data);
    } else {
      await updateDoc(doc(db, 'crm_projects', id), data);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `crm_projects/${id}`);
  }
}

export async function convertLeadToClientAndProject(params: {
  lead: CrmLeadRecord;
  projectTitle: string;
  contractValue: number;
  currency: PortalCurrency;
  dueDate?: string;
}): Promise<{ clientId: string; projectId: string }> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');

  const clientId = params.lead.convertedClientId || makeSafeId('cli');
  const projectId = makeSafeId('cprj');

  const batch = writeBatch(db);
  if (!params.lead.convertedClientId) {
    batch.set(
      doc(db, 'crm_clients', clientId),
      cleanUndefined({
        id: clientId,
        leadId: params.lead.id,
        fullName: clampStr(params.lead.fullName, 160),
        email: clampStr(params.lead.email, 200).toLowerCase(),
        phone: clampOptionalStr(params.lead.phone, 40),
        company: clampOptionalStr(params.lead.company, 160),
        website: clampOptionalStr(params.lead.website, 300),
        country: clampOptionalStr(params.lead.country, 80),
        primaryService: clampStr(params.lead.serviceCategory, 100) || 'Digital Solutions',
        status: 'active',
        ownershipMode: 'owner_managed', // Always Owner Managed by default
        ownerUid: user.uid,
        notes: clampOptionalStr(params.lead.notes || params.lead.summary, 3000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  }

  batch.set(
    doc(db, 'crm_projects', projectId),
    cleanUndefined({
      id: projectId,
      clientId,
      clientName: clampStr(params.lead.fullName, 160),
      leadId: params.lead.id,
      title: clampStr(params.projectTitle, 200),
      serviceCategory: clampStr(params.lead.serviceCategory, 100) || 'Digital Solutions',
      description: clampOptionalStr(params.lead.summary, 3000),
      contractValue: clampNum(params.contractValue, 0, 100_000_000),
      currency: params.currency,
      status: 'planning',
      ownershipMode: 'owner_managed', // Owner retains primary ownership
      ownerUid: user.uid,
      dueDate: clampOptionalStr(params.dueDate, 20),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  batch.update(doc(db, 'crm_leads', params.lead.id), {
    stage: 'confirmed',
    convertedClientId: clientId,
    convertedProjectId: projectId,
    updatedAt: serverTimestamp(),
  });

  await batch.commit();

  await writePortalAuditLog({
    actorId: user.uid,
    actorEmail: user.email || 'admin',
    actorRole: 'admin',
    action: 'crm_lead_converted',
    entityType: 'crm_projects',
    entityId: projectId,
    summary: `Converted lead ${params.lead.fullName} to Owner-Managed client project "${params.projectTitle}".`,
  });

  return { clientId, projectId };
}

export async function delegateCrmProjectToEmployee(params: {
  project: CrmProjectRecord;
  employeeId: string;
  employeeName: string;
  taskTitle: string;
  taskInstructions: string;
  dueDate?: string;
}): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');

  // Create linked execution task ONLY — NEVER transfer client ownership or expose contract value
  const taskId = await createPortalTask({
    title: clampStr(params.taskTitle, 160) || `Delivery: ${params.project.title}`,
    description: clampStr(
      params.taskInstructions ||
        `Delegated delivery task for "${params.project.title}" (Owner remains primary client owner).`,
      1800
    ),
    employeeId: params.employeeId,
    employeeName: params.employeeName,
    priority: 'High',
    status: 'Assigned',
    dueDate: clampOptionalStr(params.dueDate || params.project.dueDate, 20),
    assignedBy: (user.email || 'admin').toLowerCase(),
  });

  await updateDoc(doc(db, 'crm_projects', params.project.id), {
    ownershipMode: 'delegated',
    delegatedEmployeeId: params.employeeId,
    delegatedEmployeeName: clampStr(params.employeeName, 160),
    delegatedTaskId: taskId,
    updatedAt: serverTimestamp(),
  });

  await createPortalNotification({
    recipientId: params.employeeId,
    recipientRole: 'employee',
    title: `New Delegated Task: ${params.project.title}`,
    message: 'The Owner assigned you an execution task. Check your Tasks queue for details.',
    category: 'Task',
    link: '/employee/tasks',
    createdBy: user.uid,
  });

  await writePortalAuditLog({
    actorId: user.uid,
    actorEmail: user.email || 'admin',
    actorRole: 'admin',
    action: 'crm_project_delegated',
    entityType: 'crm_projects',
    entityId: params.project.id,
    summary: `Delegated task "${params.taskTitle}" on project "${params.project.title}" to ${params.employeeName} (Owner retains ownership).`,
  });

  return taskId;
}

export async function reclaimCrmProjectOwnership(project: CrmProjectRecord): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');

  await updateDoc(doc(db, 'crm_projects', project.id), {
    ownershipMode: 'owner_managed',
    delegatedEmployeeId: deleteField(),
    delegatedEmployeeName: deleteField(),
    delegatedTaskId: deleteField(),
    updatedAt: serverTimestamp(),
  });

  await writePortalAuditLog({
    actorId: user.uid,
    actorEmail: user.email || 'admin',
    actorRole: 'admin',
    action: 'crm_project_reclaimed',
    entityType: 'crm_projects',
    entityId: project.id,
    summary: `Reclaimed direct Owner-Managed execution for project "${project.title}".`,
  });
}

// =============================================================================
// FINANCIAL LEDGER (REVENUE & EXPENSES — ZERO DOUBLE-COUNTING)
// =============================================================================

export async function saveCrmTransaction(
  input: Omit<CrmTransactionRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');
  const isNew = !input.id;
  const id = input.id ? sanitizeIdPart(input.id) : makeSafeId('ctx');

  try {
    const data = cleanUndefined({
      id,
      type: input.type,
      status: input.status || 'cleared',
      amount: clampNum(input.amount, 0.01, 100_000_000),
      currency: input.currency || 'USD',
      category: clampStr(input.category, 100) || 'General',
      description: clampStr(input.description, 400),
      transactionDate: clampStr(input.transactionDate, 20) || new Date().toISOString().slice(0, 10),
      clientId: clampOptionalStr(input.clientId, 128),
      clientName: clampOptionalStr(input.clientName, 160),
      projectId: clampOptionalStr(input.projectId, 128),
      projectTitle: clampOptionalStr(input.projectTitle, 200),
      paymentMethod: clampOptionalStr(input.paymentMethod, 80),
      reference: clampOptionalStr(input.reference, 120),
      sourceRefId: clampOptionalStr(input.sourceRefId, 128),
      ownerUid: user.uid,
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    });

    if (isNew) {
      await setDoc(doc(db, 'crm_transactions', id), data);
    } else {
      await updateDoc(doc(db, 'crm_transactions', id), data);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `crm_transactions/${id}`);
  }
}

export async function deleteCrmTransaction(txId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'crm_transactions', txId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `crm_transactions/${txId}`);
  }
}

// =============================================================================
// FOLLOW-UPS & REMINDERS
// =============================================================================

export async function saveCrmFollowUp(
  input: Omit<CrmFollowUpRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');
  const isNew = !input.id;
  const id = input.id ? sanitizeIdPart(input.id) : makeSafeId('fup');

  try {
    const data = cleanUndefined({
      id,
      title: clampStr(input.title, 200),
      description: clampOptionalStr(input.description, 1500),
      linkedType: input.linkedType || 'general',
      linkedId: clampOptionalStr(input.linkedId, 128),
      linkedName: clampOptionalStr(input.linkedName, 160),
      dueDate: clampStr(input.dueDate, 20) || new Date().toISOString().slice(0, 10),
      priority: input.priority || 'medium',
      status: input.status || 'open',
      ownerUid: user.uid,
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    });
    if (isNew) {
      await setDoc(doc(db, 'crm_followups', id), data);
    } else {
      await updateDoc(doc(db, 'crm_followups', id), data);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `crm_followups/${id}`);
  }
}

export async function deleteCrmFollowUp(id: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'crm_followups', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `crm_followups/${id}`);
  }
}

// =============================================================================
// OWNER WORKSPACE NOTES
// =============================================================================

export async function saveCrmNote(
  input: Omit<CrmNoteRecord, 'id' | 'ownerUid' | 'createdAt' | 'updatedAt'> & { id?: string }
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const user = auth?.currentUser;
  if (!user) throw new Error('Owner authentication required.');
  const isNew = !input.id;
  const id = input.id ? sanitizeIdPart(input.id) : makeSafeId('note');
  try {
    const data = {
      id,
      title: clampStr(input.title, 180) || 'Untitled Note',
      body: clampStr(input.body, 8000),
      category: input.category || 'strategy',
      pinned: Boolean(input.pinned),
      ownerUid: user.uid,
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    };
    if (isNew) {
      await setDoc(doc(db, 'crm_notes', id), data);
    } else {
      await updateDoc(doc(db, 'crm_notes', id), data);
    }
    return id;
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `crm_notes/${id}`);
  }
}

export async function deleteCrmNote(id: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'crm_notes', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `crm_notes/${id}`);
  }
}
