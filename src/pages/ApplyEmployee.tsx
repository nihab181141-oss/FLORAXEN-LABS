import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Copy,
  CreditCard,
  Download,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  PenTool,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Type,
  Upload,
  User,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import Breadcrumbs from '@/components/Breadcrumbs';
import Seo from '@/components/Seo';
import {
  BTN_ACCENT,
  BTN_OUTLINE,
  BTN_PRIMARY,
  INPUT_CLASS,
  LABEL_CLASS,
  StatusTag,
} from '@/components/portal/PortalUi';
import {
  DEFAULT_DEPARTMENTS,
  DEFAULT_DESIGNATIONS,
  EMPLOYMENT_TYPES,
  PAYMENT_METHODS,
  type EmploymentType,
  type PortalCurrency,
} from '@/types/portal';
import {
  BLOOD_GROUP_OPTIONS,
  DOC_LABELS,
  GENDER_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  WORK_SETUP_OPTIONS,
  type ApplicationDocKey,
  type ApplicationStatusRecord,
  type IdDocumentType,
  type UploadedDraftDoc,
  type WorkSetup,
} from '@/types/application';
import {
  exportSignatureCanvas,
  formatBytesCompact,
  optimizeApplicationImage,
  processApplicationCvFile,
  renderTypedSignature,
} from '@/lib/applicationMedia';
import {
  isValidTrackingCodeFormat,
  lookupApplicationStatus,
  normalizeTrackingCode,
  submitJobApplication,
} from '@/lib/applicationService';
import {
  sendApplicationReceivedEmail,
  type NotifyEmailResult,
} from '@/lib/emailNotifyClient';
import {
  generateApplicationReceiptPdf,
  generateRejectionLetterPdf,
} from '@/lib/applicationPdf';
import { formatDateTime, formatMoney } from '@/lib/portalFinance';
import { CONTACT_INFO } from '@/config/contact';

const DRAFT_STORAGE_KEY = 'floraxen_apply_draft_v1';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STEPS = [
  { id: 1, label: 'Personal', short: 'Personal', icon: User },
  { id: 2, label: 'Position & Schedule', short: 'Position', icon: Briefcase },
  { id: 3, label: 'Experience & Links', short: 'Experience', icon: GraduationCap },
  { id: 4, label: 'Emergency & Payment', short: 'Payment', icon: CreditCard },
  { id: 5, label: 'ID & Signature', short: 'Verify', icon: ShieldCheck },
] as const;

const AVAILABILITY_PRESETS = [
  'Sun–Thu, 9 AM – 6 PM (BST)',
  'Mon–Fri, 9 AM – 6 PM (UTC+6)',
  'Flexible / Project-based (40 hrs/wk)',
  'Part-time evenings & weekends (20 hrs/wk)',
];

interface DraftFormState {
  // Step 1
  fullName: string;
  fatherName: string;
  motherName: string;
  dob: string;
  gender: string;
  nationality: string;
  bloodGroup: string;
  maritalStatus: string;
  personalEmail: string;
  phone: string;
  whatsapp: string;
  telegram: string;
  currentAddress: string;
  permanentAddress: string;
  cityCountry: string;

  // Step 2
  positionSelect: string;
  positionCustom: string;
  department: string;
  employmentType: EmploymentType;
  expectedSalary: string;
  salaryCurrency: PortalCurrency;
  earliestStartDate: string;
  availabilitySchedule: string;
  timezone: string;
  workSetup: WorkSetup;

  // Step 3
  educationDegree: string;
  educationInstitution: string;
  passingYear: string;
  yearsExperience: string;
  previousCompany: string;
  previousRole: string;
  experienceSummary: string;
  skills: string[];
  portfolioUrl: string;
  githubUrl: string;
  linkedinUrl: string;
  facebookUrl: string;
  cvLink: string;
  coverNote: string;

  // Step 4
  emergencyName: string;
  emergencyRelation: string;
  emergencyPhone: string;
  emergencyAddress: string;
  paymentMethod: string;
  accountHolderName: string;
  accountNumber: string;
  bankBranchRouting: string;

  // Step 5 (all 3 optional individually; at least 1 complete ID required)
  nidNumber: string;
  passportNumber: string;
  licenseNumber: string;
  declarationAccepted: boolean;
  signedName: string;
}

const INITIAL_FORM: DraftFormState = {
  fullName: '',
  fatherName: '',
  motherName: '',
  dob: '',
  gender: '',
  nationality: 'Bangladeshi',
  bloodGroup: '',
  maritalStatus: '',
  personalEmail: '',
  phone: '',
  whatsapp: '',
  telegram: '',
  currentAddress: '',
  permanentAddress: '',
  cityCountry: '',

  positionSelect: DEFAULT_DESIGNATIONS[0],
  positionCustom: '',
  department: DEFAULT_DEPARTMENTS[0],
  employmentType: 'Full-time',
  expectedSalary: '',
  salaryCurrency: 'BDT',
  earliestStartDate: '',
  availabilitySchedule: AVAILABILITY_PRESETS[0],
  timezone: 'GMT+6 (Dhaka)',
  workSetup: 'Remote',

  educationDegree: '',
  educationInstitution: '',
  passingYear: '',
  yearsExperience: '',
  previousCompany: '',
  previousRole: '',
  experienceSummary: '',
  skills: [],
  portfolioUrl: '',
  githubUrl: '',
  linkedinUrl: '',
  facebookUrl: '',
  cvLink: '',
  coverNote: '',

  emergencyName: '',
  emergencyRelation: '',
  emergencyPhone: '',
  emergencyAddress: '',
  paymentMethod: PAYMENT_METHODS[0],
  accountHolderName: '',
  accountNumber: '',
  bankBranchRouting: '',

  nidNumber: '',
  passportNumber: '',
  licenseNumber: '',
  declarationAccepted: false,
  signedName: '',
};

type SafeDraftKeys = Exclude<
  keyof DraftFormState,
  'nidNumber' | 'passportNumber' | 'licenseNumber' | 'accountNumber' | 'bankBranchRouting' | 'accountHolderName'
>;

const EXCLUDED_DRAFT_KEYS = new Set<string>([
  'nidNumber',
  'passportNumber',
  'licenseNumber',
  'accountNumber',
  'bankBranchRouting',
  'accountHolderName',
]);

function loadSafeDraft(): Partial<DraftFormState> {
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const safe: Partial<DraftFormState> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (EXCLUDED_DRAFT_KEYS.has(k)) continue;
      if (k in INITIAL_FORM && v !== undefined && v !== null) {
        (safe as Record<string, unknown>)[k] = v;
      }
    }
    if (safe.employmentType && !EMPLOYMENT_TYPES.includes(safe.employmentType)) {
      safe.employmentType = INITIAL_FORM.employmentType;
    }
    if (safe.workSetup && !WORK_SETUP_OPTIONS.includes(safe.workSetup)) {
      safe.workSetup = INITIAL_FORM.workSetup;
    }
    if (safe.salaryCurrency && !['BDT', 'USD', 'EUR'].includes(safe.salaryCurrency)) {
      safe.salaryCurrency = INITIAL_FORM.salaryCurrency;
    }
    if (safe.skills && !Array.isArray(safe.skills)) {
      safe.skills = [];
    }
    if (typeof safe.declarationAccepted !== 'boolean') {
      safe.declarationAccepted = false;
    }
    return safe;
  } catch {
    return {};
  }
}

function saveSafeDraft(form: DraftFormState) {
  try {
    const safe: Partial<Record<SafeDraftKeys, unknown>> = {};
    for (const key of Object.keys(INITIAL_FORM) as Array<keyof DraftFormState>) {
      if (!EXCLUDED_DRAFT_KEYS.has(key)) {
        safe[key as SafeDraftKeys] = form[key];
      }
    }
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(safe));
  } catch {
    // Ignore storage quota errors
  }
}

interface PhotoUploadTileProps {
  docKey: ApplicationDocKey;
  title: string;
  hint: string;
  required?: boolean;
  doc?: UploadedDraftDoc;
  processing?: boolean;
  error?: string;
  onSelectFile: (file: File) => void;
  onRemove: () => void;
}

function PhotoUploadTile({
  docKey,
  title,
  hint,
  required = true,
  doc,
  processing,
  error,
  onSelectFile,
  onRemove,
}: PhotoUploadTileProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onSelectFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onSelectFile(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`rounded-2xl border-2 border-dashed p-4 transition-colors flex flex-col justify-between min-h-[210px] ${
        error
          ? 'border-red-300 bg-red-50/40'
          : dragging
            ? 'border-[#0284C7] bg-[#E0F2FE]/40'
            : doc
              ? 'border-emerald-300 bg-emerald-50/30'
              : 'border-slate-300 bg-[#F4F9FD]/60 hover:border-[#0284C7]/70'
      }`}
    >
      <input
        ref={inputRef}
        id={`upload-${docKey}`}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleFileChange}
      />

      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-heading">
            {title} {required && <span className="text-red-600">*</span>}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{hint}</p>
        </div>
        {doc && !processing && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0">
            <Check className="w-3 h-3" aria-hidden="true" />
            Ready
          </span>
        )}
      </div>

      {processing ? (
        <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#0284C7] mb-2" aria-hidden="true" />
          <p className="text-xs font-bold text-heading">Optimizing photo...</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Auto-resizing for instant upload</p>
        </div>
      ) : doc ? (
        <div className="flex-1 flex flex-col gap-3">
          <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-white aspect-[16/10] flex items-center justify-center">
            <img
              src={doc.dataUrl}
              alt={`${title} preview`}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
            <span className="truncate font-medium">{doc.fileName}</span>
            <span className="tabular-nums font-bold text-[#075985] shrink-0">
              {formatBytesCompact(doc.sizeBytes)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-heading transition-colors cursor-pointer min-h-[40px]"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>Replace</span>
            </button>
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${title}`}
              className="inline-flex items-center justify-center px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 transition-colors cursor-pointer min-h-[40px]"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex-1 flex flex-col items-center justify-center py-6 px-3 rounded-xl bg-white/80 hover:bg-white border border-slate-200/80 transition-colors cursor-pointer text-center min-h-[120px]"
        >
          <div className="w-10 h-10 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center mb-2">
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-xs font-bold text-heading">Tap to upload or drag photo</p>
          <p className="text-[11px] text-slate-500 mt-1">JPG, PNG, WebP · Camera photos welcome</p>
        </button>
      )}

      {error && (
        <p className="mt-2.5 flex items-start gap-1.5 text-[11px] font-semibold text-red-700">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

interface ReceiptData {
  id: string;
  trackingCode: string;
  fullName: string;
  personalEmail: string;
  phone: string;
  positionApplied: string;
  department: string;
  employmentType: EmploymentType;
  expectedSalary: number;
  salaryCurrency: PortalCurrency;
  workSetup: WorkSetup;
  idType?: IdDocumentType;
  idTypes: IdDocumentType[];
  docKeys: ApplicationDocKey[];
  signedName?: string;
  signedDate: string;
}

export default function ApplyEmployee() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTrack = searchParams.get('track') || '';
  const initialMode = searchParams.get('mode') === 'track' || Boolean(initialTrack) ? 'track' : 'apply';

  const [mode, setMode] = useState<'apply' | 'track'>(initialMode);
  const [step, setStep] = useState<number>(1);
  const [form, setForm] = useState<DraftFormState>(() => ({ ...INITIAL_FORM, ...loadSafeDraft() }));
  const [skillInput, setSkillInput] = useState('');
  const [sameAddress, setSameAddress] = useState(false);

  const [docs, setDocs] = useState<Partial<Record<ApplicationDocKey, UploadedDraftDoc>>>({});
  const [processingDocs, setProcessingDocs] = useState<Partial<Record<ApplicationDocKey, boolean>>>({});
  const [docErrors, setDocErrors] = useState<Partial<Record<ApplicationDocKey, string>>>({});

  // Signature pad
  const [sigMode, setSigMode] = useState<'draw' | 'type'>('draw');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasDrawnSig, setHasDrawnSig] = useState(false);

  // Submission & validation
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [receiptEmailStatus, setReceiptEmailStatus] = useState<'idle' | 'sending' | NotifyEmailResult>('idle');
  const [copiedField, setCopiedField] = useState<'code' | 'link' | null>(null);

  // Status Tracker
  const [trackInput, setTrackInput] = useState(initialTrack);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackResult, setTrackResult] = useState<ApplicationStatusRecord | null>(null);
  const [trackSearched, setTrackSearched] = useState(false);

  const formTopRef = useRef<HTMLDivElement | null>(null);
  const cvInputRef = useRef<HTMLInputElement | null>(null);

  const positionApplied =
    form.positionSelect === '__OTHER__'
      ? form.positionCustom.trim()
      : form.positionSelect.trim();

  const [openIds, setOpenIds] = useState<Record<IdDocumentType, boolean>>({
    NID: true,
    Passport: false,
    'Driving License': false,
  });

  const nidStarted = Boolean(form.nidNumber.trim() || docs.nid_front || docs.nid_back);
  const nidComplete = Boolean(
    form.nidNumber.trim().length >= 3 && docs.nid_front && docs.nid_back
  );

  const passportStarted = Boolean(form.passportNumber.trim() || docs.passport_photo);
  const passportComplete = Boolean(
    form.passportNumber.trim().length >= 3 && docs.passport_photo
  );

  const licenseStarted = Boolean(
    form.licenseNumber.trim() || docs.license_front || docs.license_back
  );
  const licenseComplete = Boolean(
    form.licenseNumber.trim().length >= 3 && docs.license_front && docs.license_back
  );

  const completedIdTypes: IdDocumentType[] = [
    ...(nidComplete ? (['NID'] as const) : []),
    ...(passportComplete ? (['Passport'] as const) : []),
    ...(licenseComplete ? (['Driving License'] as const) : []),
  ];

  const toggleIdCard = (type: IdDocumentType) => {
    setOpenIds((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const clearIdSection = (type: IdDocumentType) => {
    if (type === 'NID') {
      updateField('nidNumber', '');
      setDocs((prev) => ({ ...prev, nid_front: undefined, nid_back: undefined }));
      setDocErrors((prev) => ({ ...prev, nid_front: undefined, nid_back: undefined }));
    } else if (type === 'Passport') {
      updateField('passportNumber', '');
      setDocs((prev) => ({ ...prev, passport_photo: undefined }));
      setDocErrors((prev) => ({ ...prev, passport_photo: undefined }));
    } else {
      updateField('licenseNumber', '');
      setDocs((prev) => ({ ...prev, license_front: undefined, license_back: undefined }));
      setDocErrors((prev) => ({ ...prev, license_front: undefined, license_back: undefined }));
    }
  };

  // Auto-save non-sensitive draft text fields
  useEffect(() => {
    if (receipt) return;
    const timer = window.setTimeout(() => saveSafeDraft(form), 250);
    return () => window.clearTimeout(timer);
  }, [form, receipt]);

  // Keep permanent address synced when checkbox enabled
  useEffect(() => {
    if (sameAddress) {
      setForm((prev) => ({ ...prev, permanentAddress: prev.currentAddress }));
    }
  }, [sameAddress, form.currentAddress]);

  // Initialize signature canvas cleanly on step 5 draw mode
  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(280, Math.round(rect.width));
    const height = 160;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#075985';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, []);

  useEffect(() => {
    if (mode === 'apply' && step === 5 && sigMode === 'draw' && !receipt) {
      const id = window.requestAnimationFrame(() => initCanvas());
      return () => window.cancelAnimationFrame(id);
    }
  }, [mode, step, sigMode, receipt, initCanvas]);

  // Auto-lookup status when ?track=CODE is present
  const runStatusLookup = useCallback(async (raw: string) => {
    const normalized = normalizeTrackingCode(raw);
    setTrackInput(normalized);
    setTrackError('');
    setTrackSearched(false);
    setTrackResult(null);

    if (!normalized) {
      setTrackError('Please enter your tracking code (example: FLX-A7K2-9P4M-Q8WR).');
      return;
    }
    if (!isValidTrackingCodeFormat(normalized)) {
      setTrackError('Tracking codes follow the format FLX-XXXX-XXXX-XXXX.');
      return;
    }

    setTrackLoading(true);
    try {
      const found = await lookupApplicationStatus(normalized);
      setTrackResult(found);
      setTrackSearched(true);
    } catch (err) {
      setTrackError(
        err instanceof Error ? err.message : 'Unable to check status right now. Please try again.'
      );
    } finally {
      setTrackLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialTrack) {
      setMode('track');
      void runStatusLookup(initialTrack);
    }
  }, [initialTrack, runStatusLookup]);

  const updateField = <K extends keyof DraftFormState>(key: K, value: DraftFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const addSkillsFromRaw = (raw: string) => {
    const items = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!items.length) return;
    setForm((prev) => {
      const merged = [...prev.skills];
      for (const item of items) {
        if (!merged.some((existing) => existing.toLowerCase() === item.toLowerCase()) && merged.length < 30) {
          merged.push(item);
        }
      }
      return { ...prev, skills: merged };
    });
    setSkillInput('');
  };

  const removeSkill = (skill: string) => {
    setForm((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  const handleImageUpload = async (docKey: ApplicationDocKey, file: File) => {
    setProcessingDocs((prev) => ({ ...prev, [docKey]: true }));
    setDocErrors((prev) => ({ ...prev, [docKey]: undefined }));
    try {
      const optimized = await optimizeApplicationImage(file, docKey);
      setDocs((prev) => ({ ...prev, [docKey]: optimized }));
    } catch (err) {
      setDocErrors((prev) => ({
        ...prev,
        [docKey]: err instanceof Error ? err.message : 'Could not process this image.',
      }));
    } finally {
      setProcessingDocs((prev) => ({ ...prev, [docKey]: false }));
    }
  };

  const handleCvUpload = async (file: File) => {
    setProcessingDocs((prev) => ({ ...prev, cv_file: true }));
    setDocErrors((prev) => ({ ...prev, cv_file: undefined }));
    try {
      const processed = await processApplicationCvFile(file);
      setDocs((prev) => ({ ...prev, cv_file: processed }));
    } catch (err) {
      setDocErrors((prev) => ({
        ...prev,
        cv_file: err instanceof Error ? err.message : 'Could not attach this CV file.',
      }));
    } finally {
      setProcessingDocs((prev) => ({ ...prev, cv_file: false }));
    }
  };

  // Pointer drawing handlers for canvas signature
  const getCanvasPoint = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleSigDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCanvasPoint(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleSigMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (!hasDrawnSig) setHasDrawnSig(true);
  };

  const handleSigUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
  };

  const clearSignatureCanvas = () => {
    setHasDrawnSig(false);
    initCanvas();
  };

  const validateStep = (targetStep: number): string[] => {
    const errs: string[] = [];
    if (targetStep === 1) {
      if (form.fullName.trim().length < 2) errs.push('Please enter your full legal name.');
      if (!EMAIL_REGEX.test(form.personalEmail.trim())) {
        errs.push('Please enter a valid email address.');
      }
      if (form.phone.trim().length < 5) {
        errs.push('Please enter a valid phone number.');
      }
    }
    if (targetStep === 2) {
      if (!positionApplied) errs.push('Please select or enter the position you are applying for.');
      const salaryNum = Number(form.expectedSalary);
      if (form.expectedSalary.trim() === '' || !Number.isFinite(salaryNum) || salaryNum < 0) {
        errs.push('Please enter your expected monthly salary (0 or higher).');
      }
    }
    // Step 5 (ID verification, portrait photo, declaration, and signature) is intentionally optional
    // so candidates can apply immediately while still being encouraged to add them for faster review.
    return errs;
  };

  const scrollToFormTop = () => {
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const goToStep = (next: number) => {
    setValidationErrors([]);
    setSubmitError('');
    setStep(next);
    scrollToFormTop();
  };

  const handleNextStep = () => {
    const errs = validateStep(step);
    if (errs.length > 0) {
      setValidationErrors(errs);
      scrollToFormTop();
      return;
    }
    goToStep(Math.min(5, step + 1));
  };

  const anyProcessing = Object.values(processingDocs).some(Boolean);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const allErrs = [
      ...validateStep(1),
      ...validateStep(2),
      ...validateStep(5),
    ];
    if (allErrs.length > 0) {
      setValidationErrors(allErrs);
      if (validateStep(1).length > 0) setStep(1);
      else if (validateStep(2).length > 0) setStep(2);
      else setStep(5);
      scrollToFormTop();
      return;
    }

    if (anyProcessing) {
      setSubmitError('Please wait a moment while your uploaded files finish optimizing.');
      return;
    }

    setValidationErrors([]);
    setSubmitting(true);

    try {
      let signatureDoc: UploadedDraftDoc | null = null;
      if (sigMode === 'draw' && hasDrawnSig && canvasRef.current) {
        signatureDoc = exportSignatureCanvas(canvasRef.current, form.signedName.trim() || form.fullName.trim());
      } else if (sigMode === 'type' && form.signedName.trim().length >= 2) {
        signatureDoc = renderTypedSignature(form.signedName.trim());
      }

      const providedIdTypes: IdDocumentType[] = [];
      if (form.nidNumber.trim() || docs.nid_front || docs.nid_back) providedIdTypes.push('NID');
      if (form.passportNumber.trim() || docs.passport_photo) providedIdTypes.push('Passport');
      if (form.licenseNumber.trim() || docs.license_front || docs.license_back) providedIdTypes.push('Driving License');

      const primaryIdType: IdDocumentType | undefined = completedIdTypes[0] || providedIdTypes[0];
      const primaryIdNumber =
        primaryIdType === 'NID'
          ? form.nidNumber.trim()
          : primaryIdType === 'Passport'
            ? form.passportNumber.trim()
            : primaryIdType === 'Driving License'
              ? form.licenseNumber.trim()
              : '';

      const payloadDocs: UploadedDraftDoc[] = [
        ...(docs.nid_front ? [docs.nid_front] : []),
        ...(docs.nid_back ? [docs.nid_back] : []),
        ...(docs.passport_photo ? [docs.passport_photo] : []),
        ...(docs.license_front ? [docs.license_front] : []),
        ...(docs.license_back ? [docs.license_back] : []),
        ...(docs.portrait_photo ? [docs.portrait_photo] : []),
        ...(signatureDoc ? [signatureDoc] : []),
        ...(docs.cv_file ? [docs.cv_file] : []),
      ];

      const yearsExp =
        form.yearsExperience.trim() !== '' ? Number(form.yearsExperience) : undefined;
      const expectedSalaryNum = Number(form.expectedSalary) || 0;

      const result = await submitJobApplication({
        fullName: form.fullName,
        fatherName: form.fatherName,
        motherName: form.motherName,
        dob: form.dob,
        gender: form.gender,
        nationality: form.nationality,
        bloodGroup: form.bloodGroup,
        maritalStatus: form.maritalStatus,
        personalEmail: form.personalEmail,
        phone: form.phone,
        whatsapp: form.whatsapp,
        telegram: form.telegram,
        currentAddress: form.currentAddress,
        permanentAddress: sameAddress ? form.currentAddress : form.permanentAddress,
        cityCountry: form.cityCountry,
        positionApplied,
        department: form.department,
        employmentType: form.employmentType,
        expectedSalary: expectedSalaryNum,
        salaryCurrency: form.salaryCurrency,
        earliestStartDate: form.earliestStartDate,
        availabilitySchedule: form.availabilitySchedule,
        timezone: form.timezone,
        workSetup: form.workSetup,
        educationDegree: form.educationDegree,
        educationInstitution: form.educationInstitution,
        passingYear: form.passingYear,
        yearsExperience: Number.isFinite(yearsExp) ? yearsExp : undefined,
        previousCompany: form.previousCompany,
        previousRole: form.previousRole,
        experienceSummary: form.experienceSummary,
        skills: form.skills,
        portfolioUrl: form.portfolioUrl,
        githubUrl: form.githubUrl,
        linkedinUrl: form.linkedinUrl,
        facebookUrl: form.facebookUrl,
        cvLink: form.cvLink,
        coverNote: form.coverNote,
        emergencyName: form.emergencyName,
        emergencyRelation: form.emergencyRelation,
        emergencyPhone: form.emergencyPhone,
        emergencyAddress: form.emergencyAddress,
        paymentMethod: form.paymentMethod,
        accountHolderName: form.accountHolderName,
        accountNumber: form.accountNumber,
        bankBranchRouting: form.bankBranchRouting,
        idType: primaryIdType,
        idNumber: primaryIdNumber || undefined,
        idTypes: completedIdTypes.length > 0 ? completedIdTypes : providedIdTypes.length > 0 ? providedIdTypes : undefined,
        nidNumber: form.nidNumber.trim() || undefined,
        passportNumber: form.passportNumber.trim() || undefined,
        licenseNumber: form.licenseNumber.trim() || undefined,
        declarationAccepted: Boolean(form.declarationAccepted),
        signedName: form.signedName.trim() || undefined,
        docs: payloadDocs,
      });

      // Clear local draft cleanly on successful submission
      try {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // Ignore
      }

      const cleanApplicantEmail = form.personalEmail.trim().toLowerCase();
      setReceipt({
        id: result.id,
        trackingCode: result.trackingCode,
        fullName: form.fullName.trim(),
        personalEmail: cleanApplicantEmail,
        phone: form.phone.trim(),
        positionApplied,
        department: form.department,
        employmentType: form.employmentType,
        expectedSalary: expectedSalaryNum,
        salaryCurrency: form.salaryCurrency,
        workSetup: form.workSetup,
        idType: primaryIdType,
        idTypes: completedIdTypes.length > 0 ? completedIdTypes : providedIdTypes,
        docKeys: result.docKeys,
        signedName: form.signedName.trim() || undefined,
        signedDate: result.signedDate,
      });
      setReceiptEmailStatus('sending');
      void sendApplicationReceivedEmail({
        fullName: form.fullName.trim(),
        email: cleanApplicantEmail,
        trackingCode: result.trackingCode,
        positionApplied,
        department: form.department,
        employmentType: form.employmentType,
        workSetup: form.workSetup,
        phone: form.phone.trim(),
      })
        .then((emailRes) => setReceiptEmailStatus(emailRes))
        .catch(() =>
          setReceiptEmailStatus({
            ok: false,
            sent: false,
            reason: 'network_error',
          })
        );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your application right now. Please check your connection and try again.'
      );
      scrollToFormTop();
    } finally {
      setSubmitting(false);
    }
  };

  const resetDraft = () => {
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setForm({ ...INITIAL_FORM });
    setDocs({});
    setDocErrors({});
    setHasDrawnSig(false);
    setValidationErrors([]);
    setSubmitError('');
    setStep(1);
  };

  const copyText = async (value: string, field: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const trackUrlFor = (code: string) =>
    `${CONTACT_INFO.websiteUrl}/apply/form?track=${encodeURIComponent(code)}`;

  const switchToTrack = (code?: string) => {
    setMode('track');
    if (code) {
      setSearchParams({ track: code });
      void runStatusLookup(code);
    } else {
      setSearchParams({ mode: 'track' });
    }
  };

  const switchToApply = () => {
    setMode('apply');
    setSearchParams({});
  };

  const applyBreadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${CONTACT_INFO.websiteUrl}/` },
      { '@type': 'ListItem', position: 2, name: 'Careers', item: `${CONTACT_INFO.websiteUrl}/careers` },
      { '@type': 'ListItem', position: 3, name: 'Apply', item: `${CONTACT_INFO.websiteUrl}/apply` },
      { '@type': 'ListItem', position: 4, name: 'Application Form', item: `${CONTACT_INFO.websiteUrl}/apply/form` },
    ],
  };

  return (
    <>
      <Seo
        title="Employee Application Form | Floraxen Labs"
        description="Complete the 5-step Floraxen Labs employee application form, upload any one verification ID, receive your PDF receipt, and track review status live."
        keywords="Floraxen Labs application form, apply as employee form, submit job application, check application status, remote jobs form"
        path="/apply/form"
        jsonLd={applyBreadcrumbJsonLd}
      />

      {/* Signature Floraxen Labs sky-hero-compact header matching all public pages */}
      <section className="relative pt-24 pb-11 sm:pt-28 sm:pb-14 overflow-hidden sky-hero-compact text-white text-center">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Breadcrumbs
            items={[
              { label: 'Careers', to: '/careers' },
              { label: 'Apply', to: '/apply' },
              { label: mode === 'track' ? 'Status Tracker' : 'Application Form' },
            ]}
            light
            className="mb-4"
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <h1 className="font-sugo text-[2.65rem] sm:text-6xl lg:text-[4.25rem] font-black uppercase leading-[0.9] tracking-tight mb-3.5 [text-wrap:balance] text-white max-w-4xl mx-auto">
              {mode === 'track' ? (
                <>
                  Check your{' '}
                  <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                    status
                  </span>
                </>
              ) : (
                <>
                  Apply as an{' '}
                  <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
                    employee
                  </span>
                </>
              )}
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-sky-50/95 font-medium leading-relaxed max-w-2xl mx-auto">
              {mode === 'track'
                ? 'Enter the tracking code shown after submitting your application. For your privacy, only non-sensitive decision status is displayed.'
                : 'Submit your official employee application to join our remote-first AI automation, engineering, design, and growth team.'}
            </p>

            {/* Clean mode switcher matching studio controls */}
            <div className="mt-6 inline-flex items-center rounded-full bg-white/15 p-1 border border-white/25 backdrop-blur-xs">
              <button
                type="button"
                onClick={switchToApply}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer min-h-[40px] ${
                  mode === 'apply'
                    ? 'bg-[#CEFB3D] text-heading shadow-xs'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                Apply Form
              </button>
              <button
                type="button"
                onClick={() => switchToTrack()}
                className={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer min-h-[40px] ${
                  mode === 'track'
                    ? 'bg-[#CEFB3D] text-heading shadow-xs'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                Check Status
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-[#F4F9FD] text-heading font-sans overflow-x-clip">
        <div className="w-full max-w-4xl mx-auto px-3.5 sm:px-6">
        {/* STATUS TRACKER VIEW */}
        {mode === 'track' && (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto">
              <h2 className="font-sugo text-2xl sm:text-4xl font-black uppercase text-heading leading-[0.95]">
                Application Status{' '}
                <span className="font-kage lowercase italic text-[#0284C7] tracking-normal">
                  tracker
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-body mt-2">
                Look up your review stage using the unique code issued on your confirmation receipt.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 max-w-2xl mx-auto">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runStatusLookup(trackInput);
                }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={trackInput}
                    onChange={(e) => setTrackInput(e.target.value.toUpperCase())}
                    placeholder="FLX-XXXX-XXXX-XXXX"
                    className={`${INPUT_CLASS} pl-10 font-mono tracking-wider uppercase min-h-[46px]`}
                    aria-label="Application tracking code"
                  />
                </div>
                <button type="submit" disabled={trackLoading} className={`${BTN_PRIMARY} min-h-[46px] px-6`}>
                  {trackLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Search className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>Check Status</span>
                </button>
              </form>

              {trackError && (
                <div role="alert" className="mt-4 flex items-start gap-2.5 p-3.5 rounded-2xl border border-red-200 bg-red-50 text-xs sm:text-sm font-medium text-red-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{trackError}</span>
                </div>
              )}

              {trackSearched && !trackResult && !trackError && (
                <div className="mt-5 p-5 rounded-2xl border border-amber-200 bg-amber-50 text-center">
                  <p className="text-sm font-bold text-amber-900">No application found for that code</p>
                  <p className="text-xs text-amber-800 mt-1">
                    Please verify the characters in your tracking code from your submission receipt PDF.
                  </p>
                </div>
              )}

              {trackResult && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F4F9FD] p-5 sm:p-6 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#0284C7]">
                        {trackResult.trackingCode}
                      </p>
                      <h2 className="font-krisha text-2xl sm:text-3xl text-heading mt-0.5">
                        Hello, {trackResult.firstName}
                      </h2>
                      <p className="text-xs sm:text-sm text-body mt-0.5">
                        Position: <strong className="text-heading">{trackResult.positionApplied}</strong>
                      </p>
                    </div>
                    <StatusTag label={trackResult.status} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                      <p className="text-slate-500 font-semibold">Submitted</p>
                      <p className="font-bold text-heading mt-0.5">
                        {formatDateTime(trackResult.submittedAt)}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200/80 p-3">
                      <p className="text-slate-500 font-semibold">Last Updated</p>
                      <p className="font-bold text-heading mt-0.5">
                        {trackResult.reviewedAt ? formatDateTime(trackResult.reviewedAt) : 'Awaiting review'}
                      </p>
                    </div>
                  </div>

                  {trackResult.status === 'Pending' && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs sm:text-sm text-amber-900">
                      Your application is safely received and waiting in our review queue. We will update this status as soon as management reviews your documents.
                    </div>
                  )}

                  {trackResult.status === 'Under Review' && (
                    <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 text-xs sm:text-sm text-sky-900">
                      Our hiring team is actively reviewing your application and verification documents. Please check back shortly.
                    </div>
                  )}

                  {trackResult.status === 'Accepted' && (
                    <div className="rounded-2xl bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white p-5 space-y-3">
                      <div className="flex items-center gap-2 text-[#CEFB3D] font-extrabold text-xs uppercase tracking-wider">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>Application Approved</span>
                      </div>
                      <p className="text-sm leading-relaxed text-sky-50">
                        {trackResult.decisionMessage ||
                          'Congratulations! Your application has been approved. Our team will share your official Employee Portal login email and temporary password directly with you.'}
                      </p>
                      {trackResult.employeeCode && (
                        <p className="text-xs font-mono bg-white/15 inline-flex px-3 py-1 rounded-lg">
                          Employee ID: <strong className="ml-1.5">{trackResult.employeeCode}</strong>
                        </p>
                      )}
                      <div className="pt-1">
                        <Link to="/employee/login" className={BTN_ACCENT}>
                          <span>Open Employee Login</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  )}

                  {trackResult.status === 'Rejected' && (
                    <div className="rounded-2xl bg-white border border-red-200 p-5 space-y-4">
                      <div className="flex items-center gap-2 text-red-700 font-extrabold text-xs uppercase tracking-wider">
                        <FileText className="w-4 h-4" aria-hidden="true" />
                        <span>Application Decision</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                        {trackResult.decisionMessage ||
                          'Thank you for your interest in Floraxen Labs. After careful review, we are unable to proceed with your application at this time.'}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          generateRejectionLetterPdf({
                            recipientName: trackResult.firstName,
                            trackingCode: trackResult.trackingCode,
                            positionApplied: trackResult.positionApplied,
                            decisionMessage:
                              trackResult.decisionMessage ||
                              'Thank you for your interest in Floraxen Labs. After careful review, we are unable to proceed with your application at this time.',
                            reviewedDate: trackResult.reviewedAt
                              ? formatDateTime(trackResult.reviewedAt)
                              : undefined,
                          })
                        }
                        className={BTN_OUTLINE}
                      >
                        <Download className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                        <span>Download Official Decision Letter (PDF)</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* CONFIRMATION RECEIPT SCREEN */}
        {mode === 'apply' && receipt && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white p-6 sm:p-8 text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#CEFB3D] text-heading flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                </div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-100">
                  Submission Confirmed
                </p>
                <h2 className="font-sugo text-3xl sm:text-5xl font-black uppercase mt-1 leading-none">
                  Application Received
                </h2>
                <p className="text-xs sm:text-sm text-sky-100 mt-2 max-w-md mx-auto">
                  Thank you, <strong className="text-white">{receipt.fullName}</strong>. Your documents are securely stored for management review only.
                </p>
              </div>

              <div className="p-5 sm:p-8 space-y-6">
                <div className="rounded-2xl border-2 border-[#0284C7]/30 bg-[#F4F9FD] p-4 sm:p-5 text-center">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#0284C7]">
                    Save Your Tracking Code
                  </p>
                  <p className="font-mono text-2xl sm:text-3xl font-black text-[#075985] tracking-wider mt-1 select-all break-all">
                    {receipt.trackingCode}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                    <button
                      type="button"
                      onClick={() => void copyText(receipt.trackingCode, 'code')}
                      className={BTN_PRIMARY}
                    >
                      {copiedField === 'code' ? (
                        <Check className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{copiedField === 'code' ? 'Code Copied' : 'Copy Code'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void copyText(trackUrlFor(receipt.trackingCode), 'link')}
                      className={BTN_OUTLINE}
                    >
                      {copiedField === 'link' ? (
                        <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                      )}
                      <span>{copiedField === 'link' ? 'Link Copied' : 'Copy Status Link'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-slate-500 font-semibold">Position Applied</p>
                    <p className="font-bold text-heading mt-0.5">{receipt.positionApplied}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-slate-500 font-semibold">Expected Salary</p>
                    <p className="font-bold text-heading mt-0.5">
                      {formatMoney(receipt.expectedSalary, receipt.salaryCurrency)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-slate-500 font-semibold">ID Document(s) Attached</p>
                    <p className="font-bold text-heading mt-0.5">
                      {receipt.idTypes.length > 0 ? receipt.idTypes.join(', ') : receipt.idType || 'Skipped (Optional)'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-slate-500 font-semibold">Attachments Stored</p>
                    <p className="font-bold text-heading mt-0.5">{receipt.docKeys.length} file(s)</p>
                  </div>
                </div>

                {receiptEmailStatus === 'sending' ? (
                  <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-sky-900">
                    <Loader2 className="w-4 h-4 animate-spin text-[#0284C7] shrink-0" aria-hidden="true" />
                    <span>Sending confirmation email to {receipt.personalEmail}...</span>
                  </div>
                ) : receiptEmailStatus !== 'idle' && receiptEmailStatus.sent ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-emerald-900">
                    <Mail className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                    <span>
                      Confirmation email sent from <strong>floraxenlabs@gmail.com</strong> to{' '}
                      <strong>{receipt.personalEmail}</strong>.
                    </span>
                  </div>
                ) : receiptEmailStatus !== 'idle' && receiptEmailStatus.reason !== 'not_configured' ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center gap-2 text-xs text-slate-600">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>Your application is saved! Use your tracking code above anytime to check status live.</span>
                  </div>
                ) : null}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => generateApplicationReceiptPdf(receipt, CONTACT_INFO.websiteUrl)}
                    className={`${BTN_ACCENT} flex-1 min-h-[46px]`}
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download Receipt PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchToTrack(receipt.trackingCode)}
                    className={`${BTN_OUTLINE} flex-1 min-h-[46px]`}
                  >
                    <Search className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                    <span>Track My Status</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* APPLICATION FORM WIZARD */}
        {mode === 'apply' && !receipt && (
          <div ref={formTopRef} className="space-y-6 scroll-mt-4">
            {/* Form Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-sugo text-2xl min-[400px]:text-3xl sm:text-4xl font-black uppercase text-heading leading-[0.95]">
                  Complete Your{' '}
                  <span className="font-kage lowercase italic text-[#0284C7] tracking-normal">
                    application
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-body mt-1.5 max-w-2xl">
                  Fill in the basics to apply right away. Verification documents, portrait photo, and signature in Step 5 are completely optional — recommended for a faster response from management.
                </p>
              </div>
              <button
                type="button"
                onClick={resetDraft}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-red-700 cursor-pointer self-start sm:self-end shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Draft</span>
              </button>
            </div>

            {/* Step Progress Navigation */}
            <nav aria-label="Application steps" className="bg-white rounded-2xl border border-slate-200 p-2.5 sm:p-3 shadow-xs">
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {STEPS.map((s) => {
                  const active = step === s.id;
                  const completed = step > s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goToStep(s.id)}
                      className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-1.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-colors cursor-pointer min-h-[44px] ${
                        active
                          ? 'bg-[#0284C7] text-white'
                          : completed
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
                            : 'bg-[#F4F9FD] text-slate-500 hover:text-heading'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black shrink-0 ${
                          active
                            ? 'bg-[#CEFB3D] text-heading'
                            : completed
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white text-slate-500 border border-slate-200'
                        }`}
                      >
                        {completed ? <Check className="w-3 h-3" aria-hidden="true" /> : s.id}
                      </span>
                      <span className="hidden md:inline truncate">{s.label}</span>
                      <span className="md:hidden truncate max-w-full text-[10px]">{s.short}</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-[#0284C7] rounded-full transition-all duration-300"
                  style={{ width: `${(step / STEPS.length) * 100}%` }}
                />
              </div>
            </nav>

            {/* Validation / Submit Error Summary */}
            {(validationErrors.length > 0 || submitError) && (
              <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-800 space-y-1.5">
                <div className="flex items-center gap-2 font-extrabold">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{submitError ? 'Submission Error' : 'Please review these required items'}</span>
                </div>
                {submitError && <p className="pl-6">{submitError}</p>}
                {validationErrors.length > 0 && (
                  <ul className="list-disc pl-10 space-y-0.5">
                    {validationErrors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 sm:p-7 space-y-6">
                {/* STEP 1: PERSONAL & CONTACT */}
                {step === 1 && (
                  <div className="space-y-5">
                    <div className="border-b border-slate-100 pb-3">
                      <h2 className="font-krisha text-2xl text-heading">Personal & Contact Details</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Fields marked with * are required. Your non-sensitive progress saves automatically on this device.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label htmlFor="fullName" className={LABEL_CLASS}>
                          Full Legal Name <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="fullName"
                          type="text"
                          required
                          maxLength={140}
                          value={form.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          placeholder="As shown on your NID, Passport, or License"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="fatherName" className={LABEL_CLASS}>Father's Name</label>
                        <input
                          id="fatherName"
                          type="text"
                          maxLength={140}
                          value={form.fatherName}
                          onChange={(e) => updateField('fatherName', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="motherName" className={LABEL_CLASS}>Mother's Name</label>
                        <input
                          id="motherName"
                          type="text"
                          maxLength={140}
                          value={form.motherName}
                          onChange={(e) => updateField('motherName', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="dob" className={LABEL_CLASS}>Date of Birth</label>
                        <input
                          id="dob"
                          type="date"
                          value={form.dob}
                          onChange={(e) => updateField('dob', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="gender" className={LABEL_CLASS}>Gender</label>
                        <select
                          id="gender"
                          value={form.gender}
                          onChange={(e) => updateField('gender', e.target.value)}
                          className={INPUT_CLASS}
                        >
                          <option value="">Select gender</option>
                          {GENDER_OPTIONS.map((g) => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="nationality" className={LABEL_CLASS}>Nationality</label>
                        <input
                          id="nationality"
                          type="text"
                          maxLength={80}
                          value={form.nationality}
                          onChange={(e) => updateField('nationality', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="bloodGroup" className={LABEL_CLASS}>Blood Group</label>
                          <select
                            id="bloodGroup"
                            value={form.bloodGroup}
                            onChange={(e) => updateField('bloodGroup', e.target.value)}
                            className={INPUT_CLASS}
                          >
                            <option value="">Select</option>
                            {BLOOD_GROUP_OPTIONS.map((b) => (
                              <option key={b} value={b}>{b}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="maritalStatus" className={LABEL_CLASS}>Marital Status</label>
                          <select
                            id="maritalStatus"
                            value={form.maritalStatus}
                            onChange={(e) => updateField('maritalStatus', e.target.value)}
                            className={INPUT_CLASS}
                          >
                            <option value="">Select</option>
                            {MARITAL_STATUS_OPTIONS.map((m) => (
                              <option key={m} value={m}>{m}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="personalEmail" className={LABEL_CLASS}>
                          Email Address <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="personalEmail"
                          type="email"
                          required
                          maxLength={200}
                          value={form.personalEmail}
                          onChange={(e) => updateField('personalEmail', e.target.value)}
                          placeholder="you@example.com"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="phone" className={LABEL_CLASS}>
                          Phone Number <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          required
                          maxLength={40}
                          value={form.phone}
                          onChange={(e) => updateField('phone', e.target.value)}
                          placeholder="+880 1XXX-XXXXXX"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="whatsapp" className={LABEL_CLASS}>WhatsApp Number</label>
                        <input
                          id="whatsapp"
                          type="tel"
                          maxLength={40}
                          value={form.whatsapp}
                          onChange={(e) => updateField('whatsapp', e.target.value)}
                          placeholder="Same as phone or alternate"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="telegram" className={LABEL_CLASS}>Telegram Username / URL</label>
                        <input
                          id="telegram"
                          type="text"
                          maxLength={80}
                          value={form.telegram}
                          onChange={(e) => updateField('telegram', e.target.value)}
                          placeholder="@username"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="cityCountry" className={LABEL_CLASS}>City & Country</label>
                        <input
                          id="cityCountry"
                          type="text"
                          maxLength={140}
                          value={form.cityCountry}
                          onChange={(e) => updateField('cityCountry', e.target.value)}
                          placeholder="e.g., Dhaka, Bangladesh"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="currentAddress" className={LABEL_CLASS}>Current Residential Address</label>
                        <textarea
                          id="currentAddress"
                          rows={2}
                          maxLength={400}
                          value={form.currentAddress}
                          onChange={(e) => updateField('currentAddress', e.target.value)}
                          placeholder="House, road, area, postal code"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label htmlFor="permanentAddress" className="text-xs font-bold text-slate-700">
                            Permanent Address
                          </label>
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0284C7] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={sameAddress}
                              onChange={(e) => setSameAddress(e.target.checked)}
                              className="w-4 h-4 accent-[#0284C7]"
                            />
                            <span>Same as current address</span>
                          </label>
                        </div>
                        <textarea
                          id="permanentAddress"
                          rows={2}
                          maxLength={400}
                          disabled={sameAddress}
                          value={sameAddress ? form.currentAddress : form.permanentAddress}
                          onChange={(e) => updateField('permanentAddress', e.target.value)}
                          placeholder="Permanent home address"
                          className={`${INPUT_CLASS} disabled:bg-slate-50 disabled:text-slate-500`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: POSITION, AVAILABILITY & COMPENSATION */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div className="border-b border-slate-100 pb-3">
                      <h2 className="font-krisha text-2xl text-heading">Position, Availability & Compensation</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Tell us which role fits you best, your expected salary, and when you can work.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="positionSelect" className={LABEL_CLASS}>
                          Position Applied For <span className="text-red-600">*</span>
                        </label>
                        <select
                          id="positionSelect"
                          value={form.positionSelect}
                          onChange={(e) => updateField('positionSelect', e.target.value)}
                          className={INPUT_CLASS}
                        >
                          {DEFAULT_DESIGNATIONS.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                          <option value="__OTHER__">Other / Custom Role</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="department" className={LABEL_CLASS}>Department</label>
                        <select
                          id="department"
                          value={form.department}
                          onChange={(e) => updateField('department', e.target.value)}
                          className={INPUT_CLASS}
                        >
                          {DEFAULT_DEPARTMENTS.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </div>

                      {form.positionSelect === '__OTHER__' && (
                        <div className="sm:col-span-2">
                          <label htmlFor="positionCustom" className={LABEL_CLASS}>
                            Specify Role Title <span className="text-red-600">*</span>
                          </label>
                          <input
                            id="positionCustom"
                            type="text"
                            maxLength={120}
                            value={form.positionCustom}
                            onChange={(e) => updateField('positionCustom', e.target.value)}
                            placeholder="e.g., Video Editor, QA Engineer"
                            className={INPUT_CLASS}
                          />
                        </div>
                      )}

                      <div>
                        <label htmlFor="employmentType" className={LABEL_CLASS}>
                          Employment Type <span className="text-red-600">*</span>
                        </label>
                        <select
                          id="employmentType"
                          value={form.employmentType}
                          onChange={(e) => updateField('employmentType', e.target.value as EmploymentType)}
                          className={INPUT_CLASS}
                        >
                          {EMPLOYMENT_TYPES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>
                          Preferred Work Setup <span className="text-red-600">*</span>
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {WORK_SETUP_OPTIONS.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => updateField('workSetup', opt)}
                              className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer min-h-[42px] ${
                                form.workSetup === opt
                                  ? 'bg-[#0284C7] border-[#0284C7] text-white'
                                  : 'bg-white border-slate-200 text-heading hover:border-[#0284C7]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="expectedSalary" className={LABEL_CLASS}>
                          Expected Monthly Salary <span className="text-red-600">*</span>
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="expectedSalary"
                            type="number"
                            min={0}
                            step="any"
                            required
                            value={form.expectedSalary}
                            onChange={(e) => updateField('expectedSalary', e.target.value)}
                            placeholder="e.g., 35000"
                            className={`${INPUT_CLASS} flex-1`}
                          />
                          <select
                            aria-label="Salary currency"
                            value={form.salaryCurrency}
                            onChange={(e) => updateField('salaryCurrency', e.target.value as PortalCurrency)}
                            className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-heading focus:outline-none focus:border-[#0284C7]"
                          >
                            <option value="BDT">BDT</option>
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label htmlFor="earliestStartDate" className={LABEL_CLASS}>Earliest Joining Date</label>
                        <input
                          id="earliestStartDate"
                          type="date"
                          value={form.earliestStartDate}
                          onChange={(e) => updateField('earliestStartDate', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-2">
                        <label htmlFor="availabilitySchedule" className={LABEL_CLASS}>
                          Weekly Availability Schedule
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {AVAILABILITY_PRESETS.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => updateField('availabilitySchedule', preset)}
                              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                                form.availabilitySchedule === preset
                                  ? 'bg-[#E0F2FE] border-[#0284C7] text-[#075985]'
                                  : 'bg-[#F4F9FD] border-slate-200 text-slate-600 hover:border-[#0284C7]'
                              }`}
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                        <input
                          id="availabilitySchedule"
                          type="text"
                          maxLength={300}
                          value={form.availabilitySchedule}
                          onChange={(e) => updateField('availabilitySchedule', e.target.value)}
                          placeholder="Days & hours you are reliably available"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="timezone" className={LABEL_CLASS}>Primary Timezone</label>
                        <input
                          id="timezone"
                          type="text"
                          maxLength={60}
                          value={form.timezone}
                          onChange={(e) => updateField('timezone', e.target.value)}
                          placeholder="e.g., GMT+6 (Dhaka)"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: EXPERIENCE, EDUCATION, PORTFOLIO & CV */}
                {step === 3 && (
                  <div className="space-y-5">
                    <div className="border-b border-slate-100 pb-3">
                      <h2 className="font-krisha text-2xl text-heading">Experience, Education & Portfolio</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Share your background, skills, links, and CV/Resume (upload or Drive/Dropbox link).
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="educationDegree" className={LABEL_CLASS}>Highest Education / Degree</label>
                        <input
                          id="educationDegree"
                          type="text"
                          maxLength={160}
                          value={form.educationDegree}
                          onChange={(e) => updateField('educationDegree', e.target.value)}
                          placeholder="e.g., BSc in Computer Science"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="educationInstitution" className={LABEL_CLASS}>Institution / University</label>
                        <input
                          id="educationInstitution"
                          type="text"
                          maxLength={200}
                          value={form.educationInstitution}
                          onChange={(e) => updateField('educationInstitution', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="passingYear" className={LABEL_CLASS}>Passing / Expected Year</label>
                        <input
                          id="passingYear"
                          type="text"
                          maxLength={16}
                          value={form.passingYear}
                          onChange={(e) => updateField('passingYear', e.target.value)}
                          placeholder="e.g., 2024"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="yearsExperience" className={LABEL_CLASS}>Years of Experience</label>
                        <input
                          id="yearsExperience"
                          type="number"
                          min={0}
                          max={70}
                          step="0.5"
                          value={form.yearsExperience}
                          onChange={(e) => updateField('yearsExperience', e.target.value)}
                          placeholder="e.g., 2"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <label htmlFor="previousCompany" className={LABEL_CLASS}>Most Recent Company</label>
                        <input
                          id="previousCompany"
                          type="text"
                          maxLength={160}
                          value={form.previousCompany}
                          onChange={(e) => updateField('previousCompany', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="previousRole" className={LABEL_CLASS}>Most Recent Role</label>
                        <input
                          id="previousRole"
                          type="text"
                          maxLength={140}
                          value={form.previousRole}
                          onChange={(e) => updateField('previousRole', e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="experienceSummary" className={LABEL_CLASS}>Work Experience Summary</label>
                        <textarea
                          id="experienceSummary"
                          rows={3}
                          maxLength={2000}
                          value={form.experienceSummary}
                          onChange={(e) => updateField('experienceSummary', e.target.value)}
                          placeholder="Briefly describe key projects, tools, and results you have delivered."
                          className={INPUT_CLASS}
                        />
                      </div>

                      {/* Skills Tag Input */}
                      <div className="sm:col-span-2 space-y-2">
                        <label htmlFor="skillInput" className={LABEL_CLASS}>
                          Skills & Tools (press Enter or comma to add)
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="skillInput"
                            type="text"
                            value={skillInput}
                            onChange={(e) => setSkillInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ',') {
                                e.preventDefault();
                                addSkillsFromRaw(skillInput);
                              }
                            }}
                            placeholder="e.g., React, TypeScript, Figma, n8n, Voice AI"
                            className={`${INPUT_CLASS} flex-1`}
                          />
                          <button
                            type="button"
                            onClick={() => addSkillsFromRaw(skillInput)}
                            className={BTN_OUTLINE}
                          >
                            Add
                          </button>
                        </div>
                        {form.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {form.skills.map((skill) => (
                              <span
                                key={skill}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E0F2FE] text-[#075985] text-xs font-bold"
                              >
                                <span>{skill}</span>
                                <button
                                  type="button"
                                  onClick={() => removeSkill(skill)}
                                  aria-label={`Remove ${skill}`}
                                  className="hover:text-red-700 cursor-pointer"
                                >
                                  <X className="w-3 h-3" aria-hidden="true" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <label htmlFor="portfolioUrl" className={LABEL_CLASS}>Portfolio Website URL</label>
                        <input
                          id="portfolioUrl"
                          type="url"
                          maxLength={300}
                          value={form.portfolioUrl}
                          onChange={(e) => updateField('portfolioUrl', e.target.value)}
                          placeholder="https://..."
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="githubUrl" className={LABEL_CLASS}>GitHub Profile URL</label>
                        <input
                          id="githubUrl"
                          type="url"
                          maxLength={300}
                          value={form.githubUrl}
                          onChange={(e) => updateField('githubUrl', e.target.value)}
                          placeholder="https://github.com/..."
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="linkedinUrl" className={LABEL_CLASS}>LinkedIn Profile URL</label>
                        <input
                          id="linkedinUrl"
                          type="url"
                          maxLength={300}
                          value={form.linkedinUrl}
                          onChange={(e) => updateField('linkedinUrl', e.target.value)}
                          placeholder="https://linkedin.com/in/..."
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="facebookUrl" className={LABEL_CLASS}>Facebook Profile URL</label>
                        <input
                          id="facebookUrl"
                          type="url"
                          maxLength={300}
                          value={form.facebookUrl}
                          onChange={(e) => updateField('facebookUrl', e.target.value)}
                          placeholder="https://facebook.com/..."
                          className={INPUT_CLASS}
                        />
                      </div>

                      {/* CV / Resume Upload or Link */}
                      <div className="sm:col-span-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-extrabold text-heading">CV / Resume (Optional)</p>
                            <p className="text-[11px] text-slate-500">
                              Upload PDF/DOC/DOCX (up to 580 KB) or any CV photo, or paste a Google Drive link below.
                            </p>
                          </div>
                          <input
                            ref={cvInputRef}
                            type="file"
                            accept=".pdf,.doc,.docx,image/*"
                            className="sr-only"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void handleCvUpload(file);
                              e.target.value = '';
                            }}
                          />
                          <button
                            type="button"
                            disabled={processingDocs.cv_file}
                            onClick={() => cvInputRef.current?.click()}
                            className={BTN_OUTLINE}
                          >
                            {processingDocs.cv_file ? (
                              <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" aria-hidden="true" />
                            ) : (
                              <Upload className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                            )}
                            <span>{docs.cv_file ? 'Replace CV' : 'Attach CV'}</span>
                          </button>
                        </div>

                        {docs.cv_file && (
                          <div className="flex items-center justify-between gap-3 bg-white border border-emerald-200 rounded-xl px-3.5 py-2.5 text-xs">
                            <span className="flex items-center gap-2 min-w-0 font-bold text-emerald-800">
                              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span className="truncate">{docs.cv_file.fileName}</span>
                              <span className="text-slate-500 font-medium shrink-0">
                                ({formatBytesCompact(docs.cv_file.sizeBytes)})
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setDocs((prev) => ({ ...prev, cv_file: undefined }))}
                              className="text-red-600 hover:text-red-800 font-bold cursor-pointer shrink-0"
                            >
                              Remove
                            </button>
                          </div>
                        )}

                        {docErrors.cv_file && (
                          <p className="flex items-start gap-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{docErrors.cv_file}</span>
                          </p>
                        )}

                        <div>
                          <label htmlFor="cvLink" className="block text-[11px] font-bold text-slate-600 mb-1">
                            Or Paste Google Drive / Dropbox CV Link
                          </label>
                          <input
                            id="cvLink"
                            type="url"
                            maxLength={500}
                            value={form.cvLink}
                            onChange={(e) => updateField('cvLink', e.target.value)}
                            placeholder="https://drive.google.com/..."
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="coverNote" className={LABEL_CLASS}>Why do you want to join Floraxen Labs?</label>
                        <textarea
                          id="coverNote"
                          rows={3}
                          maxLength={2000}
                          value={form.coverNote}
                          onChange={(e) => updateField('coverNote', e.target.value)}
                          placeholder="Share a brief note about your motivation or strengths."
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4: EMERGENCY CONTACT & PAYMENT INFO */}
                {step === 4 && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-100 pb-3">
                      <h2 className="font-krisha text-2xl text-heading">Emergency Contact & Payment Details</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Used strictly for HR onboarding and payroll if your application is accepted. Payment account numbers are never saved to browser storage.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">
                        Emergency Contact
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="emergencyName" className={LABEL_CLASS}>Contact Full Name</label>
                          <input
                            id="emergencyName"
                            type="text"
                            maxLength={140}
                            value={form.emergencyName}
                            onChange={(e) => updateField('emergencyName', e.target.value)}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label htmlFor="emergencyRelation" className={LABEL_CLASS}>Relationship</label>
                          <input
                            id="emergencyRelation"
                            type="text"
                            maxLength={60}
                            value={form.emergencyRelation}
                            onChange={(e) => updateField('emergencyRelation', e.target.value)}
                            placeholder="e.g., Father, Mother, Spouse, Sibling"
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label htmlFor="emergencyPhone" className={LABEL_CLASS}>Emergency Phone Number</label>
                          <input
                            id="emergencyPhone"
                            type="tel"
                            maxLength={40}
                            value={form.emergencyPhone}
                            onChange={(e) => updateField('emergencyPhone', e.target.value)}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label htmlFor="emergencyAddress" className={LABEL_CLASS}>Emergency Address</label>
                          <input
                            id="emergencyAddress"
                            type="text"
                            maxLength={400}
                            value={form.emergencyAddress}
                            onChange={(e) => updateField('emergencyAddress', e.target.value)}
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 space-y-4">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">
                        Preferred Payroll / Payment Details
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="paymentMethod" className={LABEL_CLASS}>Payment Method</label>
                          <select
                            id="paymentMethod"
                            value={form.paymentMethod}
                            onChange={(e) => updateField('paymentMethod', e.target.value)}
                            className={INPUT_CLASS}
                          >
                            {PAYMENT_METHODS.map((pm) => (
                              <option key={pm} value={pm}>{pm}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="accountHolderName" className={LABEL_CLASS}>Account Holder Name</label>
                          <input
                            id="accountHolderName"
                            type="text"
                            maxLength={140}
                            value={form.accountHolderName}
                            onChange={(e) => updateField('accountHolderName', e.target.value)}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label htmlFor="accountNumber" className={LABEL_CLASS}>
                            Account / Wallet / IBAN Number
                          </label>
                          <input
                            id="accountNumber"
                            type="text"
                            maxLength={120}
                            value={form.accountNumber}
                            onChange={(e) => updateField('accountNumber', e.target.value)}
                            placeholder="bKash/Nagad/Bank account number"
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label htmlFor="bankBranchRouting" className={LABEL_CLASS}>
                            Bank Name, Branch & Routing (if applicable)
                          </label>
                          <input
                            id="bankBranchRouting"
                            type="text"
                            maxLength={240}
                            value={form.bankBranchRouting}
                            onChange={(e) => updateField('bankBranchRouting', e.target.value)}
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 5: IDENTITY VERIFICATION & SIGNATURE (ALL OPTIONAL — RECOMMENDED FOR FASTER RESPONSE) */}
                {step === 5 && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-100 pb-3">
                      <h2 className="font-krisha text-2xl text-heading">
                        Identity Verification &amp; Signature{' '}
                        <span className="font-sans text-xs font-bold text-[#0284C7] uppercase tracking-wider ml-1.5">
                          (Optional)
                        </span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Everything on this step is optional — you can submit your application without these items. Uploading them is recommended for a faster response from management.
                      </p>
                    </div>

                    {/* Clear Optional & Recommended Banner */}
                    <div
                      className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        completedIdTypes.length > 0
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-[#F4F9FD] border-[#0284C7]/30 text-heading'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-extrabold">
                          Optional — Recommended for a faster response from management
                        </p>
                        <p className="text-[11px] sm:text-xs opacity-80 mt-0.5">
                          You can apply right now without uploading IDs, portrait photo, or signature. All uploaded documents are strictly private and visible only to company management.
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 self-start sm:self-center ${
                          completedIdTypes.length > 0
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#E0F2FE] text-[#075985] border border-sky-200'
                        }`}
                      >
                        {completedIdTypes.length > 0 ? (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {completedIdTypes.length > 0
                            ? `${completedIdTypes.length} of 3 ready`
                            : 'Optional · Recommended'}
                        </span>
                      </span>
                    </div>

                    {/* 3 Independent Optional Identity Document Cards */}
                    <div className="space-y-3.5">
                      {/* Card 1: NID */}
                      <div
                        className={`rounded-2xl border transition-colors overflow-hidden ${
                          nidComplete
                            ? 'border-emerald-300 bg-emerald-50/20'
                            : nidStarted
                              ? 'border-amber-300 bg-amber-50/20'
                              : 'border-slate-200 bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleIdCard('NID')}
                          aria-expanded={openIds.NID}
                          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#F4F9FD]/60 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-extrabold text-heading">
                                1. National ID Card (NID)
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                                  nidComplete
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : nidStarted
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {nidComplete ? (
                                  <>
                                    <Check className="w-3 h-3" aria-hidden="true" />
                                    Complete
                                  </>
                                ) : nidStarted ? (
                                  'In progress'
                                ) : (
                                  'Optional'
                                )}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              NID number + front & back side photos
                            </p>
                          </div>
                          {openIds.NID ? (
                            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                          )}
                        </button>

                        {openIds.NID && (
                          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                              <div className="flex-1">
                                <label htmlFor="nidNumber" className={LABEL_CLASS}>
                                  NID Number <span className="text-slate-400 font-semibold">(Optional unless using NID)</span>
                                </label>
                                <input
                                  id="nidNumber"
                                  type="text"
                                  maxLength={80}
                                  value={form.nidNumber}
                                  onChange={(e) => updateField('nidNumber', e.target.value)}
                                  placeholder="Enter your 10, 13, or 17 digit NID number"
                                  className={`${INPUT_CLASS} min-h-[44px]`}
                                />
                              </div>
                              {nidStarted && (
                                <button
                                  type="button"
                                  onClick={() => clearIdSection('NID')}
                                  className="text-xs font-bold text-red-600 hover:text-red-800 cursor-pointer self-start sm:self-end pb-2.5"
                                >
                                  Clear NID
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <PhotoUploadTile
                                docKey="nid_front"
                                title="NID Front Side"
                                hint="Clear photo showing your name, photo, and NID number."
                                required={false}
                                doc={docs.nid_front}
                                processing={processingDocs.nid_front}
                                error={docErrors.nid_front}
                                onSelectFile={(f) => void handleImageUpload('nid_front', f)}
                                onRemove={() => setDocs((prev) => ({ ...prev, nid_front: undefined }))}
                              />
                              <PhotoUploadTile
                                docKey="nid_back"
                                title="NID Back Side"
                                hint="Include full edges, address, and barcode."
                                required={false}
                                doc={docs.nid_back}
                                processing={processingDocs.nid_back}
                                error={docErrors.nid_back}
                                onSelectFile={(f) => void handleImageUpload('nid_back', f)}
                                onRemove={() => setDocs((prev) => ({ ...prev, nid_back: undefined }))}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Card 2: Passport */}
                      <div
                        className={`rounded-2xl border transition-colors overflow-hidden ${
                          passportComplete
                            ? 'border-emerald-300 bg-emerald-50/20'
                            : passportStarted
                              ? 'border-amber-300 bg-amber-50/20'
                              : 'border-slate-200 bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleIdCard('Passport')}
                          aria-expanded={openIds.Passport}
                          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#F4F9FD]/60 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-extrabold text-heading">
                                2. Passport
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                                  passportComplete
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : passportStarted
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {passportComplete ? (
                                  <>
                                    <Check className="w-3 h-3" aria-hidden="true" />
                                    Complete
                                  </>
                                ) : passportStarted ? (
                                  'In progress'
                                ) : (
                                  'Optional'
                                )}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Passport number + bio/information page photo
                            </p>
                          </div>
                          {openIds.Passport ? (
                            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                          )}
                        </button>

                        {openIds.Passport && (
                          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                              <div className="flex-1">
                                <label htmlFor="passportNumber" className={LABEL_CLASS}>
                                  Passport Number <span className="text-slate-400 font-semibold">(Optional unless using Passport)</span>
                                </label>
                                <input
                                  id="passportNumber"
                                  type="text"
                                  maxLength={80}
                                  value={form.passportNumber}
                                  onChange={(e) => updateField('passportNumber', e.target.value)}
                                  placeholder="Enter your passport number"
                                  className={`${INPUT_CLASS} min-h-[44px]`}
                                />
                              </div>
                              {passportStarted && (
                                <button
                                  type="button"
                                  onClick={() => clearIdSection('Passport')}
                                  className="text-xs font-bold text-red-600 hover:text-red-800 cursor-pointer self-start sm:self-end pb-2.5"
                                >
                                  Clear Passport
                                </button>
                              )}
                            </div>

                            <div className="max-w-md">
                              <PhotoUploadTile
                                docKey="passport_photo"
                                title="Passport Bio Page Photo"
                                hint="Full photo page with passport number and machine-readable zone clearly visible."
                                required={false}
                                doc={docs.passport_photo}
                                processing={processingDocs.passport_photo}
                                error={docErrors.passport_photo}
                                onSelectFile={(f) => void handleImageUpload('passport_photo', f)}
                                onRemove={() => setDocs((prev) => ({ ...prev, passport_photo: undefined }))}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Card 3: Driving License */}
                      <div
                        className={`rounded-2xl border transition-colors overflow-hidden ${
                          licenseComplete
                            ? 'border-emerald-300 bg-emerald-50/20'
                            : licenseStarted
                              ? 'border-amber-300 bg-amber-50/20'
                              : 'border-slate-200 bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleIdCard('Driving License')}
                          aria-expanded={openIds['Driving License']}
                          className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#F4F9FD]/60 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-extrabold text-heading">
                                3. Driving License
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                                  licenseComplete
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : licenseStarted
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {licenseComplete ? (
                                  <>
                                    <Check className="w-3 h-3" aria-hidden="true" />
                                    Complete
                                  </>
                                ) : licenseStarted ? (
                                  'In progress'
                                ) : (
                                  'Optional'
                                )}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              License number + front & back side photos
                            </p>
                          </div>
                          {openIds['Driving License'] ? (
                            <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                          )}
                        </button>

                        {openIds['Driving License'] && (
                          <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                              <div className="flex-1">
                                <label htmlFor="licenseNumber" className={LABEL_CLASS}>
                                  Driving License Number <span className="text-slate-400 font-semibold">(Optional unless using License)</span>
                                </label>
                                <input
                                  id="licenseNumber"
                                  type="text"
                                  maxLength={80}
                                  value={form.licenseNumber}
                                  onChange={(e) => updateField('licenseNumber', e.target.value)}
                                  placeholder="Enter your driving license number"
                                  className={`${INPUT_CLASS} min-h-[44px]`}
                                />
                              </div>
                              {licenseStarted && (
                                <button
                                  type="button"
                                  onClick={() => clearIdSection('Driving License')}
                                  className="text-xs font-bold text-red-600 hover:text-red-800 cursor-pointer self-start sm:self-end pb-2.5"
                                >
                                  Clear License
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <PhotoUploadTile
                                docKey="license_front"
                                title="Driving License Front Side"
                                hint="Clear photo showing your name, photo, and license number."
                                required={false}
                                doc={docs.license_front}
                                processing={processingDocs.license_front}
                                error={docErrors.license_front}
                                onSelectFile={(f) => void handleImageUpload('license_front', f)}
                                onRemove={() => setDocs((prev) => ({ ...prev, license_front: undefined }))}
                              />
                              <PhotoUploadTile
                                docKey="license_back"
                                title="Driving License Back Side"
                                hint="Include full edges and validity details."
                                required={false}
                                doc={docs.license_back}
                                processing={processingDocs.license_back}
                                error={docErrors.license_back}
                                onSelectFile={(f) => void handleImageUpload('license_back', f)}
                                onRemove={() => setDocs((prev) => ({ ...prev, license_back: undefined }))}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Optional Portrait / Headshot Photo */}
                    <div className="max-w-md">
                      <PhotoUploadTile
                        docKey="portrait_photo"
                        title="Recent Portrait / Headshot"
                        hint="Optional — recommended for a faster response from management."
                        required={false}
                        doc={docs.portrait_photo}
                        processing={processingDocs.portrait_photo}
                        error={docErrors.portrait_photo}
                        onSelectFile={(f) => void handleImageUpload('portrait_photo', f)}
                        onRemove={() => setDocs((prev) => ({ ...prev, portrait_photo: undefined }))}
                      />
                    </div>

                    {/* Digital Declaration & Signature Pad */}
                    <div className="rounded-2xl border border-slate-200 bg-[#F4F9FD] p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-heading">
                          Digital Declaration &amp; Signature{' '}
                          <span className="text-xs font-semibold text-slate-500">(Optional)</span>
                        </h3>
                        <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
                          <button
                            type="button"
                            onClick={() => setSigMode('draw')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              sigMode === 'draw' ? 'bg-[#0284C7] text-white' : 'text-slate-600'
                            }`}
                          >
                            <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Draw</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSigMode('type')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                              sigMode === 'type' ? 'bg-[#0284C7] text-white' : 'text-slate-600'
                            }`}
                          >
                            <Type className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Type</span>
                          </button>
                        </div>
                      </div>

                      <label className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.declarationAccepted}
                          onChange={(e) => updateField('declarationAccepted', e.target.checked)}
                          className="w-4 h-4 mt-0.5 accent-[#0284C7] shrink-0"
                        />
                        <span>
                          I hereby declare that all information and identity documents submitted in this application are true, complete, and genuinely mine. I authorize Floraxen Labs management to verify these details strictly for hiring and onboarding purposes. <span className="text-slate-500 font-medium">(Optional — recommended)</span>
                        </span>
                      </label>

                      <div>
                        <label htmlFor="signedName" className={LABEL_CLASS}>
                          Full Legal Name (Signature Confirmation) <span className="text-slate-400 font-normal">(Optional)</span>
                        </label>
                        <input
                          id="signedName"
                          type="text"
                          maxLength={140}
                          value={form.signedName}
                          onChange={(e) => updateField('signedName', e.target.value)}
                          placeholder="Type your full legal name (optional)"
                          className={INPUT_CLASS}
                        />
                      </div>

                      {sigMode === 'draw' ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-700">
                              Draw your signature below <span className="text-slate-400 font-normal">(Optional)</span>
                            </span>
                            <button
                              type="button"
                              onClick={clearSignatureCanvas}
                              className="inline-flex items-center gap-1 font-bold text-[#0284C7] hover:underline cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" aria-hidden="true" />
                              <span>Clear</span>
                            </button>
                          </div>
                          <div className="rounded-xl border-2 border-slate-300 bg-white overflow-hidden touch-none">
                            <canvas
                              ref={canvasRef}
                              onPointerDown={handleSigDown}
                              onPointerMove={handleSigMove}
                              onPointerUp={handleSigUp}
                              onPointerCancel={handleSigUp}
                              className="w-full h-[160px] cursor-crosshair block"
                              aria-label="Signature drawing pad"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-slate-300 bg-white p-5 text-center">
                          <p className="font-serif italic text-3xl text-[#075985] min-h-[40px] break-words">
                            {form.signedName.trim() || 'Your typed signature preview'}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1 border-t border-slate-200 pt-1.5 inline-block px-6">
                            Signed electronically on {new Date().toLocaleDateString('en-US')}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Compact Review-Before-Submit Summary */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-heading">
                          <ClipboardCheck className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                          <span>Review Before Submitting</span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => goToStep(1)}
                          className="text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
                        >
                          Edit Details
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                        <div className="rounded-xl bg-[#F4F9FD] p-2.5">
                          <p className="text-slate-500">Applicant</p>
                          <p className="font-bold text-heading truncate">{form.fullName || '—'}</p>
                        </div>
                        <div className="rounded-xl bg-[#F4F9FD] p-2.5">
                          <p className="text-slate-500">Email</p>
                          <p className="font-bold text-heading truncate">{form.personalEmail || '—'}</p>
                        </div>
                        <div className="rounded-xl bg-[#F4F9FD] p-2.5">
                          <p className="text-slate-500">Position</p>
                          <p className="font-bold text-heading truncate">{positionApplied || '—'}</p>
                        </div>
                        <div className="rounded-xl bg-[#F4F9FD] p-2.5">
                          <p className="text-slate-500">Expected Salary</p>
                          <p className="font-bold text-heading truncate">
                            {form.expectedSalary
                              ? formatMoney(Number(form.expectedSalary), form.salaryCurrency)
                              : '—'}
                          </p>
                        </div>
                        <div className="rounded-xl bg-[#F4F9FD] p-2.5">
                          <p className="text-slate-500">ID Verification</p>
                          <p className="font-bold text-heading truncate">
                            {completedIdTypes.length > 0 ? completedIdTypes.join(', ') : 'Optional (can skip)'}
                          </p>
                        </div>
                        <div className="rounded-xl bg-[#F4F9FD] p-2.5">
                          <p className="text-slate-500">Files Ready</p>
                          <p className="font-bold text-heading truncate">
                            {[
                              docs.nid_front ? DOC_LABELS.nid_front : null,
                              docs.nid_back ? DOC_LABELS.nid_back : null,
                              docs.passport_photo ? DOC_LABELS.passport_photo : null,
                              docs.license_front ? DOC_LABELS.license_front : null,
                              docs.license_back ? DOC_LABELS.license_back : null,
                              docs.portrait_photo ? DOC_LABELS.portrait_photo : null,
                              docs.cv_file ? DOC_LABELS.cv_file : null,
                            ]
                              .filter(Boolean)
                              .length}{' '}
                            uploaded{(sigMode === 'draw' && hasDrawnSig) || (sigMode === 'type' && form.signedName.trim().length >= 2) ? ' + Signature' : ''}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Form Footer Controls */}
              <div className="px-4 sm:px-7 py-4 bg-[#F4F9FD] border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => goToStep(Math.max(1, step - 1))}
                  disabled={step === 1 || submitting}
                  className={`${BTN_OUTLINE} min-h-[44px]`}
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back</span>
                </button>

                <span className="text-xs font-bold text-slate-500 tabular-nums hidden sm:inline">
                  Step {step} of {STEPS.length}
                </span>

                {step < 5 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className={`${BTN_PRIMARY} min-h-[44px] px-6`}
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting || anyProcessing}
                    className={`${BTN_ACCENT} min-h-[48px] px-8 text-sm shadow-xs`}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        <span>Apply</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

          {/* Subtle contextual links for applicants & existing team members */}
          <div className="mt-8 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
            <p className="text-body text-center sm:text-left">
              <strong className="text-heading">Confidential handling:</strong> All uploaded verification documents are encrypted and restricted strictly to Floraxen Labs management.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 shrink-0 font-bold">
              <Link to="/careers" className="text-[#0284C7] hover:underline whitespace-nowrap">
                Explore Careers
              </Link>
              <Link to="/employee/login" className="text-heading hover:text-[#0284C7] whitespace-nowrap">
                Employee Login
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
