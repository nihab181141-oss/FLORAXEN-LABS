import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { User } from 'firebase/auth';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Inbox,
  KeyRound,
  Loader2,
  Mail,
  MessageCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  UserX,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  BTN_ACCENT,
  BTN_DANGER,
  BTN_OUTLINE,
  BTN_PRIMARY,
  EmptyState,
  INPUT_CLASS,
  InitialsAvatar,
  KpiMetricTile,
  LABEL_CLASS,
  PortalModal,
  PortalNotice,
  PortalPageHeader,
  StatusTag,
} from '@/components/portal/PortalUi';
import {
  DOC_LABELS,
  REJECTION_REASON_PRESETS,
  type ApplicationDocumentRecord,
  type ApplicationStatus,
  type JobApplicationRecord,
} from '@/types/application';
import {
  DEFAULT_DEPARTMENTS,
  DEFAULT_DESIGNATIONS,
  EMPLOYMENT_TYPES,
  type EmployeeRecord,
  type EmploymentType,
  type PortalCurrency,
} from '@/types/portal';
import {
  deleteJobApplication,
  fetchApplicationDocuments,
  subscribeJobApplications,
  updateApplicationDecision,
} from '@/lib/applicationService';
import {
  sendEmployeeAcceptedEmail,
  sendEmployeeRejectedEmail,
  sendFounderTestWelcomeEmail,
  type NotifyEmailResult,
} from '@/lib/emailNotifyClient';
import { formatBytesCompact } from '@/lib/applicationMedia';
import { generateRejectionLetterPdf } from '@/lib/applicationPdf';
import {
  createEmployeeDoc,
  createEmployeeInvite,
  subscribeEmployees,
  writePortalAuditLog,
} from '@/lib/portalService';
import { provisionEmployeeAuthUser } from '@/lib/portalAuth';
import {
  formatDateTime,
  formatMoney,
  formatShortDate,
  generateEmployeeCode,
  generateTempPassword,
  getTodayDateKey,
  makeSafeId,
} from '@/lib/portalFinance';
import { generateEmployeeWelcomePdf } from '@/lib/portalPdf';
import { CONTACT_INFO } from '@/config/contact';

type StatusFilter = 'All' | ApplicationStatus;
const STATUS_FILTERS: StatusFilter[] = ['All', 'Pending', 'Under Review', 'Accepted', 'Rejected'];

function sanitizePhoneForWa(raw?: string): string {
  if (!raw) return '';
  return raw.replace(/[^\d]/g, '');
}

function safeHttpHref(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
  return null;
}

function DetailRow({ label, value }: { label: string; value?: string | number | null }) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold text-slate-500">{label}</p>
      <p className="text-xs sm:text-sm font-semibold text-heading break-words mt-0.5">{String(value)}</p>
    </div>
  );
}

function LinkRow({ label, url }: { label: string; url?: string }) {
  const href = safeHttpHref(url);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-[#0284C7] transition-colors"
    >
      <span>{label}</span>
      <ExternalLink className="w-3 h-3" aria-hidden="true" />
    </a>
  );
}

function downloadDataUrlFile(docRecord: ApplicationDocumentRecord) {
  const link = document.createElement('a');
  link.href = docRecord.dataUrl;
  link.download = docRecord.fileName || `${docRecord.docKey}.jpg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

interface AcceptFormState {
  officialEmail: string;
  designation: string;
  department: string;
  employmentType: EmploymentType;
  joiningDate: string;
  monthlySalary: string;
  salaryCurrency: PortalCurrency;
  defaultCommissionRate: string;
  tempPassword: string;
  adminNotes: string;
}

interface ProvisionedSummary {
  employee: EmployeeRecord;
  tempPassword?: string;
  authCreated: boolean;
  authWarning?: string;
  trackingCode: string;
  whatsappPhone: string;
  emailResult?: NotifyEmailResult;
}

interface RejectionSummary {
  app: JobApplicationRecord;
  reasonLabel: string;
  decisionMessage: string;
  emailResult?: NotifyEmailResult;
}

export default function ApplicationsManager() {
  const { user } = useOutletContext<{ user: User }>();
  const [applications, setApplications] = useState<JobApplicationRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [copiedApplyLink, setCopiedApplyLink] = useState(false);
  const [sendingTestEmail, setSendingTestEmail] = useState(false);

  // Selected application review modal
  const [selectedApp, setSelectedApp] = useState<JobApplicationRecord | null>(null);
  const [appDocs, setAppDocs] = useState<ApplicationDocumentRecord[]>([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [docsError, setDocsError] = useState('');
  const [lightboxDoc, setLightboxDoc] = useState<ApplicationDocumentRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  // Accept modal state
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [acceptForm, setAcceptForm] = useState<AcceptFormState | null>(null);
  const [acceptError, setAcceptError] = useState('');
  const [acceptBusy, setAcceptBusy] = useState(false);
  const [provisioned, setProvisioned] = useState<ProvisionedSummary | null>(null);
  const [copiedCredsKey, setCopiedCredsKey] = useState<string | null>(null);

  // Reject modal state
  const [rejectOpen, setRejectOpen] = useState(false);
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectMessage, setRejectMessage] = useState('');
  const [rejectAdminNotes, setRejectAdminNotes] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [rejectBusy, setRejectBusy] = useState(false);
  const [rejectionSaved, setRejectionSaved] = useState<RejectionSummary | null>(null);

  useEffect(() => {
    const unsubApps = subscribeJobApplications(
      (items) => {
        setApplications(items);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoading(false);
        setNotice({
          type: 'error',
          message: 'Unable to load applications right now. Please confirm security rules are deployed.',
        });
      }
    );
    const unsubEmps = subscribeEmployees((items) => setEmployees(items));
    return () => {
      unsubApps();
      unsubEmps();
    };
  }, []);

  // Keep selectedApp synchronized with real-time updates
  useEffect(() => {
    if (!selectedApp) return;
    const latest = applications.find((a) => a.id === selectedApp.id);
    if (latest) setSelectedApp(latest);
  }, [applications, selectedApp]);

  const counts = useMemo(() => {
    return {
      total: applications.length,
      pending: applications.filter((a) => a.status === 'Pending').length,
      underReview: applications.filter((a) => a.status === 'Under Review').length,
      accepted: applications.filter((a) => a.status === 'Accepted').length,
      rejected: applications.filter((a) => a.status === 'Rejected').length,
    };
  }, [applications]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      if (statusFilter !== 'All' && app.status !== statusFilter) return false;
      if (!q) return true;
      return (
        app.fullName.toLowerCase().includes(q) ||
        app.personalEmail.toLowerCase().includes(q) ||
        app.positionApplied.toLowerCase().includes(q) ||
        app.trackingCode.toLowerCase().includes(q) ||
        (app.department || '').toLowerCase().includes(q) ||
        app.phone.toLowerCase().includes(q)
      );
    });
  }, [applications, search, statusFilter]);

  const applyUrl = `${CONTACT_INFO.websiteUrl}/apply`;

  const copyApplyLink = async () => {
    try {
      await navigator.clipboard.writeText(applyUrl);
      setCopiedApplyLink(true);
      setNotice({ type: 'success', message: `Copied shareable link: ${applyUrl}` });
      window.setTimeout(() => setCopiedApplyLink(false), 2000);
    } catch {
      setNotice({ type: 'error', message: `Copy manually: ${applyUrl}` });
    }
  };

  const copyValue = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCredsKey(key);
      window.setTimeout(() => setCopiedCredsKey(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const openReviewModal = async (app: JobApplicationRecord) => {
    setSelectedApp(app);
    setConfirmDeleteId(null);
    setAppDocs([]);
    setDocsError('');
    setDocsLoading(true);
    try {
      const docs = await fetchApplicationDocuments(app.id);
      setAppDocs(docs);
    } catch (err) {
      setDocsError(
        err instanceof Error ? err.message : 'Unable to load verification documents.'
      );
    } finally {
      setDocsLoading(false);
    }
  };

  const handleMarkUnderReview = async (app: JobApplicationRecord) => {
    setActionBusy(true);
    try {
      await updateApplicationDecision({
        app,
        status: 'Under Review',
        reviewedBy: user.email || 'owner',
        actorUid: user.uid,
      });
      await writePortalAuditLog({
        actorId: user.uid,
        actorEmail: user.email || 'owner',
        actorRole: 'admin',
        action: 'application_under_review',
        entityType: 'job_application',
        entityId: app.id,
        summary: `Marked application ${app.trackingCode} (${app.fullName}) as Under Review.`,
      });
      setNotice({ type: 'success', message: `${app.fullName} marked as Under Review.` });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not update status.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleEnableGoogleLogin = async (app: JobApplicationRecord) => {
    setActionBusy(true);
    try {
      const existingEmp = employees.find(
        (e) =>
          (app.createdEmployeeId && e.id === app.createdEmployeeId) ||
          (app.createdEmployeeCode && e.employeeCode === app.createdEmployeeCode) ||
          e.personalEmail?.toLowerCase() === app.personalEmail.toLowerCase() ||
          e.officialEmail?.toLowerCase() === app.personalEmail.toLowerCase()
      );
      const targetEmail = (existingEmp?.officialEmail || app.personalEmail).trim().toLowerCase();
      const payload: Omit<EmployeeRecord, 'createdAt' | 'updatedAt' | 'lastLoginAt'> = {
        id: existingEmp?.id || app.createdEmployeeId || makeSafeId('emp'),
        authUid: existingEmp?.authUid || app.createdEmployeeId || makeSafeId('emp'),
        employeeCode: existingEmp?.employeeCode || app.createdEmployeeCode || generateEmployeeCode(employees.map((e) => e.employeeCode)),
        fullName: (existingEmp?.fullName || app.fullName).slice(0, 140),
        role: 'employee',
        status: 'pending_auth',
        designation: (existingEmp?.designation || app.positionApplied || DEFAULT_DESIGNATIONS[0]).slice(0, 100),
        department: (existingEmp?.department || app.department || DEFAULT_DEPARTMENTS[0]).slice(0, 100),
        employmentType: existingEmp?.employmentType || app.employmentType || 'Full-time',
        joiningDate: existingEmp?.joiningDate || app.earliestStartDate || getTodayDateKey(),
        officialEmail: targetEmail,
        personalEmail: app.personalEmail,
        phone: existingEmp?.phone || app.phone,
        whatsapp: existingEmp?.whatsapp || app.whatsapp,
        telegram: existingEmp?.telegram || app.telegram,
        facebook: existingEmp?.facebook || app.facebookUrl,
        linkedin: existingEmp?.linkedin || app.linkedinUrl,
        address: existingEmp?.address || app.currentAddress || app.cityCountry,
        dob: existingEmp?.dob || app.dob,
        monthlySalary: existingEmp?.monthlySalary ?? (Number(app.expectedSalary) || 0),
        salaryCurrency: existingEmp?.salaryCurrency || app.salaryCurrency || 'BDT',
        defaultCommissionRate: existingEmp?.defaultCommissionRate ?? 10,
        paymentMethod: existingEmp?.paymentMethod || app.paymentMethod,
        paymentDetails: existingEmp?.paymentDetails,
        skills: existingEmp?.skills || app.skills,
        notes: existingEmp?.notes || app.adminNotes,
        mustChangePassword: false,
        createdBy: user.uid,
      };
      await createEmployeeInvite(payload);
      await writePortalAuditLog({
        actorId: user.uid,
        actorEmail: user.email || 'owner',
        actorRole: 'admin',
        action: 'employee_google_invite_reset',
        entityType: 'job_application',
        entityId: app.id,
        summary: `Enabled/reset Google Sign-In invite for ${app.fullName} (${targetEmail}).`,
      });
      setNotice({
        type: 'success',
        message: `Google Sign-In is now enabled for ${targetEmail}. They can sign in immediately with Continue with Google.`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not enable Google Sign-In invite.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleResendWelcomeEmail = async (app: JobApplicationRecord) => {
    setActionBusy(true);
    try {
      const emp = buildSnapshotForWelcomePdf(app);
      const emailRes = await sendEmployeeAcceptedEmail(user, {
        fullName: emp.fullName,
        officialEmail: emp.officialEmail,
        personalEmail: emp.personalEmail,
        employeeCode: emp.employeeCode,
        designation: emp.designation,
        department: emp.department,
        employmentType: emp.employmentType,
        joiningDate: emp.joiningDate,
        salaryText: formatMoney(emp.monthlySalary, emp.salaryCurrency),
        commissionText: `${emp.defaultCommissionRate}%`,
        trackingCode: app.trackingCode,
      });
      setNotice({
        type: emailRes.sent ? 'success' : 'error',
        message: emailRes.sent
          ? `Welcome email sent from floraxenlabs@gmail.com to ${emailRes.recipient || emp.officialEmail}.`
          : emailRes.reason === 'not_configured'
            ? 'Automatic email is not active yet — add GMAIL_APP_PASSWORD in server environment variables.'
            : emailRes.error || 'Could not send welcome email right now.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleResendRejectionEmail = async (app: JobApplicationRecord) => {
    setActionBusy(true);
    try {
      const emailRes = await sendEmployeeRejectedEmail(user, {
        fullName: app.fullName,
        email: app.personalEmail,
        trackingCode: app.trackingCode,
        positionApplied: app.positionApplied,
        reasonLabel: app.rejectionReason,
        decisionMessage:
          app.decisionMessage ||
          'Thank you for your interest in Floraxen Labs. We will not be moving forward with your application at this time.',
        reviewedDate: app.reviewedAt ? formatShortDate(app.reviewedAt) : undefined,
      });
      setNotice({
        type: emailRes.sent ? 'success' : 'error',
        message: emailRes.sent
          ? `Decision email sent from floraxenlabs@gmail.com to ${app.personalEmail}.`
          : emailRes.reason === 'not_configured'
            ? 'Automatic email is not active yet — add GMAIL_APP_PASSWORD in server environment variables.'
            : emailRes.error || 'Could not send decision email right now.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeleteApplication = async (app: JobApplicationRecord) => {
    setActionBusy(true);
    try {
      await deleteJobApplication(app);
      await writePortalAuditLog({
        actorId: user.uid,
        actorEmail: user.email || 'owner',
        actorRole: 'admin',
        action: 'application_deleted',
        entityType: 'job_application',
        entityId: app.id,
        summary: `Deleted application ${app.trackingCode} (${app.fullName}) and all verification documents.`,
      });
      setSelectedApp(null);
      setConfirmDeleteId(null);
      setNotice({ type: 'success', message: `Deleted application from ${app.fullName}.` });
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not delete application.',
      });
    } finally {
      setActionBusy(false);
    }
  };

  const openAcceptModal = (app: JobApplicationRecord) => {
    setAcceptError('');
    setProvisioned(null);
    setAcceptForm({
      officialEmail: app.personalEmail.toLowerCase(),
      designation: app.positionApplied || DEFAULT_DESIGNATIONS[0],
      department: app.department || DEFAULT_DEPARTMENTS[0],
      employmentType: app.employmentType || 'Full-time',
      joiningDate: app.earliestStartDate || getTodayDateKey(),
      monthlySalary: String(app.expectedSalary ?? 0),
      salaryCurrency: app.salaryCurrency || 'BDT',
      defaultCommissionRate: '10',
      tempPassword: '',
      adminNotes: app.adminNotes || '',
    });
    setAcceptOpen(true);
  };

  const handleConfirmAccept = async () => {
    if (!selectedApp || !acceptForm) return;
    setAcceptError('');

    const cleanEmail = acceptForm.officialEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAcceptError('Please enter a valid official login email.');
      return;
    }
    const rawPassword = acceptForm.tempPassword.trim();
    if (rawPassword && rawPassword.length < 6) {
      setAcceptError('Temporary password must be at least 6 characters (or leave blank for Google Sign-In only).');
      return;
    }

    const monthlySalaryNum = Math.max(0, Number(acceptForm.monthlySalary) || 0);
    const commissionNum = Math.max(0, Math.min(100, Number(acceptForm.defaultCommissionRate) || 0));

    setAcceptBusy(true);
    try {
      const provision = rawPassword
        ? await provisionEmployeeAuthUser(cleanEmail, rawPassword)
        : { ok: false, authProviderDisabled: true, emailAlreadyExists: false, uid: undefined, error: undefined };

      if (rawPassword && !provision.ok && provision.emailAlreadyExists) {
        setAcceptError(provision.error || 'This email already has an authentication account.');
        setAcceptBusy(false);
        return;
      }

      if (rawPassword && !provision.ok && !provision.authProviderDisabled) {
        setAcceptError(provision.error || 'Unable to create employee authentication account.');
        setAcceptBusy(false);
        return;
      }

      const employeeId = provision.ok && provision.uid ? provision.uid : makeSafeId('emp');
      const employeeCode = generateEmployeeCode(employees.map((e) => e.employeeCode));

      const verifiedIdsSummary = [
        selectedApp.nidNumber ? `NID: ${selectedApp.nidNumber}` : '',
        selectedApp.passportNumber ? `Passport: ${selectedApp.passportNumber}` : '',
        selectedApp.licenseNumber ? `Driving License: ${selectedApp.licenseNumber}` : '',
      ].filter(Boolean);

      const notesParts = [
        `Hired from Application ${selectedApp.trackingCode}`,
        `ID Verified: ${verifiedIdsSummary.length > 0 ? verifiedIdsSummary.join(' | ') : selectedApp.idType && selectedApp.idNumber ? `${selectedApp.idType} (${selectedApp.idNumber})` : 'Not provided (Optional)'}`,
        selectedApp.educationDegree
          ? `Education: ${selectedApp.educationDegree}${selectedApp.educationInstitution ? ` — ${selectedApp.educationInstitution}` : ''}${selectedApp.passingYear ? ` (${selectedApp.passingYear})` : ''}`
          : '',
        selectedApp.yearsExperience !== undefined ? `Experience: ${selectedApp.yearsExperience} yr(s)` : '',
        selectedApp.previousRole || selectedApp.previousCompany
          ? `Previous: ${selectedApp.previousRole || ''} @ ${selectedApp.previousCompany || ''}`
          : '',
        selectedApp.emergencyName
          ? `Emergency Contact: ${selectedApp.emergencyName} (${selectedApp.emergencyRelation || 'N/A'}) ${selectedApp.emergencyPhone || ''}`
          : '',
        selectedApp.availabilitySchedule ? `Availability: ${selectedApp.availabilitySchedule}` : '',
        selectedApp.workSetup ? `Work Setup: ${selectedApp.workSetup}` : '',
        acceptForm.adminNotes.trim() ? `Admin Notes: ${acceptForm.adminNotes.trim()}` : '',
      ].filter(Boolean);

      const paymentDetails = [
        selectedApp.accountHolderName ? `Holder: ${selectedApp.accountHolderName}` : '',
        selectedApp.accountNumber ? `Account: ${selectedApp.accountNumber}` : '',
        selectedApp.bankBranchRouting ? `Bank/Routing: ${selectedApp.bankBranchRouting}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      const employeePayload: Omit<EmployeeRecord, 'createdAt' | 'updatedAt' | 'lastLoginAt'> = {
        id: employeeId,
        authUid: employeeId,
        employeeCode,
        fullName: selectedApp.fullName,
        role: 'employee',
        status: provision.ok ? 'active' : 'pending_auth',
        designation: (acceptForm.designation.trim() || selectedApp.positionApplied).slice(0, 100),
        department: (acceptForm.department.trim() || DEFAULT_DEPARTMENTS[0]).slice(0, 100),
        employmentType: acceptForm.employmentType,
        joiningDate: acceptForm.joiningDate || getTodayDateKey(),
        officialEmail: cleanEmail,
        personalEmail: selectedApp.personalEmail,
        phone: selectedApp.phone,
        whatsapp: selectedApp.whatsapp,
        telegram: selectedApp.telegram,
        facebook: selectedApp.facebookUrl,
        linkedin: selectedApp.linkedinUrl,
        address: selectedApp.currentAddress || selectedApp.cityCountry,
        dob: selectedApp.dob,
        monthlySalary: monthlySalaryNum,
        salaryCurrency: acceptForm.salaryCurrency,
        defaultCommissionRate: commissionNum,
        paymentMethod: selectedApp.paymentMethod,
        paymentDetails: paymentDetails ? paymentDetails.slice(0, 300) : undefined,
        skills: selectedApp.skills,
        notes: notesParts.join('\n').slice(0, 2000),
        mustChangePassword: Boolean(provision.ok && rawPassword),
        createdBy: user.uid,
      };

      await createEmployeeDoc(employeePayload);
      await createEmployeeInvite(employeePayload);

      const publicAcceptanceMessage = `Congratulations ${selectedApp.firstName}! Your application for ${acceptForm.designation.trim() || selectedApp.positionApplied} has been approved. Please check your email or WhatsApp for your official Employee Portal login credentials.`;

      await updateApplicationDecision({
        app: selectedApp,
        status: 'Accepted',
        reviewedBy: user.email || 'owner',
        adminNotes: acceptForm.adminNotes.trim(),
        decisionMessage: publicAcceptanceMessage,
        createdEmployeeId: employeeId,
        createdEmployeeCode: employeeCode,
        actorUid: user.uid,
      });

      await writePortalAuditLog({
        actorId: user.uid,
        actorEmail: user.email || 'owner',
        actorRole: 'admin',
        action: 'application_accepted',
        entityType: 'job_application',
        entityId: selectedApp.id,
        summary: `Accepted ${selectedApp.fullName} (${selectedApp.trackingCode}) and created employee ${employeeCode}.`,
      });

      const emailResult = await sendEmployeeAcceptedEmail(user, {
        fullName: employeePayload.fullName,
        officialEmail: cleanEmail,
        personalEmail: selectedApp.personalEmail,
        employeeCode,
        designation: employeePayload.designation,
        department: employeePayload.department,
        employmentType: employeePayload.employmentType,
        joiningDate: employeePayload.joiningDate,
        salaryText: formatMoney(monthlySalaryNum, acceptForm.salaryCurrency),
        commissionText: `${commissionNum}%`,
        trackingCode: selectedApp.trackingCode,
        tempPassword: provision.ok && rawPassword ? rawPassword : undefined,
      });

      setProvisioned({
        employee: employeePayload as EmployeeRecord,
        tempPassword: provision.ok && rawPassword ? rawPassword : undefined,
        authCreated: provision.ok,
        authWarning: undefined,
        trackingCode: selectedApp.trackingCode,
        whatsappPhone: sanitizePhoneForWa(selectedApp.whatsapp || selectedApp.phone),
        emailResult,
      });
      setNotice({
        type: 'success',
        message: emailResult.sent
          ? `${selectedApp.fullName} accepted as ${employeeCode} and welcome email sent automatically to ${emailResult.recipient || cleanEmail}.`
          : `${selectedApp.fullName} accepted and onboarded as ${employeeCode}.`,
      });
    } catch (err) {
      setAcceptError(
        err instanceof Error ? err.message : 'Failed to accept application and create employee account.'
      );
    } finally {
      setAcceptBusy(false);
    }
  };

  const openRejectModal = (app: JobApplicationRecord) => {
    setRejectError('');
    setRejectionSaved(null);
    setSelectedPresetIdx(0);
    const preset = REJECTION_REASON_PRESETS[0];
    setRejectReason(preset.reason);
    setRejectMessage(preset.template.replace(/\{position\}/g, app.positionApplied));
    setRejectAdminNotes(app.adminNotes || '');
    setRejectOpen(true);
  };

  const selectRejectPreset = (idx: number) => {
    if (!selectedApp) return;
    setSelectedPresetIdx(idx);
    const preset = REJECTION_REASON_PRESETS[idx];
    setRejectReason(preset.reason);
    setRejectMessage(preset.template.replace(/\{position\}/g, selectedApp.positionApplied));
  };

  const handleConfirmReject = async () => {
    if (!selectedApp) return;
    if (rejectMessage.trim().length < 15) {
      setRejectError('Please enter a respectful, complete decision message.');
      return;
    }

    setRejectBusy(true);
    setRejectError('');
    try {
      await updateApplicationDecision({
        app: selectedApp,
        status: 'Rejected',
        reviewedBy: user.email || 'owner',
        adminNotes: rejectAdminNotes.trim(),
        rejectionReason: rejectReason.trim() || 'Application not selected',
        decisionMessage: rejectMessage.trim(),
        actorUid: user.uid,
      });

      await writePortalAuditLog({
        actorId: user.uid,
        actorEmail: user.email || 'owner',
        actorRole: 'admin',
        action: 'application_rejected',
        entityType: 'job_application',
        entityId: selectedApp.id,
        summary: `Rejected application ${selectedApp.trackingCode} (${selectedApp.fullName}).`,
      });

      const emailResult = await sendEmployeeRejectedEmail(user, {
        fullName: selectedApp.fullName,
        email: selectedApp.personalEmail,
        trackingCode: selectedApp.trackingCode,
        positionApplied: selectedApp.positionApplied,
        reasonLabel: rejectReason.trim() || 'Application not selected',
        decisionMessage: rejectMessage.trim(),
      });

      setRejectionSaved({
        app: selectedApp,
        reasonLabel: rejectReason.trim() || 'Application not selected',
        decisionMessage: rejectMessage.trim(),
        emailResult,
      });
      setNotice({
        type: 'success',
        message: emailResult.sent
          ? `Decision recorded for ${selectedApp.fullName} and update email sent automatically to ${selectedApp.personalEmail}.`
          : `Decision recorded for ${selectedApp.fullName}. Download the PDF or share the message now.`,
      });
    } catch (err) {
      setRejectError(
        err instanceof Error ? err.message : 'Unable to save rejection decision.'
      );
    } finally {
      setRejectBusy(false);
    }
  };

  const buildWelcomeShareMessage = (p: ProvisionedSummary) => {
    const loginUrl = `${CONTACT_INFO.websiteUrl}/employee/login`;
    const authLine = p.tempPassword
      ? `Temporary Password: ${p.tempPassword}\nPlease sign in and change your temporary password right away (or use Continue with Google).`
      : `Sign-In Method: Click "Continue with Google" using ${p.employee.officialEmail} — no password needed!`;
    return [
      `Congratulations ${p.employee.fullName}!`,
      `Your application for ${p.employee.designation} at Floraxen Labs has been APPROVED.`,
      ``,
      `Employee ID: ${p.employee.employeeCode}`,
      `Portal Login: ${loginUrl}`,
      `Google Email: ${p.employee.officialEmail}`,
      authLine,
      ``,
      `Welcome to the team! — Floraxen Labs`,
    ].join('\n');
  };

  const buildRejectionShareMessage = (r: RejectionSummary) => {
    const statusUrl = `${CONTACT_INFO.websiteUrl}/apply/form?track=${encodeURIComponent(r.app.trackingCode)}`;
    return [
      `Hello ${r.app.fullName},`,
      ``,
      r.decisionMessage,
      ``,
      `You can also view and download your official decision letter PDF here:`,
      statusUrl,
      ``,
      `Reference: ${r.app.trackingCode}`,
      `— Floraxen Labs Hiring Team`,
    ].join('\n');
  };

  const buildSnapshotForWelcomePdf = (app: JobApplicationRecord): EmployeeRecord => {
    const existing = app.createdEmployeeId
      ? employees.find((e) => e.id === app.createdEmployeeId)
      : undefined;
    if (existing) return existing;
    return {
      id: app.createdEmployeeId || app.id,
      authUid: app.createdEmployeeId || '',
      employeeCode: app.createdEmployeeCode || 'FLX-NEW',
      fullName: app.fullName,
      role: 'employee',
      status: 'active',
      designation: app.positionApplied,
      department: app.department || DEFAULT_DEPARTMENTS[0],
      employmentType: app.employmentType,
      joiningDate: app.earliestStartDate || getTodayDateKey(),
      officialEmail: app.personalEmail,
      personalEmail: app.personalEmail,
      phone: app.phone,
      whatsapp: app.whatsapp,
      monthlySalary: app.expectedSalary,
      salaryCurrency: app.salaryCurrency,
      defaultCommissionRate: 10,
      mustChangePassword: true,
      createdBy: user.uid,
    };
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        eyebrow="Talent & Onboarding"
        title="Job"
        accent="applications"
        subtitle="Review candidates submitted via the dedicated /apply page, inspect verification documents, auto-create employee accounts on Accept, or generate rejection letters on Reject."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={sendingTestEmail}
              onClick={async () => {
                setSendingTestEmail(true);
                try {
                  const res = await sendFounderTestWelcomeEmail(user);
                  setNotice({
                    type: res.sent ? 'success' : 'error',
                    message: res.sent
                      ? res.message || 'Founder welcome test email sent from floraxenlabs@gmail.com to nihabalmahjabin@gmail.com!'
                      : res.reason === 'not_configured'
                        ? 'GMAIL_APP_PASSWORD is not set yet. Add it in AI Studio Secrets or Vercel Environment Variables, then click Send Test Email again.'
                        : res.error || 'Could not send test email right now.',
                  });
                } finally {
                  setSendingTestEmail(false);
                }
              }}
              className={BTN_OUTLINE}
            >
              {sendingTestEmail ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" aria-hidden="true" />
              ) : (
                <Mail className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
              )}
              <span>{sendingTestEmail ? 'Sending...' : 'Send Test Email'}</span>
            </button>
            <button type="button" onClick={() => void copyApplyLink()} className={BTN_ACCENT}>
              {copiedApplyLink ? (
                <Check className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{copiedApplyLink ? 'Apply Link Copied' : 'Copy Apply Link'}</span>
            </button>
          </div>
        }
      />

      {notice && (
        <PortalNotice
          type={notice.type}
          message={notice.message}
          onClose={() => setNotice(null)}
        />
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
        <KpiMetricTile
          label="Total Received"
          value={counts.total}
          sublabel="All submissions"
          icon={<Inbox className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />}
        />
        <KpiMetricTile
          label="Pending Review"
          value={counts.pending}
          sublabel="Needs action"
          tone="blue"
          icon={<Clock className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />}
        />
        <KpiMetricTile
          label="Under Review"
          value={counts.underReview}
          sublabel="In progress"
          icon={<Eye className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />}
        />
        <KpiMetricTile
          label="Accepted"
          value={counts.accepted}
          sublabel="Accounts created"
          tone="lime"
          icon={<UserCheck className="w-4 h-4 text-heading" aria-hidden="true" />}
        />
        <KpiMetricTile
          label="Rejected"
          value={counts.rejected}
          sublabel="Decision issued"
          icon={<UserX className="w-4 h-4 text-red-600" aria-hidden="true" />}
        />
      </div>

      {/* Shareable URL Banner */}
      <div className="rounded-2xl border border-sky-200/80 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7]">
            Dedicated Shareable Application Link
          </p>
          <p className="font-mono text-xs sm:text-sm font-bold text-heading truncate mt-0.5 select-all">
            {applyUrl}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onClick={() => void copyApplyLink()} className={BTN_OUTLINE}>
            <Copy className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
            <span>Copy</span>
          </button>
          <a
            href="/apply"
            target="_blank"
            rel="noopener noreferrer"
            className={BTN_PRIMARY}
          >
            <span>Preview Form</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Filter & Table Container */}
      <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
        <div className="p-4 sm:p-5 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {STATUS_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors min-h-[38px] ${
                  statusFilter === st
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-[#F4F9FD] text-slate-600 hover:text-heading'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, role, code..."
              className={`${INPUT_CLASS} pl-9`}
            />
          </div>
        </div>

        {loading ? (
          <div className="p-12 flex items-center justify-center text-sm font-semibold text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#0284C7]" aria-hidden="true" />
            Loading applications...
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<UserPlus className="w-6 h-6" aria-hidden="true" />}
            title="No applications match"
            description={
              applications.length === 0
                ? 'Share the /apply link with candidates. Every submission and ID document will appear here immediately.'
                : 'Try adjusting your status filter or search query.'
            }
            action={
              applications.length === 0 ? (
                <button type="button" onClick={() => void copyApplyLink()} className={BTN_PRIMARY}>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy /apply Link</span>
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-[#F4F9FD] border-b border-slate-200/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 sm:px-5">Applicant</th>
                  <th className="py-3.5 px-4">Role & Dept</th>
                  <th className="py-3.5 px-4">ID Type</th>
                  <th className="py-3.5 px-4">Expected Salary</th>
                  <th className="py-3.5 px-4">Submitted</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 sm:px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-[#F4F9FD]/60 transition-colors">
                    <td className="py-3.5 px-4 sm:px-5">
                      <div className="flex items-center gap-3 min-w-0">
                        <InitialsAvatar name={app.fullName} size="sm" />
                        <div className="min-w-0">
                          <p className="font-bold text-heading truncate">{app.fullName}</p>
                          <p className="text-[11px] text-slate-500 font-mono truncate">
                            {app.trackingCode}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-heading">{app.positionApplied}</p>
                      <p className="text-[11px] text-slate-500">
                        {app.department || 'General'} · {app.workSetup}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                        <ShieldCheck className="w-3 h-3 text-[#0284C7] shrink-0" aria-hidden="true" />
                        <span>
                          {app.idTypes && app.idTypes.length > 0
                            ? app.idTypes.join(', ')
                            : app.idType || 'Optional (Skipped)'}
                        </span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 tabular-nums font-bold text-heading">
                      {formatMoney(app.expectedSalary, app.salaryCurrency)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {formatShortDate(app.createdAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusTag label={app.status} />
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-right">
                      <button
                        type="button"
                        onClick={() => void openReviewModal(app)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-heading cursor-pointer min-h-[38px]"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                        <span>Review</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* APPLICATION DETAIL & REVIEW MODAL */}
      <PortalModal
        open={Boolean(selectedApp)}
        title={selectedApp ? selectedApp.fullName : ''}
        subtitle={
          selectedApp
            ? `${selectedApp.positionApplied} · Tracking: ${selectedApp.trackingCode}`
            : undefined
        }
        size="xl"
        onClose={() => {
          setSelectedApp(null);
          setConfirmDeleteId(null);
        }}
      >
        {selectedApp && (
          <div className="space-y-6">
            {/* Top Status & Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#F4F9FD] border border-slate-200">
              <div className="flex items-center gap-2.5 flex-wrap">
                <StatusTag label={selectedApp.status} />
                <span className="text-xs text-slate-500">
                  Submitted {formatDateTime(selectedApp.createdAt)}
                </span>
                {selectedApp.createdEmployeeCode && (
                  <span className="font-mono text-xs font-bold text-[#075985] bg-sky-100 px-2.5 py-0.5 rounded-md">
                    {selectedApp.createdEmployeeCode}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedApp.status === 'Pending' && (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void handleMarkUnderReview(selectedApp)}
                    className={BTN_OUTLINE}
                  >
                    <Clock className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
                    <span>Mark Under Review</span>
                  </button>
                )}

                {selectedApp.status !== 'Accepted' && (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => openAcceptModal(selectedApp)}
                    className={BTN_ACCENT}
                  >
                    <UserCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Accept & Create Account</span>
                  </button>
                )}

                {selectedApp.status !== 'Accepted' && selectedApp.status !== 'Rejected' && (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => openRejectModal(selectedApp)}
                    className={BTN_DANGER}
                  >
                    <UserX className="w-4 h-4" aria-hidden="true" />
                    <span>Reject</span>
                  </button>
                )}

                {selectedApp.status === 'Accepted' && (
                  <>
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleEnableGoogleLogin(selectedApp)}
                      className={BTN_ACCENT}
                    >
                      <RefreshCw className={`w-4 h-4 ${actionBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
                      <span>Enable / Reset Google Login</span>
                    </button>
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleResendWelcomeEmail(selectedApp)}
                      className={BTN_OUTLINE}
                    >
                      <Mail className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                      <span>Resend Welcome Email</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        generateEmployeeWelcomePdf(
                          buildSnapshotForWelcomePdf(selectedApp),
                          CONTACT_INFO.websiteUrl
                        )
                      }
                      className={BTN_PRIMARY}
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Welcome PDF</span>
                    </button>
                  </>
                )}

                {selectedApp.status === 'Rejected' && (
                  <>
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void handleResendRejectionEmail(selectedApp)}
                      className={BTN_OUTLINE}
                    >
                      <Mail className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                      <span>Resend Decision Email</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        generateRejectionLetterPdf({
                          recipientName: selectedApp.fullName,
                          trackingCode: selectedApp.trackingCode,
                          positionApplied: selectedApp.positionApplied,
                          reasonLabel: selectedApp.rejectionReason,
                          decisionMessage:
                            selectedApp.decisionMessage ||
                            'Thank you for your interest in Floraxen Labs.',
                          reviewedDate: selectedApp.reviewedAt
                            ? formatShortDate(selectedApp.reviewedAt)
                            : undefined,
                        })
                      }
                      className={BTN_OUTLINE}
                    >
                      <Download className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                      <span>Rejection PDF</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Protected Verification Documents Gallery */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">
                  Verification Documents & Signature (Admin-Only)
                </h3>
                <span className="text-[11px] font-bold text-slate-500 text-right">
                  {selectedApp.nidNumber || selectedApp.passportNumber || selectedApp.licenseNumber
                    ? [
                        selectedApp.nidNumber ? `NID: #${selectedApp.nidNumber}` : '',
                        selectedApp.passportNumber ? `Passport: #${selectedApp.passportNumber}` : '',
                        selectedApp.licenseNumber ? `License: #${selectedApp.licenseNumber}` : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')
                    : selectedApp.idType && selectedApp.idNumber
                      ? `${selectedApp.idType} · #${selectedApp.idNumber}`
                      : 'Not provided (Optional)'}
                </span>
              </div>

              {docsLoading ? (
                <div className="rounded-2xl border border-slate-200 bg-[#F4F9FD] p-8 flex items-center justify-center text-xs font-semibold text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin mr-2 text-[#0284C7]" aria-hidden="true" />
                  Loading verification photos...
                </div>
              ) : docsError ? (
                <PortalNotice type="error" message={docsError} />
              ) : appDocs.length === 0 ? (
                <p className="text-xs text-slate-500 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  No attached documents found.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {appDocs.map((d) => {
                    const isImg = d.mimeType.startsWith('image/');
                    return (
                      <div
                        key={d.docKey}
                        className="rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col"
                      >
                        <div className="px-3.5 py-2.5 bg-[#F4F9FD] border-b border-slate-200/70 flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-heading truncate">
                            {DOC_LABELS[d.docKey] || d.docKey}
                          </span>
                          <span className="text-[10px] font-bold text-slate-500 tabular-nums shrink-0">
                            {formatBytesCompact(d.sizeBytes)}
                          </span>
                        </div>

                        {isImg ? (
                          <button
                            type="button"
                            onClick={() => setLightboxDoc(d)}
                            className="relative group aspect-[16/10] bg-slate-50 overflow-hidden cursor-zoom-in"
                          >
                            <img
                              src={d.dataUrl}
                              alt={DOC_LABELS[d.docKey] || d.docKey}
                              className="w-full h-full object-contain"
                            />
                            <span className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-colors flex items-center justify-center">
                              <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                            </span>
                          </button>
                        ) : (
                          <div className="aspect-[16/10] bg-[#F4F9FD]/50 flex flex-col items-center justify-center p-4 text-center">
                            <FileText className="w-8 h-8 text-[#0284C7] mb-1.5" aria-hidden="true" />
                            <p className="text-xs font-bold text-heading truncate max-w-full">
                              {d.fileName}
                            </p>
                          </div>
                        )}

                        <div className="p-2.5 border-t border-slate-100 flex items-center gap-2">
                          {isImg && (
                            <button
                              type="button"
                              onClick={() => setLightboxDoc(d)}
                              className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-[#F4F9FD] hover:bg-[#E0F2FE] text-[11px] font-bold text-heading cursor-pointer"
                            >
                              <ZoomIn className="w-3 h-3 text-[#0284C7]" aria-hidden="true" />
                              <span>Zoom</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => downloadDataUrlFile(d)}
                            className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg border border-slate-200 hover:border-[#0284C7] text-[11px] font-bold text-heading cursor-pointer"
                          >
                            <Download className="w-3 h-3 text-[#0284C7]" aria-hidden="true" />
                            <span>Save</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Full Applicant Info Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-heading">
                  Personal & Contact
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <DetailRow label="Email" value={selectedApp.personalEmail} />
                  <DetailRow label="Phone" value={selectedApp.phone} />
                  <DetailRow label="WhatsApp" value={selectedApp.whatsapp} />
                  <DetailRow label="Telegram" value={selectedApp.telegram} />
                  <DetailRow label="Father's Name" value={selectedApp.fatherName} />
                  <DetailRow label="Mother's Name" value={selectedApp.motherName} />
                  <DetailRow label="Date of Birth" value={selectedApp.dob} />
                  <DetailRow label="Gender" value={selectedApp.gender} />
                  <DetailRow label="Nationality" value={selectedApp.nationality} />
                  <DetailRow label="Blood Group" value={selectedApp.bloodGroup} />
                  <DetailRow label="Marital Status" value={selectedApp.maritalStatus} />
                  <DetailRow label="City & Country" value={selectedApp.cityCountry} />
                </div>
                <DetailRow label="Current Address" value={selectedApp.currentAddress} />
                <DetailRow label="Permanent Address" value={selectedApp.permanentAddress} />
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-heading">
                  Position & Compensation
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <DetailRow label="Position Applied" value={selectedApp.positionApplied} />
                  <DetailRow label="Department" value={selectedApp.department} />
                  <DetailRow label="Employment Type" value={selectedApp.employmentType} />
                  <DetailRow label="Work Setup" value={selectedApp.workSetup} />
                  <DetailRow
                    label="Expected Salary"
                    value={formatMoney(selectedApp.expectedSalary, selectedApp.salaryCurrency)}
                  />
                  <DetailRow label="Earliest Start" value={selectedApp.earliestStartDate} />
                  <DetailRow label="Timezone" value={selectedApp.timezone} />
                </div>
                <DetailRow label="Weekly Availability" value={selectedApp.availabilitySchedule} />
                <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-3">
                  <DetailRow label="Emergency Contact" value={selectedApp.emergencyName} />
                  <DetailRow label="Relation" value={selectedApp.emergencyRelation} />
                  <DetailRow label="Emergency Phone" value={selectedApp.emergencyPhone} />
                  <DetailRow label="Payment Method" value={selectedApp.paymentMethod} />
                  <DetailRow label="Account Holder" value={selectedApp.accountHolderName} />
                  <DetailRow label="Account Number" value={selectedApp.accountNumber} />
                </div>
                <DetailRow label="Bank / Branch / Routing" value={selectedApp.bankBranchRouting} />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-heading">
                Education, Experience & Links
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <DetailRow label="Highest Degree" value={selectedApp.educationDegree} />
                <DetailRow label="Institution" value={selectedApp.educationInstitution} />
                <DetailRow label="Passing Year" value={selectedApp.passingYear} />
                <DetailRow
                  label="Years Experience"
                  value={
                    selectedApp.yearsExperience !== undefined
                      ? `${selectedApp.yearsExperience} yr(s)`
                      : undefined
                  }
                />
                <DetailRow label="Previous Company" value={selectedApp.previousCompany} />
                <DetailRow label="Previous Role" value={selectedApp.previousRole} />
              </div>
              <DetailRow label="Experience Summary" value={selectedApp.experienceSummary} />
              <DetailRow label="Cover Note" value={selectedApp.coverNote} />

              {selectedApp.skills && selectedApp.skills.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 mb-1.5">Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedApp.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-0.5 rounded-md bg-[#E0F2FE] text-[#075985] text-xs font-bold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <LinkRow label="Portfolio" url={selectedApp.portfolioUrl} />
                <LinkRow label="GitHub" url={selectedApp.githubUrl} />
                <LinkRow label="LinkedIn" url={selectedApp.linkedinUrl} />
                <LinkRow label="Facebook" url={selectedApp.facebookUrl} />
                <LinkRow label="CV Drive Link" url={selectedApp.cvLink} />
              </div>
            </div>

            {/* Delete Safeguard */}
            <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500">
                {selectedApp.signedName ? (
                  <>
                    Signed by <strong>{selectedApp.signedName}</strong> on {selectedApp.signedDate}
                  </>
                ) : (
                  <>Submitted on {selectedApp.signedDate} (signature optional)</>
                )}
              </p>

              {confirmDeleteId === selectedApp.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-red-700">Permanently delete?</span>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void handleDeleteApplication(selectedApp)}
                    className={BTN_DANGER}
                  >
                    Yes, Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className={BTN_OUTLINE}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selectedApp.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-800 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete Application</span>
                </button>
              )}
            </div>
          </div>
        )}
      </PortalModal>

      {/* ACCEPT & AUTO-PROVISION EMPLOYEE ACCOUNT MODAL */}
      <PortalModal
        open={acceptOpen}
        title={provisioned ? 'Employee Account Ready' : 'Accept & Create Employee Account'}
        subtitle={
          provisioned
            ? `${provisioned.employee.employeeCode} · ${provisioned.employee.fullName}`
            : selectedApp
              ? `Auto-provisions login access for ${selectedApp.fullName}`
              : undefined
        }
        size="lg"
        onClose={() => {
          setAcceptOpen(false);
          setProvisioned(null);
        }}
      >
        {provisioned ? (
          <div className="space-y-5">
            {provisioned.authWarning && (
              <PortalNotice type="error" message={provisioned.authWarning} />
            )}

            <div className="rounded-2xl bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white p-5 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-[#CEFB3D] text-xs font-extrabold uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Approved &amp; Google Sign-In Ready</span>
              </div>
              <p className="text-sm text-sky-50">
                {provisioned.employee.fullName} can sign in immediately by clicking <strong>Continue with Google</strong> at the portal using <strong>{provisioned.employee.officialEmail}</strong>. Download the Welcome PDF or share the invite message below.
              </p>
            </div>

            {provisioned.emailResult && (
              <PortalNotice
                type={provisioned.emailResult.sent ? 'success' : 'error'}
                message={
                  provisioned.emailResult.sent
                    ? `Automatic welcome email sent from floraxenlabs@gmail.com to ${provisioned.emailResult.recipient || provisioned.employee.officialEmail}.`
                    : provisioned.emailResult.reason === 'not_configured'
                      ? 'Account created! Add GMAIL_APP_PASSWORD in server secrets (Settings → Secrets / Vercel Env) to turn on 24/7 automatic emails from floraxenlabs@gmail.com.'
                      : provisioned.emailResult.error || 'Automatic welcome email could not be delivered — use Resend or Send Email below.'
                }
              />
            )}

            <div className="rounded-2xl border border-slate-200 bg-[#F4F9FD] p-4 space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold text-slate-500">Employee ID</p>
                  <p className="font-mono font-black text-heading">{provisioned.employee.employeeCode}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyValue(provisioned.employee.employeeCode, 'empcode')}
                  className={BTN_OUTLINE}
                >
                  {copiedCredsKey === 'empcode' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Copy</span>
                </button>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/80">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-slate-500">Authorized Google Email</p>
                  <p className="font-bold text-heading truncate">{provisioned.employee.officialEmail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyValue(provisioned.employee.officialEmail, 'email')}
                  className={BTN_OUTLINE}
                >
                  {copiedCredsKey === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>Copy</span>
                </button>
              </div>
              {provisioned.tempPassword && (
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/80">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-slate-500">One-Time Temporary Password</p>
                    <p className="font-mono font-black text-[#075985] text-base select-all">
                      {provisioned.tempPassword}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyValue(provisioned.tempPassword!, 'pw')}
                    className={BTN_PRIMARY}
                  >
                    {copiedCredsKey === 'pw' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>Copy</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  generateEmployeeWelcomePdf(
                    provisioned.employee,
                    CONTACT_INFO.websiteUrl,
                    provisioned.tempPassword
                  )
                }
                className={BTN_ACCENT}
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Welcome PDF</span>
              </button>
              <button
                type="button"
                onClick={() => void copyValue(buildWelcomeShareMessage(provisioned), 'msg')}
                className={BTN_PRIMARY}
              >
                {copiedCredsKey === 'msg' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCredsKey === 'msg' ? 'Message Copied' : 'Copy Welcome Message'}</span>
              </button>
              {provisioned.whatsappPhone && (
                <a
                  href={`https://wa.me/${provisioned.whatsappPhone}?text=${encodeURIComponent(buildWelcomeShareMessage(provisioned))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={BTN_OUTLINE}
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  <span>Send on WhatsApp</span>
                </a>
              )}
              <a
                href={`mailto:${encodeURIComponent(provisioned.employee.officialEmail)}?subject=${encodeURIComponent('Welcome to Floraxen Labs — Your Employee Portal Access')}&body=${encodeURIComponent(buildWelcomeShareMessage(provisioned))}`}
                className={BTN_OUTLINE}
              >
                <Mail className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                <span>Send Email</span>
              </a>
            </div>
          </div>
        ) : acceptForm ? (
          <div className="space-y-4">
            {acceptError && <PortalNotice type="error" message={acceptError} />}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Official Login Email *</label>
                <input
                  type="email"
                  value={acceptForm.officialEmail}
                  onChange={(e) => setAcceptForm({ ...acceptForm, officialEmail: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Designation</label>
                <input
                  type="text"
                  value={acceptForm.designation}
                  onChange={(e) => setAcceptForm({ ...acceptForm, designation: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Department</label>
                <select
                  value={acceptForm.department}
                  onChange={(e) => setAcceptForm({ ...acceptForm, department: e.target.value })}
                  className={INPUT_CLASS}
                >
                  {DEFAULT_DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Employment Type</label>
                <select
                  value={acceptForm.employmentType}
                  onChange={(e) =>
                    setAcceptForm({ ...acceptForm, employmentType: e.target.value as EmploymentType })
                  }
                  className={INPUT_CLASS}
                >
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLASS}>Joining Date</label>
                <input
                  type="date"
                  value={acceptForm.joiningDate}
                  onChange={(e) => setAcceptForm({ ...acceptForm, joiningDate: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Monthly Salary</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    value={acceptForm.monthlySalary}
                    onChange={(e) => setAcceptForm({ ...acceptForm, monthlySalary: e.target.value })}
                    className={`${INPUT_CLASS} flex-1`}
                  />
                  <select
                    value={acceptForm.salaryCurrency}
                    onChange={(e) =>
                      setAcceptForm({ ...acceptForm, salaryCurrency: e.target.value as PortalCurrency })
                    }
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-heading"
                  >
                    <option value="BDT">BDT</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={LABEL_CLASS}>Commission Rate (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={acceptForm.defaultCommissionRate}
                  onChange={(e) =>
                    setAcceptForm({ ...acceptForm, defaultCommissionRate: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Temp Password (Optional — Google Sign-In works immediately without one)</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <KeyRound className="w-4 h-4 text-[#0284C7] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <input
                      type="text"
                      value={acceptForm.tempPassword}
                      onChange={(e) => setAcceptForm({ ...acceptForm, tempPassword: e.target.value })}
                      className={`${INPUT_CLASS} pl-9 font-mono font-bold`}
                      placeholder="Leave blank for Google Sign-In only"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAcceptForm({ ...acceptForm, tempPassword: generateTempPassword(12) })
                    }
                    className={BTN_OUTLINE}
                  >
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    <span>Generate</span>
                  </button>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className={LABEL_CLASS}>Internal Admin Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={acceptForm.adminNotes}
                  onChange={(e) => setAcceptForm({ ...acceptForm, adminNotes: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setAcceptOpen(false)} className={BTN_OUTLINE}>
                Cancel
              </button>
              <button
                type="button"
                disabled={acceptBusy}
                onClick={() => void handleConfirmAccept()}
                className={BTN_ACCENT}
              >
                {acceptBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <UserCheck className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Confirm Accept & Create Account</span>
              </button>
            </div>
          </div>
        ) : null}
      </PortalModal>

      {/* REJECT MODAL */}
      <PortalModal
        open={rejectOpen}
        title={rejectionSaved ? 'Rejection Letter Ready' : 'Reject Application'}
        subtitle={
          selectedApp
            ? `${selectedApp.fullName} · ${selectedApp.positionApplied}`
            : undefined
        }
        size="lg"
        onClose={() => {
          setRejectOpen(false);
          setRejectionSaved(null);
        }}
      >
        {rejectionSaved ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              Decision recorded and public status tracker updated for <strong>{rejectionSaved.app.trackingCode}</strong>. You can download the official letter PDF or share the message directly below.
            </div>

            {rejectionSaved.emailResult && (
              <PortalNotice
                type={rejectionSaved.emailResult.sent ? 'success' : 'error'}
                message={
                  rejectionSaved.emailResult.sent
                    ? `Automatic decision email sent from floraxenlabs@gmail.com to ${rejectionSaved.app.personalEmail}.`
                    : rejectionSaved.emailResult.reason === 'not_configured'
                      ? 'Decision saved! Add GMAIL_APP_PASSWORD in server secrets (Settings → Secrets / Vercel Env) to turn on 24/7 automatic emails from floraxenlabs@gmail.com.'
                      : rejectionSaved.emailResult.error || 'Automatic decision email could not be delivered — use Send Email below.'
                }
              />
            )}

            <div className="rounded-2xl border border-slate-200 bg-[#F4F9FD] p-4 text-xs sm:text-sm text-slate-700 whitespace-pre-line">
              {rejectionSaved.decisionMessage}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  generateRejectionLetterPdf({
                    recipientName: rejectionSaved.app.fullName,
                    trackingCode: rejectionSaved.app.trackingCode,
                    positionApplied: rejectionSaved.app.positionApplied,
                    reasonLabel: rejectionSaved.reasonLabel,
                    decisionMessage: rejectionSaved.decisionMessage,
                  })
                }
                className={BTN_PRIMARY}
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Rejection Letter PDF</span>
              </button>
              <button
                type="button"
                onClick={() => void copyValue(buildRejectionShareMessage(rejectionSaved), 'rejmsg')}
                className={BTN_OUTLINE}
              >
                {copiedCredsKey === 'rejmsg' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCredsKey === 'rejmsg' ? 'Message Copied' : 'Copy Shareable Message'}</span>
              </button>
              {sanitizePhoneForWa(rejectionSaved.app.whatsapp || rejectionSaved.app.phone) && (
                <a
                  href={`https://wa.me/${sanitizePhoneForWa(rejectionSaved.app.whatsapp || rejectionSaved.app.phone)}?text=${encodeURIComponent(buildRejectionShareMessage(rejectionSaved))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={BTN_OUTLINE}
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  <span>Send on WhatsApp</span>
                </a>
              )}
              <a
                href={`mailto:${encodeURIComponent(rejectionSaved.app.personalEmail)}?subject=${encodeURIComponent(`Floraxen Labs Application Decision — ${rejectionSaved.app.positionApplied}`)}&body=${encodeURIComponent(buildRejectionShareMessage(rejectionSaved))}`}
                className={BTN_OUTLINE}
              >
                <Mail className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                <span>Send Email</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {rejectError && <PortalNotice type="error" message={rejectError} />}

            <div>
              <p className={LABEL_CLASS}>Quick Reason Presets</p>
              <div className="flex flex-wrap gap-1.5">
                {REJECTION_REASON_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => selectRejectPreset(idx)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                      selectedPresetIdx === idx
                        ? 'bg-[#0284C7] border-[#0284C7] text-white'
                        : 'bg-[#F4F9FD] border-slate-200 text-slate-700 hover:border-[#0284C7]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>Decision Label (printed on PDF)</label>
              <input
                type="text"
                maxLength={200}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Official Rejection Message *</label>
              <textarea
                rows={5}
                maxLength={2500}
                value={rejectMessage}
                onChange={(e) => setRejectMessage(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Internal Admin Notes (Private — never shown to applicant)</label>
              <textarea
                rows={2}
                maxLength={2000}
                value={rejectAdminNotes}
                onChange={(e) => setRejectAdminNotes(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setRejectOpen(false)} className={BTN_OUTLINE}>
                Cancel
              </button>
              <button
                type="button"
                disabled={rejectBusy}
                onClick={() => void handleConfirmReject()}
                className={BTN_DANGER}
              >
                {rejectBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <UserX className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Confirm Reject & Generate PDF</span>
              </button>
            </div>
          </div>
        )}
      </PortalModal>

      {/* ZOOM LIGHTBOX FOR IDENTITY DOCUMENTS */}
      {lightboxDoc && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/90 p-4 flex flex-col items-center justify-center gap-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Zoom preview of ${DOC_LABELS[lightboxDoc.docKey]}`}
          onClick={() => setLightboxDoc(null)}
        >
          <div className="w-full max-w-5xl flex items-center justify-between text-white">
            <span className="text-sm font-bold">
              {DOC_LABELS[lightboxDoc.docKey]} — {lightboxDoc.fileName}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  downloadDataUrlFile(lightboxDoc);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
              <button
                type="button"
                onClick={() => setLightboxDoc(null)}
                aria-label="Close preview"
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <img
            src={lightboxDoc.dataUrl}
            alt={DOC_LABELS[lightboxDoc.docKey]}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82dvh] max-w-full rounded-xl bg-white object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
