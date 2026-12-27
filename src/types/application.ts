import type { Timestamp } from 'firebase/firestore';
import type { EmploymentType, PortalCurrency } from './portal';

export type ApplicationStatus = 'Pending' | 'Under Review' | 'Accepted' | 'Rejected';

export type IdDocumentType = 'NID' | 'Passport' | 'Driving License';

export type WorkSetup = 'Remote' | 'Hybrid' | 'On-site';

export type ApplicationDocKey =
  | 'id_front'
  | 'id_back'
  | 'nid_front'
  | 'nid_back'
  | 'passport_photo'
  | 'license_front'
  | 'license_back'
  | 'portrait_photo'
  | 'signature'
  | 'cv_file';

export interface ApplicationDocumentRecord {
  docKey: ApplicationDocKey;
  appId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  createdAt?: Timestamp | null;
}

export interface UploadedDraftDoc {
  docKey: ApplicationDocKey;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
}

export interface JobApplicationRecord {
  id: string;
  trackingCode: string;
  status: ApplicationStatus;

  // Step 1: Personal & Contact
  fullName: string;
  firstName: string;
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

  // Step 2: Position, Availability & Compensation
  positionApplied: string;
  department?: string;
  employmentType: EmploymentType;
  expectedSalary: number;
  salaryCurrency: PortalCurrency;
  earliestStartDate?: string;
  availabilitySchedule?: string;
  timezone?: string;
  workSetup: WorkSetup;

  // Step 3: Experience, Education & Portfolio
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

  // Step 4: Emergency Contact & Payment
  emergencyName?: string;
  emergencyRelation?: string;
  emergencyPhone?: string;
  emergencyAddress?: string;
  paymentMethod?: string;
  accountHolderName?: string;
  accountNumber?: string;
  bankBranchRouting?: string;

  // Step 5: Identity & Declaration (all optional — recommended for faster management review)
  idType?: IdDocumentType;
  idNumber?: string;
  idTypes?: IdDocumentType[];
  nidNumber?: string;
  passportNumber?: string;
  licenseNumber?: string;
  docKeys: ApplicationDocKey[];
  declarationAccepted: boolean;
  signedName?: string;
  signedDate: string;

  // Admin Review Metadata
  adminNotes?: string;
  rejectionReason?: string;
  decisionMessage?: string;
  reviewedBy?: string;
  reviewedAt?: Timestamp | null;
  createdEmployeeId?: string;
  createdEmployeeCode?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ApplicationStatusRecord {
  trackingCode: string;
  appId: string;
  firstName: string;
  positionApplied: string;
  status: ApplicationStatus;
  decisionMessage?: string;
  employeeCode?: string;
  submittedAt?: Timestamp | null;
  reviewedAt?: Timestamp | null;
}

export interface ApplicationEmailStatusRecord {
  emailHash: string;
  appId: string;
  trackingCode: string;
  positionApplied: string;
  status: ApplicationStatus;
  submittedAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export const ID_DOCUMENT_TYPES: IdDocumentType[] = ['NID', 'Passport', 'Driving License'];

export const WORK_SETUP_OPTIONS: WorkSetup[] = ['Remote', 'Hybrid', 'On-site'];

export const GENDER_OPTIONS = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];

export const MARITAL_STATUS_OPTIONS = ['Single', 'Married', 'Divorced', 'Widowed', 'Prefer not to say'];

export const BLOOD_GROUP_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const REJECTION_REASON_PRESETS = [
  {
    label: 'Position filled',
    reason: 'Position filled',
    template:
      'Thank you sincerely for taking the time to apply for the {position} role at Floraxen Labs. After reviewing your application, we have moved forward with another candidate as this position has now been filled. We truly appreciate your interest in our team and will keep your profile on file for future openings.',
  },
  {
    label: 'Experience mismatch',
    reason: 'Experience requirements not yet met',
    template:
      'Thank you for applying to join Floraxen Labs as a {position}. Our team carefully reviewed your background and portfolio. While we appreciate your strengths, we are currently seeking a candidate with closer alignment to the specific experience required for this opening. You are warmly encouraged to apply again as your experience grows.',
  },
  {
    label: 'Portfolio / skills alignment',
    reason: 'Portfolio or skill set alignment',
    template:
      'Thank you for submitting your application for the {position} position at Floraxen Labs. At this stage, we have selected applicants whose recent work more closely matches our current project pipeline. We value the effort you invested in applying and wish you the very best in your next endeavor.',
  },
  {
    label: 'Identity verification issue',
    reason: 'Incomplete or unclear identity verification',
    template:
      'Thank you for applying for the {position} role at Floraxen Labs. Unfortunately, we were unable to complete identity verification based on the submitted documents. Because clear, valid documentation is required for onboarding, we cannot proceed with this application at this time. Please feel free to contact us if you would like to resubmit.',
  },
  {
    label: 'Custom message',
    reason: 'Application not selected',
    template:
      'Thank you for your interest in joining Floraxen Labs as a {position}. After careful consideration, we are unable to move forward with your application at this time. We appreciate your time and wish you continued success in your career.',
  },
];

export const DOC_LABELS: Record<ApplicationDocKey, string> = {
  id_front: 'ID Front / Bio Page',
  id_back: 'ID Back Side',
  nid_front: 'NID Front Side',
  nid_back: 'NID Back Side',
  passport_photo: 'Passport Bio Page',
  license_front: 'Driving License Front',
  license_back: 'Driving License Back',
  portrait_photo: 'Portrait Photo',
  signature: 'Digital Signature',
  cv_file: 'CV / Resume',
};
