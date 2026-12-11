import type { Currency } from '@/context/CurrencyContext';

export type CurrencyText = Record<Currency, string>;

export interface SimpleService {
  id: string;
  name: string;
  tagline: string;
  price: CurrencyText;
  /** "Starting from" | "Custom Quote" | undefined for a fixed range */
  qualifier?: string;
  /** Optional dedicated page placement when adding/editing cards */
  placement?: 'web-development' | 'ai-automation' | 'pricing-only';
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
    placement: 'web-development',
  },
  {
    id: 'landing-page',
    name: 'Landing Page / 1-Page Website',
    tagline: 'A fully working single-page website, live fast.',
    price: { BDT: '৳3,000 – ৳5,000', USD: '$199 – $399', EUR: '€179 – €349' },
    placement: 'web-development',
  },
  {
    id: 'website-redesign',
    name: 'Website Redesign',
    tagline: 'Modernize an existing website without starting from zero.',
    price: { BDT: '৳3,500 – ৳15,000+', USD: '$399 – $1,499+', EUR: '€349 – €1,299+' },
    qualifier: 'According to website',
    placement: 'web-development',
  },
  {
    id: 'automation-existing-website',
    name: 'Automation for Existing Website',
    tagline: 'Add AI automation and workflows to a website you already have.',
    price: { BDT: '৳5,000 – ৳15,000+', USD: '$499 – $1,499+', EUR: '€449 – €1,299+' },
    placement: 'ai-automation',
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
    placement: 'web-development',
  },
  {
    id: 'custom-ai-assistant',
    name: 'Custom AI Assistant',
    tagline: 'For personal use or business — an assistant built for your workflow.',
    price: { BDT: '৳10,000 – ৳30,000+', USD: '$799 – $2,999+', EUR: '€699 – €2,499+' },
    placement: 'ai-automation',
  },
  {
    id: 'ai-chatbot',
    name: 'AI Chatbot',
    tagline: 'A dedicated conversational AI chatbot for your website or channels.',
    price: { BDT: 'Custom Quote', USD: '$399 – $1,299+', EUR: '€349 – €1,099+' },
    qualifier: 'BDT pricing available on request',
    placement: 'ai-automation',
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

// ---- LOGO DESIGN & BRAND IDENTITY (DEDICATED SERVICE) -------------------

export interface ServicePackageTier {
  id: string;
  name: string;
  subtitle: string;
  price: CurrencyText;
  billingCycle: string;
  deliveryTime: string;
  revisions: string;
  recommended?: boolean;
  deliverables: string[];
  fileFormats?: string[];
  excludedNote?: string;
}

export const logoDesignTiers: ServicePackageTier[] = [
  {
    id: 'essential-logo',
    name: 'Essential Logo',
    subtitle: 'Focused custom mark built for new businesses launching with clarity.',
    price: { BDT: '৳8,500', USD: '$69', EUR: '€64' },
    billingCycle: 'one-time',
    deliveryTime: '4–6 business days',
    revisions: '2 structured revision rounds',
    deliverables: [
      '2 initial original logo concepts',
      'Primary logo lockup',
      'Icon / standalone symbol mark',
      'Horizontal and vertical variations',
      'Light, dark & monochrome versions',
      'Basic color hex & font pairing sheet',
    ],
    fileFormats: ['Editable SVG', 'Transparent PNG', 'High-Res JPG', 'Vector PDF'],
  },
  {
    id: 'professional-brand',
    name: 'Professional Brand',
    subtitle: 'Cohesive multi-format brand kit for growing teams across web and social.',
    price: { BDT: '৳18,500', USD: '$149', EUR: '€138' },
    billingCycle: 'one-time',
    deliveryTime: '7–10 business days',
    revisions: '4 structured revision rounds',
    recommended: true,
    deliverables: [
      '3 initial strategic logo concepts',
      'Primary logo + Secondary logo + Wordmark',
      'Icon / standalone symbol mark',
      'Horizontal and vertical variations',
      'Light, dark & monochrome versions',
      'Brand typography hierarchy & font guide',
      'Primary + secondary brand color palette',
      'Essential Brand Guideline PDF',
      'Social media profile & cover banner kit',
    ],
    fileFormats: ['Editable SVG', 'Transparent PNG', 'High-Res JPG', 'Print-Ready PDF', 'Brand Guideline PDF'],
  },
  {
    id: 'complete-brand-identity',
    name: 'Complete Brand Identity',
    subtitle: 'Full agency identity architecture built for flagship market positioning.',
    price: { BDT: '৳35,000', USD: '$279', EUR: '€259' },
    billingCycle: 'one-time',
    deliveryTime: '12–16 business days',
    revisions: '6 structured revision rounds',
    deliverables: [
      '4 bespoke logo direction concepts',
      'Primary logo, Secondary logo & Wordmark',
      'Icon / symbol & responsive micro-mark',
      'Horizontal, vertical & badge variations',
      'Light, dark & monochrome versions',
      'Full brand typography & usage system',
      'Extended brand color palette (RGB, HEX, CMYK)',
      'Comprehensive Brand Guideline PDF',
      'Full social media branding asset pack',
      'Stationery suite (business card, letterhead & email signature)',
    ],
    fileFormats: ['Editable SVG', 'Transparent PNG', 'High-Res JPG', 'Print & Vector PDF', 'Brand Guideline PDF'],
  },
];

export const LOGO_DESIGN_DELIVERABLE_OPTIONS = [
  'Primary Logo',
  'Secondary Logo',
  'Icon / Symbol Mark',
  'Wordmark',
  'Horizontal & Vertical Variations',
  'Light & Dark Versions',
  'Monochrome Versions',
  'Editable SVG Files',
  'Transparent PNG, JPG & PDF',
  'Brand Typography System',
  'Brand Color Palette',
  'Brand Guideline PDF',
  'Social Media Assets',
  'Stationery Design',
];

// ---- SOCIAL MEDIA MANAGEMENT & MARKETING (DEDICATED SERVICE) ------------

export const socialMediaTiers: ServicePackageTier[] = [
  {
    id: 'social-starter',
    name: 'Social Starter',
    subtitle: 'Consistent content publishing & visual branding to stay active and credible.',
    price: { BDT: '৳12,500/month', USD: '$99/month', EUR: '€92/month' },
    billingCycle: 'monthly',
    deliveryTime: 'Monthly ongoing cycle',
    revisions: '2 content batch revision rounds / month',
    deliverables: [
      'Management for up to 2 platforms (e.g., Facebook & Instagram)',
      'Monthly content planning & editorial calendar',
      '8 custom-designed static/carousel graphics per month',
      '2 edited short-form Reels / TikTok videos per month',
      'Brand-aligned caption writing & hashtag research',
      'Scheduled publishing & basic inbox/comment monitoring',
      'Monthly performance summary report',
    ],
    excludedNote: 'Advertising spend paid to Meta, Google, or TikTok is strictly excluded from monthly management fees.',
  },
  {
    id: 'social-growth',
    name: 'Social Growth',
    subtitle: 'Full-funnel creative production, community care & Meta/Google ad execution.',
    price: { BDT: '৳25,000/month', USD: '$199/month', EUR: '€185/month' },
    billingCycle: 'monthly',
    deliveryTime: 'Monthly ongoing cycle',
    revisions: '3 content batch revision rounds / month',
    recommended: true,
    deliverables: [
      'Management for up to 3 platforms (Facebook, Instagram & LinkedIn or TikTok)',
      'Structured social media strategy & competitor benchmark review',
      '14 custom-designed graphics & carousels per month',
      '6 edited Reels / short-form videos per month',
      'Conversion-focused caption copywriting & CTA structuring',
      'Active community management (replies & comment triage)',
      'Facebook & Instagram Ads campaign setup & ongoing optimization',
      'Bi-weekly insights & monthly performance reporting',
    ],
    excludedNote: 'Advertising spend paid directly to ad networks is strictly excluded from monthly management fees.',
  },
  {
    id: 'social-premium',
    name: 'Social Premium',
    subtitle: 'High-volume multi-platform production, cross-channel ads & executive reporting.',
    price: { BDT: '৳45,000/month', USD: '$359/month', EUR: '€333/month' },
    billingCycle: 'monthly',
    deliveryTime: 'Monthly ongoing cycle',
    revisions: 'Priority iterative revisions within monthly scope',
    deliverables: [
      'Full management across Facebook, Instagram, TikTok & LinkedIn',
      'Comprehensive quarterly & monthly social growth strategy',
      '22 custom-designed static & carousel posts per month',
      '12 edited Reels / short-form vertical videos per month',
      'Strategic copywriting, hook testing & editorial calendars',
      'Daily community management & lead routing support',
      'Facebook & Instagram Ads + Google Ads management & optimization',
      'Competitor creative analysis & weekly performance reporting',
    ],
    excludedNote: 'Paid advertising media spend is strictly excluded from monthly management fees.',
  },
];

export const SOCIAL_MEDIA_CAPABILITIES = [
  'Social media management',
  'Facebook marketing',
  'Instagram marketing',
  'TikTok marketing',
  'LinkedIn marketing',
  'Social media strategy',
  'Content planning',
  'Graphic design',
  'Reels & video editing',
  'Caption writing',
  'Community management',
  'Facebook & Instagram ads management',
  'Google Ads management',
  'Campaign optimization',
  'Performance reporting',
  'Competitor analysis',
];

// ---- WEB DEVELOPMENT 9-CATEGORY CATALOG (PRESERVES ALL EXACT PRICING) ---

export interface WebDevCategoryItem {
  id: string;
  name: string;
  summary: string;
  deliverables: string[];
  pricingNote: string;
  linkedPrice?: CurrencyText;
  linkedQualifier?: string;
}

export const webDevelopmentCategories: WebDevCategoryItem[] = [
  {
    id: 'landing-pages',
    name: 'Landing Pages',
    summary: 'High-clarity single-page websites engineered for campaigns, product launches, and fast lead capture.',
    deliverables: ['Custom responsive layout', 'Lead capture & WhatsApp hooks', 'Technical SEO basics', 'Fast Vite/modern stack'],
    linkedPrice: websiteServices[1].price,
    pricingNote: 'Fixed existing range · 1-page fast-launch build',
  },
  {
    id: 'business-websites',
    name: 'Business Websites',
    summary: 'Multi-page company websites across Starter (2–3), Professional (5–7), and Expansion (8–12) tiers.',
    deliverables: ['Multi-page architecture', 'Service & trust sections', 'Mobile optimization', 'Analytics & schema setup'],
    linkedPrice: {
      BDT: '৳5,000 – ৳20,000+',
      USD: '$499 – $1,799+',
      EUR: '€449 – €1,599+',
    },
    pricingNote: 'Starter, Professional & Expansion 3-tier plans available below',
  },
  {
    id: 'e-commerce',
    name: 'E-commerce',
    summary: 'Conversion-ready online storefronts with catalog filtering, cart flows, order alerts, and payment hooks.',
    deliverables: ['Product catalog & variants', 'Checkout & order tracking', 'WhatsApp & email order alerts', 'Admin inventory controls'],
    pricingNote: 'Custom Scoped Quote (Pricing scoped to store & payment requirements)',
  },
  {
    id: 'hotel-booking-systems',
    name: 'Hotel Booking Systems',
    summary: 'Direct reservation portals for hotels, resorts, clinics, and service properties with room/slot scheduling.',
    deliverables: ['Room & availability views', 'Direct booking forms', 'Guest notifications', 'No third-party OTA dependency'],
    pricingNote: 'Custom Scoped Quote (Pricing scoped to property & calendar requirements)',
  },
  {
    id: 'website-redesign',
    name: 'Website Redesign',
    summary: 'Modernize an outdated website without starting from zero — improving UX, speed, and mobile conversion.',
    deliverables: ['Visual & UI overhaul', 'Navigation restructuring', 'Preserves core URLs & content', 'Responsive polish'],
    linkedPrice: websiteServices[2].price,
    linkedQualifier: websiteServices[2].qualifier,
    pricingNote: 'Existing Website Redesign range',
  },
  {
    id: 'website-fixes',
    name: 'Website Fixes',
    summary: 'Diagnose and fix broken layouts, forms, speed issues, DNS/hosting errors, or get expert technical consultation.',
    deliverables: ['Bug & error resolution', 'Performance & mobile fixes', 'Domain & SSL guidance', 'Form & webhook debugging'],
    linkedPrice: websiteServices[0].price,
    pricingNote: 'Existing Website Fix / Technical Consultation range',
  },
  {
    id: 'custom-crm',
    name: 'Custom CRM',
    summary: 'A dedicated CRM built specifically around how your sales pipeline, roles, and reporting actually work.',
    deliverables: ['Custom pipeline stages', 'Lead capture & assignment', 'Team role permissions', 'Clean reporting views'],
    linkedPrice: aiSoftwareServices[0].price,
    pricingNote: 'Existing Custom CRM range',
  },
  {
    id: 'web-applications',
    name: 'Web Applications',
    summary: 'Full-stack client portals, SaaS dashboards, booking engines, and Firebase/Node-backed web platforms.',
    deliverables: ['Authenticated user portals', 'Real-time database sync', 'API & webhook integrations', 'Scalable TypeScript architecture'],
    pricingNote: 'Custom Scoped Quote (Pricing scoped to application architecture)',
  },
  {
    id: 'maintenance',
    name: 'Maintenance',
    summary: 'Ongoing updates, security checks, uptime monitoring, content adjustments, and performance care.',
    deliverables: ['Security & dependency updates', 'Uptime & backup checks', 'Minor UI/copy updates', 'Priority troubleshooting'],
    pricingNote: 'Custom Scoped Quote (Doctor Profile care available at existing ৳5,000 / $149 / €139 per month)',
  },
];

export type DoctorPortfolioOffer = typeof doctorPortfolio;

export interface PricingCatalog {
  websiteServices: SimpleService[];
  businessWebsiteTiers: BusinessWebsiteTier[];
  omnichannelSetup: SimpleService;
  omnichannelTiers: OmnichannelTier[];
  salesAutomation: SimpleService;
  fullBusinessAutomation: SimpleService;
  aiSoftwareServices: SimpleService[];
  doctorPortfolio: DoctorPortfolioOffer;
  logoDesignTiers: ServicePackageTier[];
  socialMediaTiers: ServicePackageTier[];
  webDevelopmentCategories: WebDevCategoryItem[];
  updatedBy: string;
  version: number;
  updatedAt?: unknown;
}

export const DEFAULT_PRICING_CATALOG: PricingCatalog = {
  websiteServices,
  businessWebsiteTiers,
  omnichannelSetup,
  omnichannelTiers,
  salesAutomation,
  fullBusinessAutomation,
  aiSoftwareServices,
  doctorPortfolio,
  logoDesignTiers,
  socialMediaTiers,
  webDevelopmentCategories,
  updatedBy: 'floraxenlabs@gmail.com',
  version: 1,
};


