import type { Currency } from '@/context/CurrencyContext';

export type CurrencyText = Record<Currency, string>;

export interface SimpleService {
  id: string;
  name: string;
  tagline: string;
  price: CurrencyText;
  /** "Starting from" | "Custom Quote" | undefined for a fixed range */
  qualifier?: string;
}

export interface BusinessWebsiteTier {
  id: string;
  name: string;
  pages: string;
  price: CurrencyText;
  recommended?: boolean;
}

export interface OmnichannelTier {
  id: string;
  name: string;
  price: CurrencyText;
  positioning: string;
  channelExamples: string;
  recommended?: boolean;
  compare: {
    coreAutomation: boolean;
    supportedChannels: string;
    workflowCapacity: string;
    automationDepth: string;
    customization: string;
    emailAutomation: string;
    socialAutomation: string;
    messagingAutomation: string;
    prioritySupport: boolean;
    advancedWorkflows: boolean;
    bestFor: string;
  };
}

export const SUPPORTED_CHANNELS = [
  'WhatsApp',
  'Instagram',
  'Facebook',
  'LinkedIn',
  'X / Twitter',
  'Email',
  'Facebook Messenger',
  'Website & lead channels',
];

// ---- WEBSITES ----------------------------------------------------------

export const websiteServices: SimpleService[] = [
  {
    id: 'website-fix',
    name: 'Website Fix / Technical Consultation',
    tagline: 'Diagnose and fix issues on an existing site, or get expert technical guidance.',
    price: { BDT: '৳3,000 – ৳5,500', USD: '$99 – $199', EUR: '€89 – €179' },
  },
  {
    id: 'landing-page',
    name: 'Landing Page / 1-Page Website',
    tagline: 'A fully working single-page website, live fast.',
    price: { BDT: '৳3,000 – ৳5,000', USD: '$199 – $399', EUR: '€179 – €349' },
  },
  {
    id: 'website-redesign',
    name: 'Website Redesign',
    tagline: 'Modernize an existing website without starting from zero.',
    price: { BDT: '৳3,500 – ৳15,000+', USD: '$399 – $1,499+', EUR: '€349 – €1,299+' },
    qualifier: 'According to website',
  },
  {
    id: 'automation-existing-website',
    name: 'Automation for Existing Website',
    tagline: 'Add AI automation and workflows to a website you already have.',
    price: { BDT: '৳5,000 – ৳15,000+', USD: '$499 – $1,499+', EUR: '€449 – €1,299+' },
  },
];

export const businessWebsiteTiers: BusinessWebsiteTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    pages: '2–3 Pages',
    price: { BDT: '৳5,000', USD: '$499', EUR: '€449' },
  },
  {
    id: 'professional',
    name: 'Professional',
    pages: '5–7 Pages',
    price: { BDT: '৳10,000', USD: '$799', EUR: '€699' },
    recommended: true,
  },
  {
    id: 'expansion',
    name: 'Expansion',
    pages: '8–12 Pages',
    price: { BDT: '৳15,000 – ৳20,000+', USD: '$1,299 – $1,799+', EUR: '€1,149 – €1,599+' },
  },
];

// ---- AUTOMATION ---------------------------------------------------------

export const omnichannelSetup: SimpleService = {
  id: 'omnichannel-setup',
  name: 'Omnichannel Setup Fee',
  tagline: 'One-time setup, scoped to your business and selected channels.',
  price: { BDT: '৳3,000 – ৳8,000', USD: '$199 – $699', EUR: '€179 – €599' },
  qualifier: 'According to business / channel requirements',
};

export const omnichannelTiers: OmnichannelTier[] = [
  {
    id: 'starter-essential',
    name: 'Starter — Essential',
    price: { BDT: '৳2,999/month', USD: '$49/month', EUR: '€45/month' },
    positioning: 'For businesses starting with multi-channel communication and social automation.',
    channelExamples: 'WhatsApp, Instagram, Facebook, Email, or other selected supported channels.',
    compare: {
      coreAutomation: true,
      supportedChannels: 'Selected channels',
      workflowCapacity: 'Basic',
      automationDepth: 'Basic',
      customization: 'Limited',
      emailAutomation: 'Available where applicable',
      socialAutomation: 'Selected channels',
      messagingAutomation: 'Selected channels',
      prioritySupport: false,
      advancedWorkflows: false,
      bestFor: 'Starting businesses',
    },
  },
  {
    id: 'growth-pro',
    name: 'Growth — Pro',
    price: { BDT: '৳3,699/month', USD: '$79/month', EUR: '€69/month' },
    positioning: 'For growing businesses that need stronger automation, multiple communication channels, and higher workflow capacity.',
    channelExamples: 'WhatsApp + Instagram + Facebook + Email + selected additional supported channels.',
    recommended: true,
    compare: {
      coreAutomation: true,
      supportedChannels: 'Multiple channels',
      workflowCapacity: 'Advanced',
      automationDepth: 'Advanced',
      customization: 'Extended',
      emailAutomation: 'Available',
      socialAutomation: 'Multiple channels',
      messagingAutomation: 'Multiple channels',
      prioritySupport: true,
      advancedWorkflows: true,
      bestFor: 'Growing businesses',
    },
  },
  {
    id: 'scale-elite',
    name: 'Scale — Elite',
    price: { BDT: '৳5,999/month', USD: '$129/month', EUR: '€109/month' },
    positioning: 'For businesses requiring advanced multi-channel automation, higher workflow capacity, broader channel coverage, and more complex business workflows.',
    channelExamples: 'WhatsApp + Instagram + Facebook + LinkedIn + X/Twitter + Email + additional supported channels, depending on project requirements and platform availability.',
    compare: {
      coreAutomation: true,
      supportedChannels: 'Broad multi-channel coverage',
      workflowCapacity: 'Highest',
      automationDepth: 'Premium',
      customization: 'Advanced',
      emailAutomation: 'Available',
      socialAutomation: 'Broad coverage',
      messagingAutomation: 'Broad coverage',
      prioritySupport: true,
      advancedWorkflows: true,
      bestFor: 'Scaling businesses',
    },
  },
];

export const salesAutomation: SimpleService = {
  id: 'sales-automation',
  name: 'Sales Automation',
  tagline: 'AI-powered messaging and lead outreach across multiple platforms — 3-month engagement.',
  price: { BDT: '৳5,000 – ৳15,000+', USD: '$499 – $1,499+', EUR: '€449 – €1,299+' },
};

export const fullBusinessAutomation: SimpleService = {
  id: 'full-business-automation',
  name: 'Full Business Automation',
  tagline: 'Turn a one-person business into a fully operational AI-powered business with AI employees.',
  price: { BDT: '৳20,000 – ৳30,000+', USD: '$1,999 – $4,999+', EUR: '€1,799 – €4,299+' },
};

// ---- AI & SOFTWARE -------------------------------------------------------

export const aiSoftwareServices: SimpleService[] = [
  {
    id: 'custom-crm',
    name: 'Custom CRM',
    tagline: 'A CRM built around how your business actually works.',
    price: { BDT: '৳15,000 – ৳40,000+', USD: '$1,499 – $4,999+', EUR: '€1,299 – €4,299+' },
  },
  {
    id: 'custom-ai-assistant',
    name: 'Custom AI Assistant',
    tagline: 'For personal use or business — an assistant built for your workflow.',
    price: { BDT: '৳10,000 – ৳30,000+', USD: '$799 – $2,999+', EUR: '€699 – €2,499+' },
  },
  {
    id: 'ai-chatbot',
    name: 'AI Chatbot',
    tagline: 'A dedicated conversational AI chatbot for your website or channels.',
    price: { BDT: 'Custom Quote', USD: '$399 – $1,299+', EUR: '€349 – €1,099+' },
    qualifier: 'BDT pricing available on request',
  },
];

// ---- DOCTOR PORTFOLIO -----------------------------------------------------

export const doctorPortfolio = {
  id: 'doctor-portfolio',
  name: 'Doctor Portfolio / Digital Doctor Profile',
  tagline: 'Your Professional Identity. One Digital Profile.',
  standard: { BDT: '৳15,000', USD: '$1,000', EUR: '€950' } as CurrencyText,
  offer: { BDT: '৳10,000', USD: '$699', EUR: '€649' } as CurrencyText,
  offerQualifier: 'one-time',
  monthly: { BDT: '৳5,000/month', USD: '$149/month', EUR: '€139/month' } as CurrencyText,
  offerLabel: {
    BDT: 'EXCLUSIVE LAUNCH OFFER · SAVE 33%',
    USD: 'EXCLUSIVE LAUNCH OFFER · SAVE 30%',
    EUR: 'EXCLUSIVE LAUNCH OFFER · SAVE 32%',
  } as CurrencyText,
  features: [
    'Doctor Profile & Professional Bio',
    'Qualifications & Degrees',
    'Experience',
    'Achievements & Certifications',
    'Professional Memberships',
    'Research & Publications',
    'Areas of Expertise',
    'Hospital / Clinic Information',
    'Multiple Chamber Details',
    'Interactive Map & Directions',
    'Appointment Booking',
    'Phone / WhatsApp / Email Contact',
    'Professional Social Links',
    'Professional Gallery',
    'Sponsored / Featured Partner Section',
    'SEO-Ready Professional Profile',
    'Mobile-Responsive Design',
    'Custom Professional Profile URL',
    'Ongoing Platform Maintenance',
  ],
};
