import type { Timestamp } from 'firebase/firestore';

export type PortalCurrency = 'BDT' | 'USD' | 'EUR';

export type EmployeeStatus = 'active' | 'inactive' | 'suspended' | 'pending_auth' | 'archived';

export type EmploymentType =
  | 'Full-time'
  | 'Part-time'
  | 'Contract'
  | 'Commission-based'
  | 'Freelance'
  | 'Intern';

export type PortalServiceCategory =
  | 'Website Development'
  | 'Website Redesign'
  | 'Web Application Development'
  | 'Custom CRM'
  | 'AI Automation'
  | 'AI Assistant'
  | 'Voice Agents'
  | 'Social Media Automation'
  | 'Logo Design'
  | 'Digital Solutions'
  | 'Other Services';

export const DEFAULT_SERVICE_CATEGORIES: PortalServiceCategory[] = [
  'Website Development',
  'Website Redesign',
  'Web Application Development',
  'Custom CRM',
  'AI Automation',
  'AI Assistant',
  'Voice Agents',
  'Social Media Automation',
  'Logo Design',
  'Digital Solutions',
  'Other Services',
];

export const DEFAULT_DEPARTMENTS = [
  'Engineering',
  'AI & Automation',
  'Voice Agents',
  'Design & Branding',
  'Sales & Business Dev',
  'Operations',
  'Marketing',
  'Client Success',
];

export const DEFAULT_DESIGNATIONS = [
  'Full-Stack Developer',
  'Frontend Developer',
  'AI Automation Engineer',
  'Voice Agent Specialist',
  'UI/UX Designer',
  'Brand Designer',
  'Business Development Executive',
  'Sales Representative',
  'Project Manager',
  'Social Media Strategist',
  'Operations Coordinator',
  'Intern',
];

export const EMPLOYMENT_TYPES: EmploymentType[] = [
  'Full-time',
  'Part-time',
  'Contract',
  'Commission-based',
  'Freelance',
  'Intern',
];

export const PAYMENT_METHODS = [
  'bKash',
  'Nagad',
  'Rocket',
  'Bank Transfer',
  'Payoneer',
  'Wise',
  'Stripe',
  'Cash',
  'Other',
];

export type ProjectStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Revision Required'
  | 'Completed';

export type CommissionOverrideType = 'default' | 'percent' | 'fixed';

export type PaymentStatus = 'Unpaid' | 'Partial' | 'Paid';

export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type TaskStatus =
  | 'Assigned'
  | 'In Progress'
  | 'Under Review'
  | 'Completed'
  | 'Overdue'
  | 'Cancelled';

export type AttendanceStatus = 'Present' | 'Late' | 'Half Day' | 'Absent';

export type LeaveType = 'Annual' | 'Sick' | 'Casual' | 'Emergency' | 'Unpaid';

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export type DocumentCategory =
  | 'Policy'
  | 'Contract'
  | 'Guideline'
  | 'Training'
  | 'Offer Letter'
  | 'Other';

export type AnnouncementPriority = 'Normal' | 'Important' | 'Urgent';

export type PaymentCategory =
  | 'Salary'
  | 'Commission'
  | 'Bonus'
  | 'Advance'
  | 'Deduction'
  | 'Settlement';

export interface ProjectHistoryEntry {
  status: ProjectStatus;
  actor: string;
  role: 'admin' | 'employee';
  note: string;
  at: string; // ISO string for clean bounded array storage
}

export interface EmployeeRecord {
  id: string;
  authUid: string;
  employeeCode: string;
  fullName: string;
  role: 'employee';
  status: EmployeeStatus;
  designation: string;
  department: string;
  employmentType: EmploymentType;
  joiningDate: string;
  officialEmail: string;
  personalEmail?: string;
  phone?: string;
  whatsapp?: string;
  telegram?: string;
  facebook?: string;
  linkedin?: string;
  address?: string;
  dob?: string;
  avatarUrl?: string;
  monthlySalary: number;
  salaryCurrency: PortalCurrency;
  defaultCommissionRate: number;
  paymentMethod?: string;
  paymentDetails?: string;
  skills?: string[];
  notes?: string;
  mustChangePassword: boolean;
  createdBy: string;
  lastLoginAt?: Timestamp | null;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PortalProjectRecord {
  id: string;
  title: string;
  clientName: string;
  clientContact?: string;
  serviceCategory: string;
  description?: string;
  employeeId: string;
  employeeName: string;
  dealCurrency: PortalCurrency;
  dealAmount: number;
  commissionRate: number;
  commissionOverrideType: CommissionOverrideType;
  commissionFixedAmount: number;
  estimatedCommission: number;
  approvedCommission: number;
  paymentStatus: PaymentStatus;
  status: ProjectStatus;
  startDate?: string;
  dueDate?: string;
  completedAt?: Timestamp | null;
  submittedAt?: Timestamp | null;
  approvedAt?: Timestamp | null;
  approvedBy?: string;
  assignedBy?: string;
  rejectionReason?: string;
  adminNotes?: string;
  employeeNotes?: string;
  financialNotes?: string;
  evidenceUrls?: string[];
  history?: ProjectHistoryEntry[];
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PortalTaskRecord {
  id: string;
  title: string;
  description?: string;
  employeeId: string;
  employeeName: string;
  portalProjectId?: string;
  priority: TaskPriority;
  status: TaskStatus;
  startDate?: string;
  dueDate?: string;
  completedAt?: Timestamp | null;
  adminNotes?: string;
  employeeNotes?: string;
  evidenceUrls?: string[];
  assignedBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface SalaryRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  periodMonth: string; // YYYY-MM
  currency: PortalCurrency;
  baseSalary: number;
  commissionAmount: number;
  bonuses: number;
  deductions: number;
  advances: number;
  netPayable: number;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  paidAt?: Timestamp | null;
  paymentRef?: string;
  notes?: string;
  updatedBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CommissionRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  portalProjectId?: string;
  projectTitle?: string;
  currency: PortalCurrency;
  dealAmount?: number;
  rate?: number;
  type: 'percent' | 'fixed' | 'bonus' | 'adjustment';
  amount: number;
  status: 'Pending' | 'Approved' | 'Paid';
  notes?: string;
  createdBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PaymentRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  category: PaymentCategory;
  currency: PortalCurrency;
  amount: number;
  paymentMethod: string;
  reference?: string;
  periodMonth?: string;
  notes?: string;
  paidDate: string;
  confirmedBy: string;
  createdAt?: Timestamp | null;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  dateKey: string; // YYYY-MM-DD
  checkInAt?: Timestamp | null;
  checkOutAt?: Timestamp | null;
  totalMinutes?: number;
  status: AttendanceStatus;
  workNote?: string;
  correctedBy?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface LeaveRequestRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  daysCount: number;
  reason: string;
  status: LeaveStatus;
  adminComment?: string;
  reviewedBy?: string;
  reviewedAt?: Timestamp | null;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PortalDocumentRecord {
  id: string;
  title: string;
  category: DocumentCategory;
  visibility: 'all' | 'employee';
  employeeId?: string;
  fileUrl: string;
  storagePath?: string;
  fileType?: string;
  sizeBytes?: number;
  description?: string;
  uploadedBy: string;
  createdAt?: Timestamp | null;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  body: string;
  priority: AnnouncementPriority;
  targetAudience: 'all' | 'department';
  targetDepartment?: string;
  attachmentUrl?: string;
  published: boolean;
  createdBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PortalNotificationRecord {
  id: string;
  recipientId: string;
  recipientRole: 'admin' | 'employee';
  title: string;
  message: string;
  category: string;
  link?: string;
  isRead: boolean;
  createdBy: string;
  createdAt?: Timestamp | null;
}

export interface PortalMessageRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  senderRole: 'admin' | 'employee';
  senderId: string;
  senderName: string;
  subject?: string;
  body: string;
  isReadByAdmin: boolean;
  isReadByEmployee: boolean;
  createdAt?: Timestamp | null;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  actorEmail: string;
  actorRole: 'admin' | 'employee';
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt?: Timestamp | null;
}

export interface ExchangeRates {
  USD_TO_BDT: number;
  EUR_TO_BDT: number;
  EUR_TO_USD: number;
}

export interface SystemSettingsRecord {
  companyName: string;
  companyEmail?: string;
  companyPhone?: string;
  companyWebsite?: string;
  companyAddress?: string;
  defaultCurrency: PortalCurrency;
  exchangeRates: ExchangeRates;
  defaultCommissionRate: number;
  payrollDay: number;
  workStartTime: string;
  designations: string[];
  departments: string[];
  serviceCategories: string[];
  portalAnnouncement?: string;
  updatedBy: string;
  updatedAt?: Timestamp | null;
}

export const DEFAULT_SYSTEM_SETTINGS: Omit<SystemSettingsRecord, 'updatedBy' | 'updatedAt'> = {
  companyName: 'Floraxen Labs',
  companyEmail: 'floraxenlabs@gmail.com',
  companyPhone: '',
  companyWebsite: 'https://floraxen-labs.vercel.app',
  companyAddress: 'Dhaka, Bangladesh',
  defaultCurrency: 'USD',
  exchangeRates: {
    USD_TO_BDT: 120,
    EUR_TO_BDT: 130,
    EUR_TO_USD: 1.08,
  },
  defaultCommissionRate: 10,
  payrollDay: 5,
  workStartTime: '10:00',
  designations: DEFAULT_DESIGNATIONS,
  departments: DEFAULT_DEPARTMENTS,
  serviceCategories: DEFAULT_SERVICE_CATEGORIES,
  portalAnnouncement: '',
};
