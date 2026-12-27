import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { makeSafeId } from './portalFinance';
import { createPortalNotification } from './portalService';
import type {
  ApplicationDocKey,
  ApplicationDocumentRecord,
  ApplicationStatus,
  ApplicationStatusRecord,
  JobApplicationRecord,
  UploadedDraftDoc,
} from '@/types/application';

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined && val !== '') {
      clean[key] = val;
    }
  }
  return clean;
}

/**
 * Generates an unguessable 12-character alphanumeric tracking code (FLX-XXXX-XXXX-XXXX).
 * 36^12 ≈ 4.7e18 combinations to make status lookup enumeration impossible.
 */
export function generateTrackingCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const chars = Array.from(bytes, (b) => alphabet[b % alphabet.length]);
  return `FLX-${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars.slice(8, 12).join('')}`;
}

export function normalizeTrackingCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
}

export function isValidTrackingCodeFormat(code: string): boolean {
  return /^FLX-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code);
}

export interface SubmitApplicationInput {
  fullName: string;
  fatherName?: string;
  motherName?: string;
  dob?: string;
  gender?: string;
  nationality?: string;
  bloodGroup?: string;
  maritalStatus?: string;
  personalEmail: string;
  phone: string;
  whatsapp?: string;
  telegram?: string;
  currentAddress?: string;
  permanentAddress?: string;
  cityCountry?: string;
  positionApplied: string;
  department?: string;
  employmentType: JobApplicationRecord['employmentType'];
  expectedSalary: number;
  salaryCurrency: JobApplicationRecord['salaryCurrency'];
  earliestStartDate?: string;
  availabilitySchedule?: string;
  timezone?: string;
  workSetup: JobApplicationRecord['workSetup'];
  educationDegree?: string;
  educationInstitution?: string;
  passingYear?: string;
  yearsExperience?: number;
  previousCompany?: string;
  previousRole?: string;
  experienceSummary?: string;
  skills?: string[];
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  facebookUrl?: string;
  cvLink?: string;
  coverNote?: string;
  emergencyName?: string;
  emergencyRelation?: string;
  emergencyPhone?: string;
  emergencyAddress?: string;
  paymentMethod?: string;
  accountHolderName?: string;
  accountNumber?: string;
  bankBranchRouting?: string;
  idType?: JobApplicationRecord['idType'];
  idNumber?: string;
  idTypes?: JobApplicationRecord['idTypes'];
  nidNumber?: string;
  passportNumber?: string;
  licenseNumber?: string;
  declarationAccepted?: boolean;
  signedName?: string;
  docs: UploadedDraftDoc[];
}

/**
 * Atomically submits a job application, its protected verification documents,
 * and its zero-PII public status tracker in a single Firestore writeBatch.
 */
export async function submitJobApplication(input: SubmitApplicationInput): Promise<{
  id: string;
  trackingCode: string;
  firstName: string;
  signedDate: string;
  docKeys: ApplicationDocKey[];
}> {
  if (!db) {
    throw new Error('Database connection is unavailable right now. Please try again in a moment.');
  }

  const id = makeSafeId('app');
  const trackingCode = generateTrackingCode();
  const trimmedFull = input.fullName.trim().slice(0, 140);
  const firstName = (trimmedFull.split(/\s+/)[0] || 'Applicant').slice(0, 60);
  const signedDate = new Date().toISOString().slice(0, 10);
  const docKeys = input.docs.map((d) => d.docKey);

  const batch = writeBatch(db);

  const appRef = doc(db, 'job_applications', id);
  const statusRef = doc(db, 'application_status', trackingCode);

  const payload = stripUndefined({
    id,
    trackingCode,
    status: 'Pending',
    fullName: trimmedFull,
    firstName,
    fatherName: input.fatherName?.trim().slice(0, 140),
    motherName: input.motherName?.trim().slice(0, 140),
    dob: input.dob?.trim().slice(0, 20),
    gender: input.gender?.trim().slice(0, 40),
    nationality: input.nationality?.trim().slice(0, 80),
    bloodGroup: input.bloodGroup?.trim().slice(0, 16),
    maritalStatus: input.maritalStatus?.trim().slice(0, 32),
    personalEmail: input.personalEmail.trim().toLowerCase().slice(0, 200),
    phone: input.phone.trim().slice(0, 40),
    whatsapp: input.whatsapp?.trim().slice(0, 40),
    telegram: input.telegram?.trim().slice(0, 80),
    currentAddress: input.currentAddress?.trim().slice(0, 400),
    permanentAddress: input.permanentAddress?.trim().slice(0, 400),
    cityCountry: input.cityCountry?.trim().slice(0, 140),
    positionApplied: input.positionApplied.trim().slice(0, 120),
    department: input.department?.trim().slice(0, 100),
    employmentType: input.employmentType,
    expectedSalary: Number.isFinite(input.expectedSalary) ? Math.max(0, input.expectedSalary) : 0,
    salaryCurrency: input.salaryCurrency,
    earliestStartDate: input.earliestStartDate?.trim().slice(0, 20),
    availabilitySchedule: input.availabilitySchedule?.trim().slice(0, 300),
    timezone: input.timezone?.trim().slice(0, 60),
    workSetup: input.workSetup,
    educationDegree: input.educationDegree?.trim().slice(0, 160),
    educationInstitution: input.educationInstitution?.trim().slice(0, 200),
    passingYear: input.passingYear?.trim().slice(0, 16),
    yearsExperience:
      typeof input.yearsExperience === 'number' && Number.isFinite(input.yearsExperience)
        ? Math.max(0, Math.min(70, input.yearsExperience))
        : undefined,
    previousCompany: input.previousCompany?.trim().slice(0, 160),
    previousRole: input.previousRole?.trim().slice(0, 140),
    experienceSummary: input.experienceSummary?.trim().slice(0, 2000),
    skills:
      input.skills && input.skills.length > 0
        ? input.skills.map((s) => s.trim()).filter(Boolean).slice(0, 30)
        : undefined,
    portfolioUrl: input.portfolioUrl?.trim().slice(0, 300),
    githubUrl: input.githubUrl?.trim().slice(0, 300),
    linkedinUrl: input.linkedinUrl?.trim().slice(0, 300),
    facebookUrl: input.facebookUrl?.trim().slice(0, 300),
    cvLink: input.cvLink?.trim().slice(0, 500),
    coverNote: input.coverNote?.trim().slice(0, 2000),
    emergencyName: input.emergencyName?.trim().slice(0, 140),
    emergencyRelation: input.emergencyRelation?.trim().slice(0, 60),
    emergencyPhone: input.emergencyPhone?.trim().slice(0, 40),
    emergencyAddress: input.emergencyAddress?.trim().slice(0, 400),
    paymentMethod: input.paymentMethod?.trim().slice(0, 80),
    accountHolderName: input.accountHolderName?.trim().slice(0, 140),
    accountNumber: input.accountNumber?.trim().slice(0, 120),
    bankBranchRouting: input.bankBranchRouting?.trim().slice(0, 240),
    idType: input.idType,
    idNumber: input.idNumber?.trim().slice(0, 80),
    idTypes: input.idTypes && input.idTypes.length > 0 ? input.idTypes.slice(0, 3) : undefined,
    nidNumber: input.nidNumber?.trim().slice(0, 80),
    passportNumber: input.passportNumber?.trim().slice(0, 80),
    licenseNumber: input.licenseNumber?.trim().slice(0, 80),
    docKeys,
    declarationAccepted: Boolean(input.declarationAccepted),
    signedName: input.signedName?.trim().slice(0, 140),
    signedDate,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(appRef, payload);

  batch.set(statusRef, {
    trackingCode,
    appId: id,
    firstName,
    positionApplied: input.positionApplied.trim().slice(0, 120),
    status: 'Pending',
    submittedAt: serverTimestamp(),
  });

  for (const d of input.docs) {
    const docRef = doc(db, 'job_applications', id, 'documents', d.docKey);
    batch.set(docRef, {
      docKey: d.docKey,
      appId: id,
      fileName: d.fileName.slice(0, 180),
      mimeType: d.mimeType,
      sizeBytes: Math.max(1, Math.round(d.sizeBytes)),
      dataUrl: d.dataUrl,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    console.error('Job application batch commit failed:', error);
    const message =
      error instanceof Error && error.message.toLowerCase().includes('permission')
        ? 'Submission was rejected by server validation. Please double-check required fields and photo sizes.'
        : error instanceof Error
          ? error.message
          : 'Unable to submit your application right now. Please try again.';
    throw new Error(message);
  }

  // Note: unauthenticated visitors cannot create admin notifications under RBAC rules.
  // Admin sidebar subscribes live to job_applications for instant pending badge updates!
  return { id, trackingCode, firstName, signedDate, docKeys };
}

/**
 * Zero-PII exact-code status lookup for applicants on /apply?track=...
 */
export async function lookupApplicationStatus(
  rawCode: string
): Promise<ApplicationStatusRecord | null> {
  if (!db) throw new Error('Database connection is unavailable.');
  const code = normalizeTrackingCode(rawCode);
  if (!isValidTrackingCodeFormat(code)) {
    throw new Error('Please enter a valid tracking code (example: FLX-A7K2-9P4M-Q8WR).');
  }
  const snap = await getDoc(doc(db, 'application_status', code));
  if (!snap.exists()) return null;
  return snap.data() as ApplicationStatusRecord;
}

/**
 * Admin real-time subscription to all job applications (ordered newest first).
 */
export function subscribeJobApplications(
  cb: (items: JobApplicationRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  if (!db) {
    cb([]);
    return () => undefined;
  }
  const q = query(collection(db, 'job_applications'), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<JobApplicationRecord, 'id'>) })));
    },
    (error) => {
      console.error('subscribeJobApplications error:', error);
      onError?.(error);
    }
  );
}

/**
 * Admin-only fetch of protected verification documents for a single application.
 */
export async function fetchApplicationDocuments(appId: string): Promise<ApplicationDocumentRecord[]> {
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, 'job_applications', appId, 'documents'));
    return snap.docs.map((d) => d.data() as ApplicationDocumentRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `job_applications/${appId}/documents`);
  }
}

/**
 * Admin update for status changes (Under Review, Accepted, Rejected) with atomic sync
 * to the non-PII application_status/{trackingCode} record.
 */
export async function updateApplicationDecision(params: {
  app: JobApplicationRecord;
  status: ApplicationStatus;
  reviewedBy: string;
  adminNotes?: string;
  rejectionReason?: string;
  decisionMessage?: string;
  createdEmployeeId?: string;
  createdEmployeeCode?: string;
  actorUid?: string;
}): Promise<void> {
  if (!db) throw new Error('Database not configured.');

  const batch = writeBatch(db);
  const appRef = doc(db, 'job_applications', params.app.id);
  const statusRef = doc(db, 'application_status', params.app.trackingCode);

  const appPatch = stripUndefined({
    status: params.status,
    reviewedBy: params.reviewedBy.slice(0, 200),
    reviewedAt: serverTimestamp(),
    adminNotes: params.adminNotes?.trim().slice(0, 2000),
    rejectionReason: params.rejectionReason?.trim().slice(0, 200),
    decisionMessage: params.decisionMessage?.trim().slice(0, 2500),
    createdEmployeeId: params.createdEmployeeId?.slice(0, 128),
    createdEmployeeCode: params.createdEmployeeCode?.slice(0, 32),
    updatedAt: serverTimestamp(),
  });

  const statusPatch = stripUndefined({
    status: params.status,
    reviewedAt: serverTimestamp(),
    decisionMessage: params.decisionMessage?.trim().slice(0, 2500),
    employeeCode: params.createdEmployeeCode?.slice(0, 32),
  });

  batch.update(appRef, appPatch);
  batch.update(statusRef, statusPatch);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `job_applications/${params.app.id}`);
  }

  if (params.status === 'Accepted' && params.createdEmployeeId && params.actorUid) {
    await createPortalNotification({
      recipientId: params.createdEmployeeId,
      recipientRole: 'employee',
      title: 'Welcome to Floraxen Labs!',
      message: `Your application for ${params.app.positionApplied} has been approved. Complete your profile and change your temporary password on first sign-in.`,
      category: 'onboarding',
      link: '/employee/profile',
      createdBy: params.actorUid,
    });
  }
}

/**
 * Admin cleanup: deletes application, its verification documents, and public status record.
 */
export async function deleteJobApplication(app: JobApplicationRecord): Promise<void> {
  if (!db) return;
  try {
    const docsSnap = await getDocs(collection(db, 'job_applications', app.id, 'documents'));
    const batch = writeBatch(db);
    for (const d of docsSnap.docs) {
      batch.delete(d.ref);
    }
    batch.delete(doc(db, 'job_applications', app.id));
    batch.delete(doc(db, 'application_status', app.trackingCode));
    await batch.commit();
  } catch {
    // Best-effort fallback deleting main record
    await deleteDoc(doc(db, 'job_applications', app.id));
  }
}
