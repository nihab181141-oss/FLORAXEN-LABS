import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, OperationType, handleFirestoreError } from '@/lib/firebase';
import {
  DEFAULT_PRICING_CATALOG,
  type BusinessWebsiteTier,
  type CurrencyText,
  type OmnichannelTier,
  type PricingCatalog,
  type ServicePackageTier,
  type SimpleService,
  type WebDevCategoryItem,
} from '@/data/pricingData';
import { logAdminAction } from '@/lib/cmsService';
import { sanitizeText } from '@/lib/sanitize';

export const PRICING_DOC_PATH = 'cms_pricing/catalog';

function getCurrentAdminEmail(): string {
  const email = auth?.currentUser?.email?.trim().toLowerCase();
  if (!email) {
    throw new Error('Administrator authentication is required.');
  }
  return email;
}

function makeSlugId(raw: string | undefined, fallbackPrefix: string, index: number): string {
  const cleaned = (raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9_\-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `${fallbackPrefix}-${index + 1}`;
}

function sanitizeCurrencyText(input: Partial<CurrencyText> | undefined, fallback: CurrencyText): CurrencyText {
  return {
    BDT: sanitizeText(input?.BDT ?? fallback.BDT, 80) || fallback.BDT,
    USD: sanitizeText(input?.USD ?? fallback.USD, 80) || fallback.USD,
    EUR: sanitizeText(input?.EUR ?? fallback.EUR, 80) || fallback.EUR,
  };
}

function sanitizeSimpleService(
  item: Partial<SimpleService> | undefined,
  fallback: SimpleService,
  index: number
): SimpleService {
  const placement =
    item?.placement === 'web-development' || item?.placement === 'ai-automation' || item?.placement === 'pricing-only'
      ? item.placement
      : fallback.placement;

  const out: SimpleService = {
    id: makeSlugId(item?.id || item?.name, 'service', index),
    name: sanitizeText(item?.name ?? fallback.name, 140) || fallback.name,
    tagline: sanitizeText(item?.tagline ?? fallback.tagline, 320) || '',
    price: sanitizeCurrencyText(item?.price, fallback.price),
  };

  const q = sanitizeText(item?.qualifier ?? fallback.qualifier ?? '', 140);
  if (q) out.qualifier = q;
  if (placement) out.placement = placement;
  return out;
}

function sanitizeBusinessTier(
  tier: Partial<BusinessWebsiteTier> | undefined,
  fallback: BusinessWebsiteTier,
  index: number
): BusinessWebsiteTier {
  return {
    id: makeSlugId(tier?.id || tier?.name, 'web-tier', index),
    name: sanitizeText(tier?.name ?? fallback.name, 100) || fallback.name,
    pages: sanitizeText(tier?.pages ?? fallback.pages, 80) || 'Custom Scope',
    price: sanitizeCurrencyText(tier?.price, fallback.price),
    recommended: Boolean(tier?.recommended),
  };
}

function sanitizeOmnichannelTier(
  tier: Partial<OmnichannelTier> | undefined,
  fallback: OmnichannelTier,
  index: number
): OmnichannelTier {
  const c = tier?.compare || fallback.compare;
  return {
    id: makeSlugId(tier?.id || tier?.name, 'omni-tier', index),
    name: sanitizeText(tier?.name ?? fallback.name, 100) || fallback.name,
    price: sanitizeCurrencyText(tier?.price, fallback.price),
    positioning: sanitizeText(tier?.positioning ?? fallback.positioning, 320),
    channelExamples: sanitizeText(tier?.channelExamples ?? fallback.channelExamples, 320),
    recommended: Boolean(tier?.recommended),
    compare: {
      coreAutomation: Boolean(c?.coreAutomation ?? true),
      supportedChannels: sanitizeText(c?.supportedChannels ?? fallback.compare.supportedChannels, 120),
      workflowCapacity: sanitizeText(c?.workflowCapacity ?? fallback.compare.workflowCapacity, 80),
      automationDepth: sanitizeText(c?.automationDepth ?? fallback.compare.automationDepth, 80),
      customization: sanitizeText(c?.customization ?? fallback.compare.customization, 80),
      emailAutomation: sanitizeText(c?.emailAutomation ?? fallback.compare.emailAutomation, 80),
      socialAutomation: sanitizeText(c?.socialAutomation ?? fallback.compare.socialAutomation, 80),
      messagingAutomation: sanitizeText(c?.messagingAutomation ?? fallback.compare.messagingAutomation, 80),
      prioritySupport: Boolean(c?.prioritySupport),
      advancedWorkflows: Boolean(c?.advancedWorkflows),
      bestFor: sanitizeText(c?.bestFor ?? fallback.compare.bestFor, 120),
    },
  };
}

function sanitizeServicePackageTier(
  tier: Partial<ServicePackageTier> | undefined,
  fallback: ServicePackageTier,
  index: number
): ServicePackageTier {
  const deliverables = (Array.isArray(tier?.deliverables) ? tier!.deliverables : fallback.deliverables)
    .map((d) => sanitizeText(String(d), 220))
    .filter(Boolean)
    .slice(0, 20);

  const fileFormats = (Array.isArray(tier?.fileFormats) ? tier!.fileFormats : fallback.fileFormats || [])
    .map((f) => sanitizeText(String(f), 80))
    .filter(Boolean)
    .slice(0, 12);

  const out: ServicePackageTier = {
    id: makeSlugId(tier?.id || tier?.name, 'pkg-tier', index),
    name: sanitizeText(tier?.name ?? fallback.name, 100) || fallback.name,
    subtitle: sanitizeText(tier?.subtitle ?? fallback.subtitle, 260),
    price: sanitizeCurrencyText(tier?.price, fallback.price),
    billingCycle: sanitizeText(tier?.billingCycle ?? fallback.billingCycle, 40) || 'one-time',
    deliveryTime: sanitizeText(tier?.deliveryTime ?? fallback.deliveryTime, 80) || 'Flexible',
    revisions: sanitizeText(tier?.revisions ?? fallback.revisions, 120) || 'Structured revisions',
    recommended: Boolean(tier?.recommended),
    deliverables,
  };

  if (fileFormats.length > 0) out.fileFormats = fileFormats;
  const excl = sanitizeText(tier?.excludedNote ?? fallback.excludedNote ?? '', 260);
  if (excl) out.excludedNote = excl;
  return out;
}

function sanitizeWebCategory(
  cat: Partial<WebDevCategoryItem> | undefined,
  fallback: WebDevCategoryItem,
  index: number
): WebDevCategoryItem {
  const deliverables = (Array.isArray(cat?.deliverables) ? cat!.deliverables : fallback.deliverables)
    .map((d) => sanitizeText(String(d), 160))
    .filter(Boolean)
    .slice(0, 12);

  const out: WebDevCategoryItem = {
    id: makeSlugId(cat?.id || cat?.name, 'web-cat', index),
    name: sanitizeText(cat?.name ?? fallback.name, 100) || fallback.name,
    summary: sanitizeText(cat?.summary ?? fallback.summary, 320),
    deliverables,
    pricingNote: sanitizeText(cat?.pricingNote ?? fallback.pricingNote, 200),
  };

  if (cat?.linkedPrice && (cat.linkedPrice.BDT || cat.linkedPrice.USD || cat.linkedPrice.EUR)) {
    out.linkedPrice = sanitizeCurrencyText(cat.linkedPrice, {
      BDT: cat.linkedPrice.BDT || 'Custom Quote',
      USD: cat.linkedPrice.USD || 'Custom Quote',
      EUR: cat.linkedPrice.EUR || 'Custom Quote',
    });
  }
  const q = sanitizeText(cat?.linkedQualifier ?? '', 120);
  if (q) out.linkedQualifier = q;
  return out;
}

export function normalizePricingCatalog(raw: Partial<PricingCatalog> | undefined): PricingCatalog {
  const d = DEFAULT_PRICING_CATALOG;

  const mapSimpleList = (arr: SimpleService[] | undefined, def: SimpleService[], max: number) =>
    Array.isArray(arr) && arr.length > 0
      ? arr.slice(0, max).map((item, idx) => sanitizeSimpleService(item, def[idx] || def[0], idx))
      : def;

  const doctorRaw = raw?.doctorPortfolio;
  const doctorFeatures = (
    Array.isArray(doctorRaw?.features) && doctorRaw.features.length > 0
      ? doctorRaw.features
      : d.doctorPortfolio.features
  )
    .map((f) => sanitizeText(String(f), 140))
    .filter(Boolean)
    .slice(0, 30);

  return {
    websiteServices: mapSimpleList(raw?.websiteServices, d.websiteServices, 30),
    businessWebsiteTiers:
      Array.isArray(raw?.businessWebsiteTiers) && raw.businessWebsiteTiers.length > 0
        ? raw.businessWebsiteTiers
            .slice(0, 12)
            .map((t, idx) => sanitizeBusinessTier(t, d.businessWebsiteTiers[idx] || d.businessWebsiteTiers[0], idx))
        : d.businessWebsiteTiers,
    omnichannelSetup: sanitizeSimpleService(raw?.omnichannelSetup, d.omnichannelSetup, 0),
    omnichannelTiers:
      Array.isArray(raw?.omnichannelTiers) && raw.omnichannelTiers.length > 0
        ? raw.omnichannelTiers
            .slice(0, 12)
            .map((t, idx) => sanitizeOmnichannelTier(t, d.omnichannelTiers[idx] || d.omnichannelTiers[0], idx))
        : d.omnichannelTiers,
    salesAutomation: sanitizeSimpleService(raw?.salesAutomation, d.salesAutomation, 0),
    fullBusinessAutomation: sanitizeSimpleService(raw?.fullBusinessAutomation, d.fullBusinessAutomation, 0),
    aiSoftwareServices: mapSimpleList(raw?.aiSoftwareServices, d.aiSoftwareServices, 30),
    doctorPortfolio: {
      id: makeSlugId(doctorRaw?.id, 'doctor-portfolio', 0),
      name: sanitizeText(doctorRaw?.name ?? d.doctorPortfolio.name, 140) || d.doctorPortfolio.name,
      tagline: sanitizeText(doctorRaw?.tagline ?? d.doctorPortfolio.tagline, 240),
      standard: sanitizeCurrencyText(doctorRaw?.standard, d.doctorPortfolio.standard),
      offer: sanitizeCurrencyText(doctorRaw?.offer, d.doctorPortfolio.offer),
      offerQualifier: sanitizeText(doctorRaw?.offerQualifier ?? d.doctorPortfolio.offerQualifier, 60) || 'one-time',
      monthly: sanitizeCurrencyText(doctorRaw?.monthly, d.doctorPortfolio.monthly),
      offerLabel: sanitizeCurrencyText(doctorRaw?.offerLabel, d.doctorPortfolio.offerLabel),
      features: doctorFeatures,
    },
    logoDesignTiers:
      Array.isArray(raw?.logoDesignTiers) && raw.logoDesignTiers.length > 0
        ? raw.logoDesignTiers
            .slice(0, 12)
            .map((t, idx) => sanitizeServicePackageTier(t, d.logoDesignTiers[idx] || d.logoDesignTiers[0], idx))
        : d.logoDesignTiers,
    socialMediaTiers:
      Array.isArray(raw?.socialMediaTiers) && raw.socialMediaTiers.length > 0
        ? raw.socialMediaTiers
            .slice(0, 12)
            .map((t, idx) => sanitizeServicePackageTier(t, d.socialMediaTiers[idx] || d.socialMediaTiers[0], idx))
        : d.socialMediaTiers,
    webDevelopmentCategories:
      Array.isArray(raw?.webDevelopmentCategories) && raw.webDevelopmentCategories.length > 0
        ? raw.webDevelopmentCategories
            .slice(0, 24)
            .map((c, idx) => sanitizeWebCategory(c, d.webDevelopmentCategories[idx] || d.webDevelopmentCategories[0], idx))
        : d.webDevelopmentCategories,
    updatedBy: typeof raw?.updatedBy === 'string' ? raw.updatedBy : d.updatedBy,
    version: typeof raw?.version === 'number' && raw.version >= 1 ? Math.floor(raw.version) : 1,
    updatedAt: raw?.updatedAt,
  };
}

export function subscribePricingCatalog(onCatalog: (catalog: PricingCatalog) => void): Unsubscribe {
  if (!db) {
    onCatalog(DEFAULT_PRICING_CATALOG);
    return () => {};
  }

  return onSnapshot(
    doc(db, 'cms_pricing', 'catalog'),
    (snap) => {
      if (!snap.exists()) {
        onCatalog(DEFAULT_PRICING_CATALOG);
        return;
      }
      onCatalog(normalizePricingCatalog(snap.data() as Partial<PricingCatalog>));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, PRICING_DOC_PATH);
      } catch {
        // Fallback already rendered via default pricing
      }
    }
  );
}

export async function savePricingCatalog(catalog: PricingCatalog, summaryNote?: string): Promise<number> {
  if (!db) {
    throw new Error('Firestore is not initialized.');
  }
  const adminEmail = getCurrentAdminEmail();
  const ref = doc(db, 'cms_pricing', 'catalog');

  const normalized = normalizePricingCatalog(catalog);
  let currentVersion = Number(normalized.version || 0);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const existingVer = Number(existingSnap.data()?.version || 1);
      currentVersion = Math.max(currentVersion, existingVer);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, PRICING_DOC_PATH);
  }

  const nextVersion = currentVersion + 1;
  const { updatedAt: _omitUpdatedAt, ...catalogWithoutTimestamp } = normalized;

  try {
    await setDoc(ref, {
      ...catalogWithoutTimestamp,
      updatedBy: adminEmail,
      version: nextVersion,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PRICING_DOC_PATH);
  }

  await logAdminAction(
    'update_pricing',
    'catalog',
    summaryNote || `Published live pricing update v${nextVersion} across website pages`
  );

  return nextVersion;
}
