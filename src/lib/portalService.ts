import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, handleFirestoreError, OperationType } from './firebase';
import {
  DEFAULT_SYSTEM_SETTINGS,
  type AnnouncementRecord,
  type AttendanceRecord,
  type AuditLogRecord,
  type CommissionRecord,
  type EmployeeRecord,
  type LeaveRequestRecord,
  type PaymentRecord,
  type PortalDocumentRecord,
  type PortalMessageRecord,
  type PortalNotificationRecord,
  type PortalProjectRecord,
  type PortalTaskRecord,
  type ProjectHistoryEntry,
  type ProjectStatus,
  type SalaryRecord,
  type SystemSettingsRecord,
} from '@/types/portal';
import { calculateCommission, getTodayDateKey, makeSafeId } from './portalFinance';

// =============================================================================
// INTERNAL HELPERS
// =============================================================================

function removeUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      clean[key] = value;
    }
  }
  return clean;
}

export async function writePortalAuditLog(params: {
  actorId: string;
  actorEmail: string;
  actorRole: 'admin' | 'employee';
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
}): Promise<void> {
  if (!db) return;
  const id = makeSafeId('log');
  try {
    await setDoc(doc(db, 'auditLogs', id), {
      id,
      actorId: params.actorId.slice(0, 128),
      actorEmail: params.actorEmail.slice(0, 200),
      actorRole: params.actorRole,
      action: params.action.slice(0, 80),
      entityType: params.entityType.slice(0, 60),
      entityId: params.entityId.slice(0, 128),
      summary: params.summary.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Audit log write failed:', error);
  }
}

export async function createPortalNotification(params: {
  recipientId: string; // 'ADMIN' or employee uid
  recipientRole: 'admin' | 'employee';
  title: string;
  message: string;
  category: string;
  link?: string;
  createdBy: string;
}): Promise<void> {
  if (!db) return;
  const id = makeSafeId('ntf');
  try {
    await setDoc(
      doc(db, 'notifications', id),
      removeUndefined({
        id,
        recipientId: params.recipientId,
        recipientRole: params.recipientRole,
        title: params.title.slice(0, 160),
        message: params.message.slice(0, 600),
        category: params.category.slice(0, 60),
        link: params.link?.slice(0, 240),
        isRead: false,
        createdBy: params.createdBy.slice(0, 128),
        createdAt: serverTimestamp(),
      })
    );
  } catch (error) {
    console.error('Notification create failed:', error);
  }
}

// =============================================================================
// SYSTEM SETTINGS
// =============================================================================

export function subscribeSystemSettings(cb: (settings: SystemSettingsRecord) => void): Unsubscribe {
  if (!db) {
    cb({ ...DEFAULT_SYSTEM_SETTINGS, updatedBy: 'system' });
    return () => {};
  }
  return onSnapshot(
    doc(db, 'systemSettings', 'global'),
    (snap) => {
      if (snap.exists()) {
        cb(snap.data() as SystemSettingsRecord);
      } else {
        cb({ ...DEFAULT_SYSTEM_SETTINGS, updatedBy: 'default' });
      }
    },
    (error) => {
      console.error('System settings listener error:', error);
      cb({ ...DEFAULT_SYSTEM_SETTINGS, updatedBy: 'default' });
    }
  );
}

export async function saveSystemSettings(
  data: Omit<SystemSettingsRecord, 'updatedAt' | 'updatedBy'>,
  adminEmail: string
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await setDoc(
      doc(db, 'systemSettings', 'global'),
      removeUndefined({
        ...data,
        updatedBy: adminEmail.toLowerCase(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'systemSettings/global');
  }
}

// =============================================================================
// EMPLOYEES
// =============================================================================

export function subscribeEmployees(cb: (items: EmployeeRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'employees'), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      cb(snap.docs.map((d) => d.data() as EmployeeRecord));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'employees')
  );
}

export function subscribeEmployeeSelf(
  uid: string,
  cb: (item: EmployeeRecord | null, meta?: { fromCache: boolean }) => void
): Unsubscribe {
  if (!db || !uid) return () => {};
  return onSnapshot(
    doc(db, 'employees', uid),
    (snap) => {
      cb(snap.exists() ? (snap.data() as EmployeeRecord) : null, {
        fromCache: snap.metadata.fromCache,
      });
    },
    (error) => handleFirestoreError(error, OperationType.GET, `employees/${uid}`)
  );
}

export async function getEmployeeByUid(uid: string): Promise<EmployeeRecord | null> {
  if (!db || !uid) return null;
  try {
    const snap = await getDoc(doc(db, 'employees', uid));
    return snap.exists() ? (snap.data() as EmployeeRecord) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `employees/${uid}`);
  }
}

function clampEmployeeFields(
  data: Omit<EmployeeRecord, 'createdAt' | 'updatedAt' | 'lastLoginAt'>
) {
  const safeSkills = Array.isArray(data.skills)
    ? data.skills.map((s) => String(s).trim().slice(0, 60)).filter(Boolean).slice(0, 25)
    : undefined;
  return {
    employeeCode: (data.employeeCode || 'FLX-EMP').trim().slice(0, 32),
    fullName: (data.fullName || 'Employee').trim().slice(0, 140),
    designation: (data.designation || 'Team Member').trim().slice(0, 100),
    department: (data.department || 'Operations').trim().slice(0, 100),
    employmentType: data.employmentType || 'Full-time',
    joiningDate: (data.joiningDate || getTodayDateKey()).trim().slice(0, 20),
    officialEmail: data.officialEmail.trim().toLowerCase().slice(0, 200),
    personalEmail: data.personalEmail?.trim().slice(0, 200) || undefined,
    phone: data.phone?.trim().slice(0, 40) || undefined,
    whatsapp: data.whatsapp?.trim().slice(0, 40) || undefined,
    telegram: data.telegram?.trim().slice(0, 80) || undefined,
    facebook: data.facebook?.trim().slice(0, 240) || undefined,
    linkedin: data.linkedin?.trim().slice(0, 240) || undefined,
    address: data.address?.trim().slice(0, 400) || undefined,
    dob: data.dob?.trim().slice(0, 20) || undefined,
    avatarUrl: data.avatarUrl?.trim().slice(0, 1000) || undefined,
    monthlySalary: Number.isFinite(Number(data.monthlySalary))
      ? Math.min(100000000, Math.max(0, Number(data.monthlySalary)))
      : 0,
    salaryCurrency: data.salaryCurrency || 'BDT',
    defaultCommissionRate: Number.isFinite(Number(data.defaultCommissionRate))
      ? Math.min(100, Math.max(0, Number(data.defaultCommissionRate)))
      : 0,
    paymentMethod: data.paymentMethod?.trim().slice(0, 80) || undefined,
    paymentDetails: data.paymentDetails?.trim().slice(0, 300) || undefined,
    skills: safeSkills && safeSkills.length > 0 ? safeSkills : undefined,
    notes: data.notes?.trim().slice(0, 2000) || undefined,
    createdBy: (data.createdBy || 'admin').trim().slice(0, 200),
  };
}

export async function createEmployeeDoc(
  data: Omit<EmployeeRecord, 'createdAt' | 'updatedAt' | 'lastLoginAt'>
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const clamped = clampEmployeeFields(data);
  try {
    await setDoc(
      doc(db, 'employees', data.id),
      removeUndefined({
        ...clamped,
        id: data.id,
        authUid: data.authUid || data.id,
        role: 'employee',
        status: data.status || 'pending_auth',
        mustChangePassword: Boolean(data.mustChangePassword),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `employees/${data.id}`);
  }
}

export async function updateEmployeeDoc(
  employeeId: string,
  updates: Partial<Omit<EmployeeRecord, 'id' | 'role' | 'createdAt' | 'createdBy'>>
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await updateDoc(
      doc(db, 'employees', employeeId),
      removeUndefined({
        ...updates,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `employees/${employeeId}`);
  }
}

export async function recordEmployeeLogin(employeeId: string): Promise<void> {
  if (!db) return;
  try {
    await updateDoc(doc(db, 'employees', employeeId), {
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('recordEmployeeLogin note:', error);
  }
}

export async function deleteEmployeeDoc(employeeId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'employees', employeeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `employees/${employeeId}`);
  }
}

/**
 * Stores (or safely resets) a pre-approved Google Sign-In invite keyed by lowercase employee email.
 * Any employee with a matching verified Google account can claim this invite once
 * to activate /employees/{uid} without needing a password.
 */
export async function createEmployeeInvite(
  data: Omit<EmployeeRecord, 'createdAt' | 'updatedAt' | 'lastLoginAt'>
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const clamped = clampEmployeeFields(data);
  const emailLower = clamped.officialEmail;
  const inviteRef = doc(db, 'employee_invites', emailLower);

  const commonFields = removeUndefined({
    email: emailLower,
    employeeId: data.id,
    employeeCode: clamped.employeeCode,
    fullName: clamped.fullName,
    designation: clamped.designation,
    department: clamped.department,
    employmentType: clamped.employmentType,
    joiningDate: clamped.joiningDate,
    personalEmail: clamped.personalEmail,
    phone: clamped.phone,
    whatsapp: clamped.whatsapp,
    telegram: clamped.telegram,
    facebook: clamped.facebook,
    linkedin: clamped.linkedin,
    address: clamped.address,
    dob: clamped.dob,
    monthlySalary: clamped.monthlySalary,
    salaryCurrency: clamped.salaryCurrency,
    defaultCommissionRate: clamped.defaultCommissionRate,
    paymentMethod: clamped.paymentMethod,
    paymentDetails: clamped.paymentDetails,
    skills: clamped.skills,
    notes: clamped.notes,
    status: 'pending',
    createdBy: clamped.createdBy,
    updatedAt: serverTimestamp(),
  });

  try {
    const existingSnap = await getDoc(inviteRef);
    if (existingSnap.exists()) {
      // Preserve createdAt on update so Firestore rules allow resetting/re-sending an invite.
      await updateDoc(inviteRef, {
        ...commonFields,
        claimedByUid: deleteField(),
        claimedAt: deleteField(),
      });
    } else {
      await setDoc(inviteRef, {
        ...commonFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `employee_invites/${emailLower}`);
  }
}

// Module-level deduplication map prevents concurrent onAuthStateChanged + handleGoogleSignIn
// calls from racing on the same one-time employee invite claim.
const inFlightInviteClaims = new Map<string, Promise<EmployeeRecord | null>>();

/**
 * Checks whether the signed-in Google user has a pending admin-issued invite
 * under employee_invites/{emailLower}. If found, atomically creates /employees/{uid}
 * and marks the invite claimed in one Firestore batch.
 */
export async function claimEmployeeInviteIfExists(user: User): Promise<EmployeeRecord | null> {
  if (!db || !user.email || !user.emailVerified) return null;

  const existingPromise = inFlightInviteClaims.get(user.uid);
  if (existingPromise) return existingPromise;

  const task = (async (): Promise<EmployeeRecord | null> => {
    if (!db || !user.email) return null;
    const emailLower = user.email.trim().toLowerCase();
    const inviteRef = doc(db, 'employee_invites', emailLower);

    let inviteSnap;
    try {
      inviteSnap = await getDoc(inviteRef);
    } catch {
      return null;
    }

    if (!inviteSnap.exists()) return null;
    const invite = inviteSnap.data() as Record<string, unknown>;
    if (invite.status !== 'pending') return null;

    const safeSkills = Array.isArray(invite.skills)
      ? invite.skills.map((s) => String(s).trim().slice(0, 60)).filter(Boolean).slice(0, 25)
      : undefined;

    // Keep employeeCode, designation, department, monthlySalary, salaryCurrency, and
    // defaultCommissionRate identical to the invite doc so strict Firestore equality rules match.
    const employeePayload = removeUndefined({
      id: user.uid,
      authUid: user.uid,
      employeeCode: invite.employeeCode,
      fullName: String(invite.fullName || user.displayName || emailLower.split('@')[0]).slice(0, 140),
      role: 'employee',
      status: 'active',
      designation: invite.designation,
      department: invite.department,
      employmentType: invite.employmentType || 'Full-time',
      joiningDate: String(invite.joiningDate || getTodayDateKey()).slice(0, 20),
      officialEmail: emailLower,
      personalEmail:
        typeof invite.personalEmail === 'string' && invite.personalEmail
          ? invite.personalEmail.slice(0, 200)
          : undefined,
      phone: typeof invite.phone === 'string' && invite.phone ? invite.phone.slice(0, 40) : undefined,
      whatsapp:
        typeof invite.whatsapp === 'string' && invite.whatsapp ? invite.whatsapp.slice(0, 40) : undefined,
      telegram:
        typeof invite.telegram === 'string' && invite.telegram ? invite.telegram.slice(0, 80) : undefined,
      facebook:
        typeof invite.facebook === 'string' && invite.facebook ? invite.facebook.slice(0, 240) : undefined,
      linkedin:
        typeof invite.linkedin === 'string' && invite.linkedin ? invite.linkedin.slice(0, 240) : undefined,
      address:
        typeof invite.address === 'string' && invite.address ? invite.address.slice(0, 400) : undefined,
      dob: typeof invite.dob === 'string' && invite.dob ? invite.dob.slice(0, 20) : undefined,
      avatarUrl: user.photoURL ? user.photoURL.slice(0, 1000) : undefined,
      monthlySalary: invite.monthlySalary ?? 0,
      salaryCurrency: invite.salaryCurrency || 'BDT',
      defaultCommissionRate: invite.defaultCommissionRate ?? 0,
      paymentMethod:
        typeof invite.paymentMethod === 'string' && invite.paymentMethod
          ? invite.paymentMethod.slice(0, 80)
          : undefined,
      paymentDetails:
        typeof invite.paymentDetails === 'string' && invite.paymentDetails
          ? invite.paymentDetails.slice(0, 300)
          : undefined,
      skills: safeSkills && safeSkills.length > 0 ? safeSkills : undefined,
      notes: typeof invite.notes === 'string' && invite.notes ? invite.notes.slice(0, 2000) : undefined,
      mustChangePassword: false,
      createdBy: String(invite.createdBy || 'admin').slice(0, 200),
      lastLoginAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const batch = writeBatch(db);
    batch.set(doc(db, 'employees', user.uid), employeePayload);
    batch.update(inviteRef, {
      status: 'claimed',
      claimedByUid: user.uid,
      claimedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      return {
        ...(employeePayload as unknown as EmployeeRecord),
        createdAt: null,
        updatedAt: null,
        lastLoginAt: null,
      };
    } catch (error) {
      // Recovery: another tab/call may have completed the invite claim right before us.
      try {
        const existing = await getEmployeeByUid(user.uid);
        if (existing) return existing;
      } catch {
        // Fall through to throw original error
      }
      handleFirestoreError(error, OperationType.WRITE, `employees/${user.uid}`);
    }
  })();

  inFlightInviteClaims.set(user.uid, task);
  try {
    return await task;
  } finally {
    inFlightInviteClaims.delete(user.uid);
  }
}

// =============================================================================
// PORTAL PROJECTS & DEALS
// =============================================================================

export function subscribeAllPortalProjects(cb: (items: PortalProjectRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'portal_projects'), orderBy('updatedAt', 'desc'), limit(300));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as PortalProjectRecord)),
    (error) => handleFirestoreError(error, OperationType.LIST, 'portal_projects')
  );
}

export function subscribeEmployeeProjects(
  employeeId: string,
  cb: (items: PortalProjectRecord[]) => void
): Unsubscribe {
  if (!db || !employeeId) return () => {};
  const q = query(
    collection(db, 'portal_projects'),
    where('employeeId', '==', employeeId),
    limit(150)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as PortalProjectRecord);
      items.sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
      cb(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'portal_projects')
  );
}

export async function createPortalProject(
  payload: Omit<PortalProjectRecord, 'id' | 'createdAt' | 'updatedAt' | 'submittedAt' | 'approvedAt' | 'completedAt'>,
  options: { markSubmitted?: boolean; isAdmin?: boolean } = {}
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const id = makeSafeId('prj');
  const estimated = calculateCommission(
    payload.dealAmount,
    payload.commissionRate,
    payload.commissionOverrideType,
    payload.commissionFixedAmount
  );
  try {
    await setDoc(
      doc(db, 'portal_projects', id),
      removeUndefined({
        ...payload,
        id,
        estimatedCommission: estimated,
        approvedCommission: options.isAdmin ? payload.approvedCommission : 0,
        paymentStatus: options.isAdmin ? payload.paymentStatus : 'Unpaid',
        submittedAt: options.markSubmitted ? serverTimestamp() : undefined,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `portal_projects/${id}`);
  }
}

export async function updatePortalProjectByEmployee(
  projectId: string,
  updates: {
    title: string;
    clientName: string;
    clientContact?: string;
    serviceCategory: string;
    description?: string;
    dealCurrency: PortalProjectRecord['dealCurrency'];
    dealAmount: number;
    commissionRate: number;
    status: 'Draft' | 'Submitted';
    startDate?: string;
    dueDate?: string;
    employeeNotes?: string;
    evidenceUrls?: string[];
    history?: ProjectHistoryEntry[];
  }
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const estimated = calculateCommission(updates.dealAmount, updates.commissionRate, 'default', 0);
  try {
    await updateDoc(
      doc(db, 'portal_projects', projectId),
      removeUndefined({
        ...updates,
        estimatedCommission: estimated,
        submittedAt: updates.status === 'Submitted' ? serverTimestamp() : undefined,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `portal_projects/${projectId}`);
  }
}

export async function reviewPortalProjectByAdmin(params: {
  project: PortalProjectRecord;
  newStatus: ProjectStatus;
  adminEmail: string;
  adminUid: string;
  dealAmount?: number;
  commissionOverrideType?: PortalProjectRecord['commissionOverrideType'];
  commissionRate?: number;
  commissionFixedAmount?: number;
  approvedCommission?: number;
  paymentStatus?: PortalProjectRecord['paymentStatus'];
  rejectionReason?: string;
  adminNotes?: string;
  financialNotes?: string;
}): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const { project, newStatus, adminEmail, adminUid } = params;
  const dealAmount = params.dealAmount ?? project.dealAmount;
  const overrideType = params.commissionOverrideType ?? project.commissionOverrideType;
  const rate = params.commissionRate ?? project.commissionRate;
  const fixedAmount = params.commissionFixedAmount ?? project.commissionFixedAmount;
  const computedCommission = calculateCommission(dealAmount, rate, overrideType, fixedAmount);
  const approvedCommission =
    newStatus === 'Approved' || newStatus === 'Completed'
      ? (params.approvedCommission ?? computedCommission)
      : project.approvedCommission;

  const historyEntry: ProjectHistoryEntry = {
    status: newStatus,
    actor: adminEmail,
    role: 'admin',
    note: params.rejectionReason || params.adminNotes || `Status updated to ${newStatus}`,
    at: new Date().toISOString(),
  };

  const nextHistory = [...(project.history || []).slice(-23), historyEntry];

  try {
    await updateDoc(
      doc(db, 'portal_projects', project.id),
      removeUndefined({
        dealAmount,
        commissionOverrideType: overrideType,
        commissionRate: rate,
        commissionFixedAmount: fixedAmount,
        estimatedCommission: computedCommission,
        approvedCommission,
        paymentStatus: params.paymentStatus ?? project.paymentStatus,
        status: newStatus,
        approvedAt:
          newStatus === 'Approved' || newStatus === 'Completed'
            ? project.approvedAt || serverTimestamp()
            : undefined,
        approvedBy:
          newStatus === 'Approved' || newStatus === 'Completed'
            ? project.approvedBy || adminEmail.toLowerCase()
            : undefined,
        completedAt: newStatus === 'Completed' ? serverTimestamp() : undefined,
        rejectionReason: params.rejectionReason ?? project.rejectionReason ?? '',
        adminNotes: params.adminNotes ?? project.adminNotes ?? '',
        financialNotes: params.financialNotes ?? project.financialNotes ?? '',
        history: nextHistory,
        updatedAt: serverTimestamp(),
      })
    );

    // Automatically log/sync commission ledger entry on approval
    if (newStatus === 'Approved' || newStatus === 'Completed') {
      const commId = `comm_${project.id}`;
      await setDoc(
        doc(db, 'commissions', commId),
        {
          id: commId,
          employeeId: project.employeeId,
          employeeName: project.employeeName,
          portalProjectId: project.id,
          projectTitle: project.title,
          currency: project.dealCurrency,
          dealAmount,
          rate: overrideType === 'fixed' ? 0 : rate,
          type: overrideType === 'fixed' ? 'fixed' : 'percent',
          amount: approvedCommission,
          status: params.paymentStatus === 'Paid' ? 'Paid' : 'Approved',
          notes: params.financialNotes || `Approved commission for ${project.title}`,
          createdBy: adminEmail.toLowerCase(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: false }
      ).catch(async () => {
        await updateDoc(doc(db, 'commissions', commId), {
          dealAmount,
          rate: overrideType === 'fixed' ? 0 : rate,
          type: overrideType === 'fixed' ? 'fixed' : 'percent',
          amount: approvedCommission,
          status: params.paymentStatus === 'Paid' ? 'Paid' : 'Approved',
          updatedAt: serverTimestamp(),
        });
      });
    }

    await createPortalNotification({
      recipientId: project.employeeId,
      recipientRole: 'employee',
      title: `Project ${newStatus}: ${project.title}`,
      message:
        params.rejectionReason ||
        `Your project "${project.title}" has been marked as ${newStatus}.`,
      category: 'project',
      link: '/employee/projects',
      createdBy: adminUid,
    });

    await writePortalAuditLog({
      actorId: adminUid,
      actorEmail: adminEmail,
      actorRole: 'admin',
      action: `project_${newStatus.toLowerCase().replace(/\s+/g, '_')}`,
      entityType: 'portal_project',
      entityId: project.id,
      summary: `${newStatus} project "${project.title}" (${project.employeeName}) — Deal ${project.dealCurrency} ${dealAmount}, Commission ${approvedCommission}.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `portal_projects/${project.id}`);
  }
}

export async function deletePortalProject(projectId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'portal_projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `portal_projects/${projectId}`);
  }
}

// =============================================================================
// TASKS
// =============================================================================

export function subscribeAllTasks(cb: (items: PortalTaskRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'tasks'), orderBy('updatedAt', 'desc'), limit(300));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as PortalTaskRecord)),
    (error) => handleFirestoreError(error, OperationType.LIST, 'tasks')
  );
}

export function subscribeEmployeeTasks(
  employeeId: string,
  cb: (items: PortalTaskRecord[]) => void
): Unsubscribe {
  if (!db || !employeeId) return () => {};
  const q = query(collection(db, 'tasks'), where('employeeId', '==', employeeId), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as PortalTaskRecord);
      items.sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
      cb(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'tasks')
  );
}

export async function createPortalTask(
  payload: Omit<PortalTaskRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const id = makeSafeId('tsk');
  try {
    await setDoc(
      doc(db, 'tasks', id),
      removeUndefined({
        ...payload,
        id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `tasks/${id}`);
  }
}

export async function updatePortalTask(
  taskId: string,
  updates: Partial<Omit<PortalTaskRecord, 'id' | 'createdAt' | 'assignedBy'>> & {
    markCompleted?: boolean;
  }
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const { markCompleted, ...rest } = updates;
  try {
    await updateDoc(
      doc(db, 'tasks', taskId),
      removeUndefined({
        ...rest,
        completedAt: markCompleted ? serverTimestamp() : undefined,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
  }
}

export async function deletePortalTask(taskId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'tasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `tasks/${taskId}`);
  }
}

// =============================================================================
// FINANCE: SALARIES, COMMISSIONS, PAYMENTS
// =============================================================================

export function subscribeAllSalaries(cb: (items: SalaryRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'salaries'), orderBy('updatedAt', 'desc'), limit(300));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as SalaryRecord)),
    (error) => handleFirestoreError(error, OperationType.LIST, 'salaries')
  );
}

export function subscribeEmployeeSalaries(
  employeeId: string,
  cb: (items: SalaryRecord[]) => void
): Unsubscribe {
  if (!db || !employeeId) return () => {};
  const q = query(collection(db, 'salaries'), where('employeeId', '==', employeeId), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as SalaryRecord);
      items.sort((a, b) => b.periodMonth.localeCompare(a.periodMonth));
      cb(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'salaries')
  );
}

export async function saveSalaryRecord(
  payload: Omit<SalaryRecord, 'id' | 'createdAt' | 'updatedAt' | 'netPayable'>,
  existingId?: string
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const id = existingId || `sal_${payload.employeeId}_${payload.periodMonth.replace('-', '')}`;
  const netPayable =
    Math.round(
      (payload.baseSalary +
        payload.commissionAmount +
        payload.bonuses -
        payload.deductions -
        payload.advances) *
        100
    ) / 100;
  try {
    const existing = await getDoc(doc(db, 'salaries', id));
    if (existing.exists()) {
      await updateDoc(
        doc(db, 'salaries', id),
        removeUndefined({
          currency: payload.currency,
          baseSalary: payload.baseSalary,
          commissionAmount: payload.commissionAmount,
          bonuses: payload.bonuses,
          deductions: payload.deductions,
          advances: payload.advances,
          netPayable,
          paidAmount: payload.paidAmount,
          paymentStatus: payload.paymentStatus,
          paidAt: payload.paymentStatus === 'Paid' ? serverTimestamp() : undefined,
          paymentRef: payload.paymentRef,
          notes: payload.notes,
          updatedBy: payload.updatedBy,
          updatedAt: serverTimestamp(),
        })
      );
    } else {
      await setDoc(
        doc(db, 'salaries', id),
        removeUndefined({
          ...payload,
          id,
          netPayable,
          paidAt: payload.paymentStatus === 'Paid' ? serverTimestamp() : undefined,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `salaries/${id}`);
  }
}

export function subscribeAllCommissions(cb: (items: CommissionRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'commissions'), orderBy('updatedAt', 'desc'), limit(300));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as CommissionRecord)),
    (error) => handleFirestoreError(error, OperationType.LIST, 'commissions')
  );
}

export function subscribeEmployeeCommissions(
  employeeId: string,
  cb: (items: CommissionRecord[]) => void
): Unsubscribe {
  if (!db || !employeeId) return () => {};
  const q = query(collection(db, 'commissions'), where('employeeId', '==', employeeId), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as CommissionRecord);
      items.sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
      cb(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'commissions')
  );
}

export async function createCommissionEntry(
  payload: Omit<CommissionRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const id = makeSafeId('com');
  try {
    await setDoc(
      doc(db, 'commissions', id),
      removeUndefined({
        ...payload,
        id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `commissions/${id}`);
  }
}

export async function updateCommissionStatus(
  id: string,
  status: CommissionRecord['status'],
  notes?: string
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await updateDoc(
      doc(db, 'commissions', id),
      removeUndefined({ status, notes, updatedAt: serverTimestamp() })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `commissions/${id}`);
  }
}

export function subscribeAllPayments(cb: (items: PaymentRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'payments'), orderBy('createdAt', 'desc'), limit(300));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as PaymentRecord)),
    (error) => handleFirestoreError(error, OperationType.LIST, 'payments')
  );
}

export function subscribeEmployeePayments(
  employeeId: string,
  cb: (items: PaymentRecord[]) => void
): Unsubscribe {
  if (!db || !employeeId) return () => {};
  const q = query(collection(db, 'payments'), where('employeeId', '==', employeeId), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as PaymentRecord);
      items.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      cb(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'payments')
  );
}

export async function recordConfirmedPayment(
  payload: Omit<PaymentRecord, 'id' | 'createdAt'>
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const id = makeSafeId('pay');
  try {
    await setDoc(
      doc(db, 'payments', id),
      removeUndefined({
        ...payload,
        id,
        createdAt: serverTimestamp(),
      })
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `payments/${id}`);
  }
}

// =============================================================================
// ATTENDANCE & LEAVE
// =============================================================================

export function subscribeAllAttendance(cb: (items: AttendanceRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'attendance'), orderBy('updatedAt', 'desc'), limit(300));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as AttendanceRecord)),
    (error) => handleFirestoreError(error, OperationType.LIST, 'attendance')
  );
}

export function subscribeEmployeeAttendance(
  employeeId: string,
  cb: (items: AttendanceRecord[]) => void
): Unsubscribe {
  if (!db || !employeeId) return () => {};
  const q = query(collection(db, 'attendance'), where('employeeId', '==', employeeId), limit(120));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as AttendanceRecord);
      items.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
      cb(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'attendance')
  );
}

export async function checkInToday(
  employeeId: string,
  employeeName: string,
  workStartTime = '10:00',
  workNote?: string
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const dateKey = getTodayDateKey();
  const id = `att_${employeeId}_${dateKey.replace(/-/g, '')}`;
  const now = new Date();
  const [startH, startM] = workStartTime.split(':').map((n) => parseInt(n, 10) || 0);
  const startMinutes = startH * 60 + startM + 15; // 15-min grace period
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const status: AttendanceRecord['status'] = nowMinutes > startMinutes ? 'Late' : 'Present';

  try {
    await setDoc(
      doc(db, 'attendance', id),
      removeUndefined({
        id,
        employeeId,
        employeeName,
        dateKey,
        checkInAt: serverTimestamp(),
        status,
        workNote: workNote?.slice(0, 1000) || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `attendance/${id}`);
  }
}

export async function checkOutRecord(
  record: AttendanceRecord,
  workNote?: string
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  const checkInMs = record.checkInAt?.toMillis?.() ?? Date.now();
  const totalMinutes = Math.min(1440, Math.max(0, Math.round((Date.now() - checkInMs) / 60000)));
  try {
    await updateDoc(
      doc(db, 'attendance', record.id),
      removeUndefined({
        checkOutAt: serverTimestamp(),
        totalMinutes,
        workNote: workNote !== undefined ? workNote.slice(0, 1000) : record.workNote,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `attendance/${record.id}`);
  }
}

export async function correctAttendanceByAdmin(
  recordId: string,
  updates: { status: AttendanceRecord['status']; totalMinutes?: number; workNote?: string; correctedBy: string }
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await updateDoc(
      doc(db, 'attendance', recordId),
      removeUndefined({
        ...updates,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `attendance/${recordId}`);
  }
}

export function subscribeAllLeaveRequests(cb: (items: LeaveRequestRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'leaveRequests'), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as LeaveRequestRecord)),
    (error) => handleFirestoreError(error, OperationType.LIST, 'leaveRequests')
  );
}

export function subscribeEmployeeLeaveRequests(
  employeeId: string,
  cb: (items: LeaveRequestRecord[]) => void
): Unsubscribe {
  if (!db || !employeeId) return () => {};
  const q = query(collection(db, 'leaveRequests'), where('employeeId', '==', employeeId), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as LeaveRequestRecord);
      items.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      cb(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'leaveRequests')
  );
}

export async function submitLeaveRequest(
  payload: Omit<LeaveRequestRecord, 'id' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const id = makeSafeId('lv');
  try {
    await setDoc(
      doc(db, 'leaveRequests', id),
      removeUndefined({
        ...payload,
        id,
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `leaveRequests/${id}`);
  }
}

export async function cancelOwnLeaveRequest(id: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await updateDoc(doc(db, 'leaveRequests', id), {
      status: 'Cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leaveRequests/${id}`);
  }
}

export async function reviewLeaveRequest(
  id: string,
  status: 'Approved' | 'Rejected',
  adminComment: string,
  adminEmail: string
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await updateDoc(doc(db, 'leaveRequests', id), {
      status,
      adminComment: adminComment.slice(0, 1000),
      reviewedBy: adminEmail.toLowerCase(),
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leaveRequests/${id}`);
  }
}

// =============================================================================
// DOCUMENTS & ANNOUNCEMENTS
// =============================================================================

export function subscribeAllDocuments(cb: (items: PortalDocumentRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'documents'), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as PortalDocumentRecord)),
    (error) => handleFirestoreError(error, OperationType.LIST, 'documents')
  );
}

/**
 * Uses two separate scoped queries to stay cleanly compliant with Firestore OR-free list rule checks.
 */
export function subscribeEmployeeDocuments(
  employeeId: string,
  cb: (items: PortalDocumentRecord[]) => void
): Unsubscribe {
  if (!db || !employeeId) return () => {};
  let companyDocs: PortalDocumentRecord[] = [];
  let personalDocs: PortalDocumentRecord[] = [];

  const emit = () => {
    const map = new Map<string, PortalDocumentRecord>();
    for (const d of [...companyDocs, ...personalDocs]) {
      map.set(d.id, d);
    }
    const merged = Array.from(map.values());
    merged.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
    cb(merged);
  };

  const unsubAll = onSnapshot(
    query(collection(db, 'documents'), where('visibility', '==', 'all'), limit(100)),
    (snap) => {
      companyDocs = snap.docs.map((d) => d.data() as PortalDocumentRecord);
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'documents')
  );

  const unsubOwn = onSnapshot(
    query(collection(db, 'documents'), where('employeeId', '==', employeeId), limit(100)),
    (snap) => {
      personalDocs = snap.docs.map((d) => d.data() as PortalDocumentRecord);
      emit();
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'documents')
  );

  return () => {
    unsubAll();
    unsubOwn();
  };
}

export async function uploadPortalDocumentFile(
  file: File,
  visibility: 'all' | 'employee',
  docId: string,
  employeeId?: string
): Promise<{ url: string; storagePath: string }> {
  if (!storage) {
    throw new Error('Firebase Storage is not configured in this environment.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const storagePath =
    visibility === 'employee' && employeeId
      ? `portal-docs/employees/${employeeId}/${docId}/${safeName}`
      : `portal-docs/company/${docId}/${safeName}`;
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, file, { contentType: file.type || 'application/octet-stream' });
  const url = await getDownloadURL(storageRef);
  return { url, storagePath };
}

export async function createPortalDocument(
  payload: Omit<PortalDocumentRecord, 'createdAt'>
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await setDoc(
      doc(db, 'documents', payload.id),
      removeUndefined({
        ...payload,
        createdAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `documents/${payload.id}`);
  }
}

export async function deletePortalDocument(docId: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'documents', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `documents/${docId}`);
  }
}

export function subscribeAllAnnouncements(cb: (items: AnnouncementRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as AnnouncementRecord)),
    (error) => handleFirestoreError(error, OperationType.LIST, 'announcements')
  );
}

export function subscribePublishedAnnouncements(cb: (items: AnnouncementRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'announcements'), where('published', '==', true), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as AnnouncementRecord);
      items.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      cb(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'announcements')
  );
}

export async function createAnnouncement(
  payload: Omit<AnnouncementRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const id = makeSafeId('ann');
  try {
    await setDoc(
      doc(db, 'announcements', id),
      removeUndefined({
        ...payload,
        id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `announcements/${id}`);
  }
}

export async function updateAnnouncement(
  id: string,
  updates: Partial<Omit<AnnouncementRecord, 'id' | 'createdBy' | 'createdAt'>>
): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await updateDoc(
      doc(db, 'announcements', id),
      removeUndefined({ ...updates, updatedAt: serverTimestamp() })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `announcements/${id}`);
  }
}

export async function deleteAnnouncement(id: string): Promise<void> {
  if (!db) throw new Error('Firestore is not configured.');
  try {
    await deleteDoc(doc(db, 'announcements', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `announcements/${id}`);
  }
}

// =============================================================================
// NOTIFICATIONS
// =============================================================================

export function subscribeNotificationsForRecipient(
  recipientId: string,
  cb: (items: PortalNotificationRecord[]) => void
): Unsubscribe {
  if (!db || !recipientId) return () => {};
  const q = query(
    collection(db, 'notifications'),
    where('recipientId', '==', recipientId),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as PortalNotificationRecord);
      items.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      cb(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'notifications')
  );
}

export async function markNotificationRead(id: string): Promise<void> {
  if (!db) return;
  try {
    await updateDoc(doc(db, 'notifications', id), { isRead: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${id}`);
  }
}

// =============================================================================
// PRIVATE MESSAGES (ADMIN <-> EMPLOYEE)
// =============================================================================

export function subscribeAllPortalMessages(cb: (items: PortalMessageRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'portal_messages'), orderBy('createdAt', 'desc'), limit(250));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as PortalMessageRecord)),
    (error) => handleFirestoreError(error, OperationType.LIST, 'portal_messages')
  );
}

export function subscribeEmployeeMessages(
  employeeId: string,
  cb: (items: PortalMessageRecord[]) => void
): Unsubscribe {
  if (!db || !employeeId) return () => {};
  const q = query(
    collection(db, 'portal_messages'),
    where('employeeId', '==', employeeId),
    limit(150)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as PortalMessageRecord);
      items.sort((a, b) => (a.createdAt?.toMillis?.() ?? 0) - (b.createdAt?.toMillis?.() ?? 0));
      cb(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'portal_messages')
  );
}

export async function sendPortalMessage(
  payload: Omit<PortalMessageRecord, 'id' | 'createdAt'>
): Promise<string> {
  if (!db) throw new Error('Firestore is not configured.');
  const id = makeSafeId('msg');
  try {
    await setDoc(
      doc(db, 'portal_messages', id),
      removeUndefined({
        ...payload,
        id,
        createdAt: serverTimestamp(),
      })
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `portal_messages/${id}`);
  }
}

export async function markPortalMessageRead(
  id: string,
  viewerRole: 'admin' | 'employee'
): Promise<void> {
  if (!db) return;
  try {
    await updateDoc(
      doc(db, 'portal_messages', id),
      viewerRole === 'admin' ? { isReadByAdmin: true } : { isReadByEmployee: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `portal_messages/${id}`);
  }
}

// =============================================================================
// AUDIT LOGS
// =============================================================================

export function subscribeAuditLogs(cb: (items: AuditLogRecord[]) => void): Unsubscribe {
  if (!db) return () => {};
  const q = query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => cb(snap.docs.map((d) => d.data() as AuditLogRecord)),
    (error) => handleFirestoreError(error, OperationType.LIST, 'auditLogs')
  );
}

export async function fetchEmployeeHistoryCount(employeeId: string): Promise<number> {
  if (!db) return 0;
  const [pSnap, sSnap, paySnap] = await Promise.all([
    getDocs(query(collection(db, 'portal_projects'), where('employeeId', '==', employeeId), limit(1))),
    getDocs(query(collection(db, 'salaries'), where('employeeId', '==', employeeId), limit(1))),
    getDocs(query(collection(db, 'payments'), where('employeeId', '==', employeeId), limit(1))),
  ]);
  return pSnap.size + sSnap.size + paySnap.size;
}
