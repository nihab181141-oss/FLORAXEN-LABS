import type { Timestamp } from 'firebase/firestore';
import type { PortalCurrency } from './portal';

export type CrmLeadStage =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'proposal_sent'
  | 'negotiation'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'lost'
  | 'archived';

export const CRM_LEAD_STAGES: ReadonlyArray<{
  key: CrmLeadStage;
  label: string;
  group: 'open' | 'active' | 'closed';
  color: string;
}> = [
  { key: 'new', label: 'New', group: 'open', color: '#0284C7' },
  { key: 'contacted', label: 'Contacted', group: 'open', color: '#0EA5E9' },
  { key: 'qualified', label: 'Qualified', group: 'open', color: '#6366F1' },
  { key: 'proposal_sent', label: 'Proposal Sent', group: 'open', color: '#8B5CF6' },
  { key: 'negotiation', label: 'Negotiation', group: 'open', color: '#D97706' },
  { key: 'confirmed', label: 'Confirmed', group: 'active', color: '#059669' },
  { key: 'in_progress', label: 'In Progress', group: 'active', color: '#0369A1' },
  { key: 'completed', label: 'Completed', group: 'active', color: '#16A34A' },
  { key: 'lost', label: 'Lost', group: 'closed', color: '#DC2626' },
  { key: 'archived', label: 'Archived', group: 'closed', color: '#64748B' },
];

export const CRM_PIPELINE_OPEN_STAGES: ReadonlyArray<CrmLeadStage> = [
  'new',
  'contacted',
  'qualified',
  'proposal_sent',
  'negotiation',
];

export const CRM_STAGE_LABEL: Record<CrmLeadStage, string> = Object.fromEntries(
  CRM_LEAD_STAGES.map((s) => [s.key, s.label])
) as Record<CrmLeadStage, string>;

export type CrmLeadSource =
  | 'consultation'
  | 'contact'
  | 'free_audit'
  | 'newsletter'
  | 'manual'
  | 'referral';

export const CRM_SOURCE_LABEL: Record<CrmLeadSource, string> = {
  consultation: 'Consultation',
  contact: 'Contact Form',
  free_audit: 'Free Audit',
  newsletter: 'Newsletter',
  manual: 'Manual Entry',
  referral: 'Affiliate Referral',
};

export type CrmOwnershipMode = 'owner_managed' | 'delegated';

export type CrmLegacyCollection =
  | 'consultations'
  | 'contact_messages'
  | 'free_audits'
  | 'newsletter_subscribers';

export interface CrmLeadRecord {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  website?: string;
  country?: string;
  serviceCategory: string;
  sourceType: CrmLeadSource;
  legacyCollection?: CrmLegacyCollection;
  legacyDocId?: string;
  stage: CrmLeadStage;
  estimatedValue: number;
  currency: PortalCurrency;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  budgetText?: string;
  summary?: string;
  notes?: string;
  ownerUid: string;
  convertedClientId?: string;
  convertedProjectId?: string;
  lastContactedAt?: Timestamp | null;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type CrmMessageDirection = 'inbound' | 'outbound';
export type CrmMessageChannel = 'email' | 'note' | 'whatsapp_log';
export type CrmMessageDelivery = 'sent' | 'failed' | 'logged';

export interface CrmMessageRecord {
  id: string;
  leadId?: string;
  clientId?: string;
  recipientEmail: string;
  recipientName: string;
  direction: CrmMessageDirection;
  channel: CrmMessageChannel;
  subject: string;
  body: string;
  deliveryStatus: CrmMessageDelivery;
  smtpMessageId?: string;
  provider?: string;
  errorText?: string;
  authorUid: string;
  authorEmail: string;
  createdAt?: Timestamp | null;
}

export type CrmQuotationStatus =
  | 'draft'
  | 'sent'
  | 'viewed'
  | 'accepted'
  | 'declined'
  | 'expired';

export interface CrmQuotationItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface CrmQuotationRecord {
  id: string;
  quoteNumber: string;
  leadId?: string;
  clientId?: string;
  clientName: string;
  clientEmail: string;
  company?: string;
  title: string;
  currency: PortalCurrency;
  items: CrmQuotationItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  validUntil: string; // YYYY-MM-DD
  notes?: string;
  status: CrmQuotationStatus;
  ownerUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type CrmClientStatus = 'active' | 'paused' | 'completed' | 'archived';

export interface CrmClientRecord {
  id: string;
  leadId?: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  website?: string;
  country?: string;
  primaryService: string;
  status: CrmClientStatus;
  ownershipMode: CrmOwnershipMode;
  ownerUid: string;
  notes?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type CrmProjectStatus =
  | 'planning'
  | 'in_progress'
  | 'review'
  | 'completed'
  | 'on_hold'
  | 'cancelled';

export const CRM_PROJECT_STATUS_LABEL: Record<CrmProjectStatus, string> = {
  planning: 'Planning',
  in_progress: 'In Progress',
  review: 'Client Review',
  completed: 'Completed',
  on_hold: 'On Hold',
  cancelled: 'Cancelled',
};

export interface CrmProjectRecord {
  id: string;
  clientId: string;
  clientName: string;
  leadId?: string;
  title: string;
  serviceCategory: string;
  description?: string;
  contractValue: number;
  currency: PortalCurrency;
  status: CrmProjectStatus;
  ownershipMode: CrmOwnershipMode;
  ownerUid: string;
  delegatedEmployeeId?: string;
  delegatedEmployeeName?: string;
  delegatedTaskId?: string;
  startDate?: string;
  dueDate?: string;
  milestoneSummary?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type CrmTransactionType =
  | 'client_payment'
  | 'operating_expense'
  | 'payroll_expense'
  | 'affiliate_payout';

export type CrmTransactionStatus = 'pending' | 'cleared' | 'voided';

export interface CrmTransactionRecord {
  id: string;
  type: CrmTransactionType;
  status: CrmTransactionStatus;
  amount: number;
  currency: PortalCurrency;
  category: string;
  description: string;
  transactionDate: string; // YYYY-MM-DD
  clientId?: string;
  clientName?: string;
  projectId?: string;
  projectTitle?: string;
  paymentMethod?: string;
  reference?: string;
  sourceRefId?: string; // Deduplication key when importing cleared payroll / affiliate payout
  ownerUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type CrmFollowUpPriority = 'low' | 'medium' | 'high' | 'urgent';
export type CrmFollowUpStatus = 'open' | 'done' | 'snoozed';

export interface CrmFollowUpRecord {
  id: string;
  title: string;
  description?: string;
  linkedType: 'lead' | 'client' | 'project' | 'general';
  linkedId?: string;
  linkedName?: string;
  dueDate: string; // YYYY-MM-DD
  priority: CrmFollowUpPriority;
  status: CrmFollowUpStatus;
  ownerUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CrmNoteRecord {
  id: string;
  title: string;
  body: string;
  category: 'strategy' | 'sop' | 'client' | 'personal';
  pinned: boolean;
  ownerUid: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type CrmDateRangePreset =
  | 'today'
  | '7d'
  | '30d'
  | 'this_month'
  | 'last_month'
  | 'this_quarter'
  | 'this_year'
  | 'custom';

export interface CrmDateRange {
  preset: CrmDateRangePreset;
  customStart?: string; // YYYY-MM-DD
  customEnd?: string; // YYYY-MM-DD
}

export const CRM_SERVICE_CATEGORIES: ReadonlyArray<string> = [
  'Web Development',
  'AI Automation',
  'Voice Agents',
  'Social Media Marketing',
  'Logo & Branding',
  'Custom CRM / SaaS',
  'Consultation',
  'Other',
];

export const CRM_EXPENSE_CATEGORIES: ReadonlyArray<string> = [
  'Software & Hosting',
  'AI & API Usage',
  'Marketing & Ads',
  'Design & Assets',
  'Contractors',
  'Operations & Admin',
  'Employee Payroll',
  'Affiliate Commission Payout',
  'Taxes & Fees',
  'Other Expense',
];

export const CRM_PAYMENT_METHODS: ReadonlyArray<string> = [
  'Bank Transfer',
  'Wise',
  'Payoneer',
  'Stripe',
  'bKash',
  'Nagad',
  'Card',
  'Cash',
  'Other',
];
