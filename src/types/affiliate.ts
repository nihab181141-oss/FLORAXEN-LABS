import type { Timestamp } from 'firebase/firestore';

export type AffiliateCurrency = 'USD' | 'BDT' | 'EUR' | 'GBP';

export const AFFILIATE_CURRENCIES: AffiliateCurrency[] = ['USD', 'BDT', 'EUR', 'GBP'];

export type AffiliateAccountStatus = 'active' | 'suspended' | 'removed';

export type ReferralStatus = 'Pending Review' | 'Approved' | 'Rejected';

export type ReferralProjectStage =
  | 'Pending Review'
  | 'Referral Approved'
  | 'Client Contacted'
  | 'Discussion in Progress'
  | 'Quotation Sent'
  | 'Negotiation'
  | 'Project Confirmed'
  | 'Development in Progress'
  | 'Work Completed'
  | 'Rejected';

export const APPROVED_PROJECT_STAGES: ReferralProjectStage[] = [
  'Referral Approved',
  'Client Contacted',
  'Discussion in Progress',
  'Quotation Sent',
  'Negotiation',
  'Project Confirmed',
  'Development in Progress',
  'Work Completed',
];

export type CommissionPaymentStatus = 'Unpaid' | 'Processing' | 'Paid' | 'Failed';

export interface AffiliateRecord {
  id: string; // matches Firebase Auth UID
  affiliateCode: string; // e.g., FLX10428
  role: 'affiliate';
  status: AffiliateAccountStatus;
  fullName: string;
  email: string; // lowercase Gmail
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
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  lastLoginAt?: Timestamp | null;
}

export interface AffiliateReferralRecord {
  id: string;
  referralCode: string; // e.g., REF-A7K29P
  affiliateUid: string;
  affiliateCode: string;
  affiliateName: string;
  affiliateEmail: string;

  // Client & Opportunity Info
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

  // Workflow & Status
  status: ReferralStatus;
  projectStage: ReferralProjectStage;
  rejectionReason?: string;
  adminNotes?: string;
  reviewedBy?: string;
  reviewedAt?: Timestamp | null;
  completedAt?: Timestamp | null;

  // Commission snapshot (only populated atomically by Admin when Work Completed)
  commissionId?: string;
  commissionAmount?: number;
  commissionCurrency?: AffiliateCurrency;
  commissionPaymentStatus?: CommissionPaymentStatus;

  // Metadata
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AffiliateCommissionRecord {
  id: string; // deterministic: comm_${referralId} (guarantees single credit per referral!)
  transactionCode: string; // TXN-XXXXXX
  affiliateUid: string;
  affiliateCode: string;
  affiliateName: string;
  affiliateEmail: string;
  referralId: string;
  referralCode: string;
  clientName: string;
  projectDescription: string;
  amount: number;
  currency: AffiliateCurrency;
  paymentExplanation?: string;
  internalNote?: string;
  paymentStatus: CommissionPaymentStatus;
  payoutId?: string;
  creditedBy: string;
  creditedAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AffiliatePayoutRecord {
  id: string;
  payoutCode: string; // PAY-YYYYMM-XXXX
  affiliateUid: string;
  affiliateCode: string;
  affiliateName: string;
  affiliateEmail: string;
  amount: number;
  currency: AffiliateCurrency;
  paymentMethod: string; // e.g., bKash, Wise, Bank Transfer, Payoneer
  paymentAccount: string;
  monthKey: string; // YYYY-MM
  commissionIds: string[];
  transactionReference?: string;
  status: CommissionPaymentStatus;
  notes?: string;
  processedBy: string;
  paidAt?: Timestamp | null;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AffiliateNotificationRecord {
  id: string;
  recipientId: string; // 'ADMIN' or affiliateUid
  recipientRole: 'admin' | 'affiliate';
  type:
    | 'registration'
    | 'referral_submitted'
    | 'referral_approved'
    | 'referral_rejected'
    | 'project_stage'
    | 'commission_credited'
    | 'payout_updated'
    | 'system';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdBy: string;
  createdAt?: Timestamp | null;
}

export interface AffiliateEarningExample {
  projects: number;
  label: string;
  sampleCommissionUsd: number;
}

export interface AffiliateSettingsRecord {
  programName: string;
  headline: string;
  subheadline: string;
  defaultDisplayCurrency: AffiliateCurrency;
  /** Value of 1 USD in each currency */
  exchangeRates: Record<AffiliateCurrency, number>;
  earningExamples: AffiliateEarningExample[];
  defaultCommissionGuideline: string;
  payoutSchedule: string;
  minimumPayoutNote: string;
  termsText: string;
  registrationOpen: boolean;
  updatedBy: string;
  updatedAt?: Timestamp | null;
}

export const DEFAULT_AFFILIATE_SETTINGS: Omit<AffiliateSettingsRecord, 'updatedAt'> = {
  programName: 'Floraxen Labs Global Affiliate Program',
  headline: 'Bring Clients. Earn Rewards. Grow With Floraxen Labs.',
  subheadline:
    'Connect businesses with professional digital solutions and earn money for every successful project you bring to Floraxen Labs. No technical experience required. Just find opportunities, introduce clients, and let us handle the rest.',
  defaultDisplayCurrency: 'BDT',
  exchangeRates: {
    USD: 1,
    BDT: 120,
    EUR: 0.92,
    GBP: 0.79,
  },
  earningExamples: [
    { projects: 1, label: '1 Successful Project', sampleCommissionUsd: 25 },
    { projects: 3, label: '3 Successful Projects', sampleCommissionUsd: 25 },
    { projects: 5, label: '5 Successful Projects', sampleCommissionUsd: 35 },
    { projects: 10, label: '10 Successful Projects', sampleCommissionUsd: 40 },
  ],
  defaultCommissionGuideline:
    'Commissions are set individually per completed project based on business value, scope, complexity, and commercial terms. Typical partner rewards are assigned fairly once the client project is completed.',
  payoutSchedule:
    'Monthly payouts are reviewed and processed at the end of every calendar month via bKash for Bangladesh affiliates, or agreed international payout methods for overseas partners.',
  minimumPayoutNote:
    'No minimum threshold lock-in — all confirmed unpaid commissions are included in the monthly payout cycle once verified.',
  termsText: [
    '1. Registration in the Floraxen Labs Global Affiliate Program is completely free and open worldwide.',
    '2. Affiliates are independent referral partners, not employees, agents, or legal representatives of Floraxen Labs.',
    '3. Submitting a referral does not automatically guarantee a commission. Every referral is manually reviewed and verified for authenticity and uniqueness.',
    '4. Commissions are assigned by Floraxen Labs exclusively after a referred client signs, completes a project, and the administrator confirms work completion.',
    '5. Each approved referral can earn commission once. Duplicate, self-dealing, misleading, or fraudulent submissions will be rejected.',
    '6. Earnings examples on this website are illustrative only and are not guaranteed income.',
    '7. Monthly payouts are sent to the registered bKash number (or approved international payment method) after verification.',
    '8. Floraxen Labs reserves the right to suspend or remove accounts that violate these terms while preserving historical financial records.',
  ].join('\n\n'),
  registrationOpen: true,
  updatedBy: 'default',
};

export const AFFILIATE_SERVICES_LIST = [
  'Business Website Development',
  'Website Redesign & Optimization',
  'Custom Web Application / SaaS',
  'Custom CRM & ERP Systems',
  'AI Automation & Workflow Systems',
  'AI Chatbots (WhatsApp, Messenger, Web)',
  'AI Voice Agents & Receptionists',
  'Social Media Automation & Marketing',
  'Logo & Brand Identity Design',
  'Digital Business Solutions',
  'Other / Not Sure Yet',
];

export const CLIENT_TYPES_LIST = [
  'Local Businesses & Retail Shops',
  'Clinics, Hospitals & Diagnostic Centers',
  'Restaurants, Cafes & Hospitality',
  'Real Estate Agencies & Developers',
  'Startups & Tech Founders',
  'E-commerce & Online Brands',
  'Educational Institutions & Coaches',
  'Corporate Offices & SMEs',
  'International Agencies & Service Firms',
];

export const PAYOUT_METHODS = [
  'bKash',
  'Nagad',
  'Rocket',
  'Bank Transfer',
  'Wise',
  'Payoneer',
  'Other',
];
