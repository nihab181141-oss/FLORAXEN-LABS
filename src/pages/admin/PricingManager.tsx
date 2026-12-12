import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Bot,
  Check,
  DollarSign,
  ExternalLink,
  Globe,
  Loader2,
  Megaphone,
  PenTool,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Stethoscope,
  Trash2,
} from 'lucide-react';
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
import { usePricingState } from '@/context/PricingContext';
import { savePricingCatalog } from '@/lib/pricingService';
import { cn } from '@/lib/utils';

type PricingTab = 'ai-automation' | 'web-development' | 'logo-branding' | 'social-media';

const TABS: {
  id: PricingTab;
  label: string;
  liveRoute: string;
  desc: string;
  icon: typeof Bot;
}[] = [
  {
    id: 'ai-automation',
    label: 'Home & AI Automation',
    liveRoute: '/ai-automation',
    desc: 'Updates Home Pricing, /ai-automation, Feature Comparison, and /pricing',
    icon: Bot,
  },
  {
    id: 'web-development',
    label: 'Web Development & Doctor',
    liveRoute: '/web-development',
    desc: 'Updates /web-development, Business Website tiers, CRM, Doctor Offer & /pricing',
    icon: Globe,
  },
  {
    id: 'logo-branding',
    label: 'Logo & Brand Identity',
    liveRoute: '/logo-branding',
    desc: 'Updates /logo-branding, Brand Brief Form, and /pricing',
    icon: PenTool,
  },
  {
    id: 'social-media',
    label: 'Social Media Marketing',
    liveRoute: '/social-media',
    desc: 'Updates /social-media, Social Retainer Form, and /pricing',
    icon: Megaphone,
  },
];

const inputCls =
  'w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-[#F4F9FD] text-xs sm:text-sm text-heading outline-none focus:ring-2 focus:ring-[#0284C7] focus:bg-white transition-all';

function CurrencyPriceInputs({
  value,
  onChange,
  label = 'Market Prices (BDT / USD / EUR)',
}: {
  value: CurrencyText;
  onChange: (next: CurrencyText) => void;
  label?: string;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-bold text-heading">{label}</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">BDT (৳)</label>
          <input
            type="text"
            value={value.BDT}
            onChange={(e) => onChange({ ...value, BDT: e.target.value })}
            placeholder="e.g., ৳10,000 or ৳2,999/month"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">USD ($)</label>
          <input
            type="text"
            value={value.USD}
            onChange={(e) => onChange({ ...value, USD: e.target.value })}
            placeholder="e.g., $149 or $49/month"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-slate-500 mb-1">EUR (€)</label>
          <input
            type="text"
            value={value.EUR}
            onChange={(e) => onChange({ ...value, EUR: e.target.value })}
            placeholder="e.g., €138 or €45/month"
            className={inputCls}
          />
        </div>
      </div>
    </div>
  );
}

export default function PricingManager() {
  const { pricing, pricingLoaded } = usePricingState();
  const [draft, setDraft] = useState<PricingCatalog>(pricing);
  const [activeTab, setActiveTab] = useState<PricingTab>('ai-automation');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [error, setError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!dirty) {
      setDraft(pricing);
    }
  }, [pricing, dirty]);

  const updateDraft = (updater: (prev: PricingCatalog) => PricingCatalog) => {
    setDirty(true);
    setDraft((prev) => updater(prev));
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      const ver = await savePricingCatalog(draft);
      setDirty(false);
      setSavedNotice(`All pricing updates published live (v${ver}) across Home, /pricing, and all service pages.`);
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setSavedNotice('');
        noticeTimerRef.current = null;
      }, 4500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save pricing updates.');
    } finally {
      setSaving(false);
    }
  };

  const handleRevertLocal = () => {
    setDraft(pricing);
    setDirty(false);
    setError('');
  };

  const handleResetToDefaults = async () => {
    setConfirmReset(false);
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      const nextDefault: PricingCatalog = {
        ...DEFAULT_PRICING_CATALOG,
        version: Math.max(1, draft.version || 1),
      };
      const ver = await savePricingCatalog(nextDefault, 'Reset pricing catalog to built-in Floraxen Labs defaults');
      setDraft({ ...nextDefault, version: ver });
      setDirty(false);
      setSavedNotice(`Restored original Floraxen Labs pricing catalog (v${ver}).`);
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        setSavedNotice('');
        noticeTimerRef.current = null;
      }, 4500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset pricing defaults.');
    } finally {
      setSaving(false);
    }
  };

  /* Helpers to edit arrays cleanly */
  const updateWebsiteService = (index: number, patch: Partial<SimpleService>) => {
    updateDraft((prev) => {
      const next = [...prev.websiteServices];
      next[index] = { ...next[index], ...patch };
      return { ...prev, websiteServices: next };
    });
  };

  const addWebsiteService = (placement: SimpleService['placement']) => {
    updateDraft((prev) => ({
      ...prev,
      websiteServices: [
        ...prev.websiteServices,
        {
          id: `custom-web-${Date.now().toString(36)}`,
          name: 'New Web Service Package',
          tagline: 'Describe what this custom web package includes.',
          price: { BDT: '৳8,000', USD: '$299', EUR: '€269' },
          qualifier: 'Custom scope',
          placement,
        },
      ],
    }));
  };

  const removeWebsiteService = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      websiteServices: prev.websiteServices.filter((_, i) => i !== index),
    }));
  };

  const updateAiService = (index: number, patch: Partial<SimpleService>) => {
    updateDraft((prev) => {
      const next = [...prev.aiSoftwareServices];
      next[index] = { ...next[index], ...patch };
      return { ...prev, aiSoftwareServices: next };
    });
  };

  const addAiService = (placement: SimpleService['placement'] = 'ai-automation') => {
    updateDraft((prev) => ({
      ...prev,
      aiSoftwareServices: [
        ...prev.aiSoftwareServices,
        {
          id: `custom-ai-${Date.now().toString(36)}`,
          name: 'New AI / Software System',
          tagline: 'Custom AI workflow or automation solution tailored to client operations.',
          price: { BDT: '৳12,000+', USD: '$599+', EUR: '€549+' },
          placement,
        },
      ],
    }));
  };

  const removeAiService = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      aiSoftwareServices: prev.aiSoftwareServices.filter((_, i) => i !== index),
    }));
  };

  const updateBusinessTier = (index: number, patch: Partial<BusinessWebsiteTier>) => {
    updateDraft((prev) => {
      const next = [...prev.businessWebsiteTiers];
      next[index] = { ...next[index], ...patch };
      return { ...prev, businessWebsiteTiers: next };
    });
  };

  const addBusinessTier = () => {
    updateDraft((prev) => ({
      ...prev,
      businessWebsiteTiers: [
        ...prev.businessWebsiteTiers,
        {
          id: `web-tier-${Date.now().toString(36)}`,
          name: 'Enterprise Site',
          pages: '12+ Pages',
          price: { BDT: '৳25,000+', USD: '$2,199+', EUR: '€1,999+' },
          recommended: false,
        },
      ],
    }));
  };

  const removeBusinessTier = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      businessWebsiteTiers: prev.businessWebsiteTiers.filter((_, i) => i !== index),
    }));
  };

  const updateOmnichannelTier = (index: number, patch: Partial<OmnichannelTier>) => {
    updateDraft((prev) => {
      const next = [...prev.omnichannelTiers];
      next[index] = { ...next[index], ...patch };
      return { ...prev, omnichannelTiers: next };
    });
  };

  const addOmnichannelTier = () => {
    updateDraft((prev) => ({
      ...prev,
      omnichannelTiers: [
        ...prev.omnichannelTiers,
        {
          id: `omni-tier-${Date.now().toString(36)}`,
          name: 'Enterprise — Custom',
          price: { BDT: '৳9,999/month', USD: '$249/month', EUR: '€229/month' },
          positioning: 'Dedicated high-volume omnichannel workflows and custom API bridges.',
          channelExamples: 'WhatsApp + IG + Facebook + LinkedIn + Email + Custom Webhooks',
          recommended: false,
          compare: {
            coreAutomation: true,
            supportedChannels: 'All channels + Webhooks',
            workflowCapacity: 'Unlimited scope',
            automationDepth: 'Custom AI',
            customization: 'Full bespoke',
            emailAutomation: 'Available',
            socialAutomation: 'All supported channels',
            messagingAutomation: 'All supported channels',
            prioritySupport: true,
            advancedWorkflows: true,
            bestFor: 'High-volume enterprises',
          },
        },
      ],
    }));
  };

  const removeOmnichannelTier = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      omnichannelTiers: prev.omnichannelTiers.filter((_, i) => i !== index),
    }));
  };

  const updatePackageTier = (
    key: 'logoDesignTiers' | 'socialMediaTiers',
    index: number,
    patch: Partial<ServicePackageTier>
  ) => {
    updateDraft((prev) => {
      const next = [...prev[key]];
      next[index] = { ...next[index], ...patch };
      return { ...prev, [key]: next };
    });
  };

  const addPackageTier = (key: 'logoDesignTiers' | 'socialMediaTiers') => {
    const isSocial = key === 'socialMediaTiers';
    updateDraft((prev) => ({
      ...prev,
      [key]: [
        ...prev[key],
        isSocial
          ? {
              id: `social-tier-${Date.now().toString(36)}`,
              name: 'Custom Social Retainer',
              subtitle: 'Tailored content volume & paid campaign management for multi-brand teams.',
              price: { BDT: '৳60,000/month', USD: '$479/month', EUR: '€439/month' },
              billingCycle: 'monthly',
              deliveryTime: 'Monthly ongoing cycle',
              revisions: 'Priority weekly revisions',
              recommended: false,
              deliverables: [
                'Multi-platform full management',
                'Custom monthly graphic & Reels cadence',
                'Meta & Google Ads optimization',
                'Weekly performance reporting',
              ],
              excludedNote: 'Paid advertising media spend is strictly excluded from monthly management fees.',
            }
          : {
              id: `logo-tier-${Date.now().toString(36)}`,
              name: 'Enterprise Brand Suite',
              subtitle: 'Comprehensive multi-brand identity kit, guidelines, and launch collateral.',
              price: { BDT: '৳49,000', USD: '$389', EUR: '€359' },
              billingCycle: 'one-time',
              deliveryTime: '14–18 business days',
              revisions: '6 structured revision rounds',
              recommended: false,
              deliverables: [
                '5 bespoke logo concepts',
                'Primary, Secondary & Wordmark lockups',
                'Light, dark & monochrome variations',
                'Comprehensive Brand Guideline PDF',
                'Social media & stationery rollout pack',
              ],
              fileFormats: ['Editable SVG', 'Transparent PNG', 'High-Res JPG', 'Print PDF', 'Brand Guideline PDF'],
            },
      ],
    }));
  };

  const removePackageTier = (key: 'logoDesignTiers' | 'socialMediaTiers', index: number) => {
    updateDraft((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== index),
    }));
  };

  const updateWebCategory = (index: number, patch: Partial<WebDevCategoryItem>) => {
    updateDraft((prev) => {
      const next = [...prev.webDevelopmentCategories];
      next[index] = { ...next[index], ...patch };
      return { ...prev, webDevelopmentCategories: next };
    });
  };

  const addWebCategory = () => {
    updateDraft((prev) => ({
      ...prev,
      webDevelopmentCategories: [
        ...prev.webDevelopmentCategories,
        {
          id: `web-cat-${Date.now().toString(36)}`,
          name: 'New Web Build Category',
          summary: 'Describe what this custom web build category covers for clients.',
          deliverables: ['Responsive custom UI', 'Lead capture & WhatsApp hooks', 'SEO setup'],
          pricingNote: 'Custom Scoped Quote (Pricing scoped to project requirements)',
        },
      ],
    }));
  };

  const removeWebCategory = (index: number) => {
    updateDraft((prev) => ({
      ...prev,
      webDevelopmentCategories: prev.webDevelopmentCategories.filter((_, i) => i !== index),
    }));
  };

  const activeMeta = TABS.find((t) => t.id === activeTab)!;

  return (
    <div className="space-y-6">
      {/* Header + Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.9] tracking-tight">
            Live Pricing{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
              manager
            </span>
          </h1>
          <p className="text-sm text-body mt-2 max-w-2xl">
            Edit existing pricing in BDT, USD &amp; EUR or add new plans and service cards. Publishing updates Home, /pricing, and every dedicated service page automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {dirty && (
            <button
              type="button"
              onClick={handleRevertLocal}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-slate-200 bg-white hover:border-[#0284C7] text-xs font-bold text-body hover:text-heading cursor-pointer min-h-[42px]"
            >
              <span>Discard Edits</span>
            </button>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-slate-200 bg-white hover:border-amber-400 text-xs font-bold text-body hover:text-heading cursor-pointer min-h-[42px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-300 text-xs font-bold">
              <span className="text-amber-900">Restore original prices?</span>
              <button
                type="button"
                onClick={handleResetToDefaults}
                className="px-2.5 py-1 rounded-full bg-amber-600 text-white hover:bg-amber-700 cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 rounded-full text-slate-600 hover:text-heading cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-2 pl-5 pr-4 py-2.5 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-sm font-extrabold shadow-sm disabled:opacity-50 cursor-pointer min-h-[44px]"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#075985]" />
            ) : (
              <Save className="w-4 h-4 text-[#075985]" />
            )}
            <span>{saving ? 'Publishing...' : dirty ? 'Save & Publish Live*' : 'Save & Publish Live'}</span>
          </button>
        </div>
      </div>

      {/* Status Notices */}
      {!pricingLoaded && (
        <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-sky-50 border border-sky-200 text-[#075985] text-xs font-semibold">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>Syncing latest live pricing from Firestore...</span>
        </div>
      )}

      {savedNotice && (
        <div className="flex items-center gap-2 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
          <Check className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Page Tabs Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-2 sm:p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer',
                  active
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'text-body hover:bg-[#F4F9FD] hover:text-heading'
                )}
              >
                <Icon className={cn('w-4 h-4', active ? 'text-[#CEFB3D]' : 'text-[#0284C7]')} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 px-2">
          <Link
            to="/pricing"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 text-xs font-bold text-heading hover:border-[#0284C7] transition-colors"
          >
            <span>Preview /pricing</span>
            <ExternalLink className="w-3 h-3 text-[#0284C7]" />
          </Link>
          <Link
            to={activeMeta.liveRoute}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F4F9FD] border border-sky-200 text-xs font-bold text-[#075985] hover:bg-[#E0F2FE] transition-colors"
          >
            <span>Preview {activeMeta.liveRoute}</span>
            <ExternalLink className="w-3 h-3 text-[#0284C7]" />
          </Link>
        </div>
      </div>

      <p className="text-xs font-semibold text-slate-600 px-1">
        Active Scope: <span className="text-[#0284C7] font-bold">{activeMeta.desc}</span>
        {dirty && <span className="ml-2 text-amber-700 font-bold">· Unsaved changes ready to publish</span>}
      </p>

      {/* ==================================================================== */}
      {/* TAB 1: HOME & AI AUTOMATION                                          */}
      {/* ==================================================================== */}
      {activeTab === 'ai-automation' && (
        <div className="space-y-6">
          {/* Omnichannel Setup Fee */}
          <section className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-krisha text-2xl text-heading tracking-wide flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-[#0284C7]" />
                <span>Omnichannel Setup Fee</span>
              </h2>
              <span className="text-xs font-bold text-[#0284C7]">Home · /ai-automation · /pricing</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-heading mb-1">Fee Title</label>
                <input
                  type="text"
                  value={draft.omnichannelSetup.name}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      omnichannelSetup: { ...p.omnichannelSetup, name: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-heading mb-1">Qualifier / Subtitle</label>
                <input
                  type="text"
                  value={draft.omnichannelSetup.qualifier || ''}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      omnichannelSetup: { ...p.omnichannelSetup, qualifier: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
            </div>
            <CurrencyPriceInputs
              value={draft.omnichannelSetup.price}
              onChange={(price) =>
                updateDraft((p) => ({
                  ...p,
                  omnichannelSetup: { ...p.omnichannelSetup, price },
                }))
              }
            />
          </section>

          {/* Omnichannel Monthly Tiers */}
          <section className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-krisha text-2xl text-heading tracking-wide">
                  Omnichannel Monthly Tiers ({draft.omnichannelTiers.length})
                </h2>
                <p className="text-xs text-body mt-0.5">
                  Shown on Homepage, /ai-automation, /pricing, and the Feature Comparison table. Include &ldquo;/month&rdquo; if monthly.
                </p>
              </div>
              <button
                type="button"
                onClick={addOmnichannelTier}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Omnichannel Plan</span>
              </button>
            </div>

            <div className="space-y-4">
              {draft.omnichannelTiers.map((tier, idx) => (
                <div key={tier.id} className="rounded-2xl border border-slate-200 p-5 bg-[#F4F9FD]/60 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-sugo text-2xl font-black text-[#0284C7]">0{idx + 1}</span>
                      <span className="font-krisha text-xl text-heading">{tier.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-heading cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(tier.recommended)}
                          onChange={(e) => updateOmnichannelTier(idx, { recommended: e.target.checked })}
                          className="w-4 h-4 accent-[#0284C7]"
                        />
                        <span>Highlighted / Recommended</span>
                      </label>
                      {draft.omnichannelTiers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeOmnichannelTier(idx)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-heading mb-1">Plan Name</label>
                      <input
                        type="text"
                        value={tier.name}
                        onChange={(e) => updateOmnichannelTier(idx, { name: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-heading mb-1">Supported Channels Line</label>
                      <input
                        type="text"
                        value={tier.channelExamples}
                        onChange={(e) => updateOmnichannelTier(idx, { channelExamples: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-heading mb-1">Positioning Summary</label>
                    <textarea
                      rows={2}
                      value={tier.positioning}
                      onChange={(e) => updateOmnichannelTier(idx, { positioning: e.target.value })}
                      className={inputCls}
                    />
                  </div>

                  <CurrencyPriceInputs
                    value={tier.price}
                    onChange={(price) => updateOmnichannelTier(idx, { price })}
                  />

                  <details className="rounded-2xl bg-white border border-slate-200/80 p-3.5">
                    <summary className="text-xs font-extrabold text-[#0284C7] cursor-pointer">
                      Edit Compare Plans Table Specifications
                    </summary>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Supported Channels</label>
                        <input
                          type="text"
                          value={tier.compare.supportedChannels}
                          onChange={(e) =>
                            updateOmnichannelTier(idx, {
                              compare: { ...tier.compare, supportedChannels: e.target.value },
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Workflow Capacity</label>
                        <input
                          type="text"
                          value={tier.compare.workflowCapacity}
                          onChange={(e) =>
                            updateOmnichannelTier(idx, {
                              compare: { ...tier.compare, workflowCapacity: e.target.value },
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Automation Depth</label>
                        <input
                          type="text"
                          value={tier.compare.automationDepth}
                          onChange={(e) =>
                            updateOmnichannelTier(idx, {
                              compare: { ...tier.compare, automationDepth: e.target.value },
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Customization</label>
                        <input
                          type="text"
                          value={tier.compare.customization}
                          onChange={(e) =>
                            updateOmnichannelTier(idx, {
                              compare: { ...tier.compare, customization: e.target.value },
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Best For</label>
                        <input
                          type="text"
                          value={tier.compare.bestFor}
                          onChange={(e) =>
                            updateOmnichannelTier(idx, {
                              compare: { ...tier.compare, bestFor: e.target.value },
                            })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div className="flex items-center gap-4 pt-4">
                        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-heading cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tier.compare.prioritySupport}
                            onChange={(e) =>
                              updateOmnichannelTier(idx, {
                                compare: { ...tier.compare, prioritySupport: e.target.checked },
                              })
                            }
                            className="accent-[#0284C7]"
                          />
                          <span>Priority Support</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 text-xs font-bold text-heading cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tier.compare.advancedWorkflows}
                            onChange={(e) =>
                              updateOmnichannelTier(idx, {
                                compare: { ...tier.compare, advancedWorkflows: e.target.checked },
                              })
                            }
                            className="accent-[#0284C7]"
                          />
                          <span>Advanced Flows</span>
                        </label>
                      </div>
                    </div>
                  </details>
                </div>
              ))}
            </div>
          </section>

          {/* Sales Automation & Full Business Automation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4">
              <h2 className="font-krisha text-2xl text-heading tracking-wide">Sales Automation Spotlight</h2>
              <div>
                <label className="block text-xs font-bold text-heading mb-1">Title</label>
                <input
                  type="text"
                  value={draft.salesAutomation.name}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      salesAutomation: { ...p.salesAutomation, name: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-heading mb-1">Tagline</label>
                <textarea
                  rows={2}
                  value={draft.salesAutomation.tagline}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      salesAutomation: { ...p.salesAutomation, tagline: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <CurrencyPriceInputs
                value={draft.salesAutomation.price}
                onChange={(price) =>
                  updateDraft((p) => ({
                    ...p,
                    salesAutomation: { ...p.salesAutomation, price },
                  }))
                }
              />
            </section>

            <section className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4">
              <h2 className="font-krisha text-2xl text-heading tracking-wide flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#0284C7]" />
                <span>Full Business Automation</span>
              </h2>
              <div>
                <label className="block text-xs font-bold text-heading mb-1">Title</label>
                <input
                  type="text"
                  value={draft.fullBusinessAutomation.name}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      fullBusinessAutomation: { ...p.fullBusinessAutomation, name: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-heading mb-1">Tagline</label>
                <textarea
                  rows={2}
                  value={draft.fullBusinessAutomation.tagline}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      fullBusinessAutomation: { ...p.fullBusinessAutomation, tagline: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <CurrencyPriceInputs
                value={draft.fullBusinessAutomation.price}
                onChange={(price) =>
                  updateDraft((p) => ({
                    ...p,
                    fullBusinessAutomation: { ...p.fullBusinessAutomation, price },
                  }))
                }
              />
            </section>
          </div>

          {/* Specialized AI & Existing Site Automation Services */}
          <section className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-krisha text-2xl text-heading tracking-wide">
                  AI &amp; Software Service Cards
                </h2>
                <p className="text-xs text-body mt-0.5">
                  Includes Automation for Existing Website, Custom AI Assistant, AI Chatbot, plus any new AI/Software cards you add.
                </p>
              </div>
              <button
                type="button"
                onClick={() => addAiService('ai-automation')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New AI Service Card</span>
              </button>
            </div>

            <div className="space-y-4">
              {draft.websiteServices.map((svc, idx) =>
                svc.id === 'automation-existing-website' || svc.placement === 'ai-automation' ? (
                  <div key={svc.id} className="rounded-2xl border border-slate-200 p-5 bg-[#F4F9FD]/60 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">
                        Existing Website Automation
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-heading mb-1">Service Name</label>
                        <input
                          type="text"
                          value={svc.name}
                          onChange={(e) => updateWebsiteService(idx, { name: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-heading mb-1">Optional Qualifier</label>
                        <input
                          type="text"
                          value={svc.qualifier || ''}
                          onChange={(e) => updateWebsiteService(idx, { qualifier: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-heading mb-1">Tagline</label>
                      <input
                        type="text"
                        value={svc.tagline}
                        onChange={(e) => updateWebsiteService(idx, { tagline: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <CurrencyPriceInputs
                      value={svc.price}
                      onChange={(price) => updateWebsiteService(idx, { price })}
                    />
                  </div>
                ) : null
              )}

              {draft.aiSoftwareServices.map((svc, idx) => (
                <div key={svc.id} className="rounded-2xl border border-slate-200 p-5 bg-[#F4F9FD]/60 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-krisha text-xl text-heading">{svc.name}</span>
                    <div className="flex items-center gap-2">
                      <select
                        value={svc.placement || (svc.id === 'custom-crm' ? 'web-development' : 'ai-automation')}
                        onChange={(e) =>
                          updateAiService(idx, {
                            placement: e.target.value as SimpleService['placement'],
                          })
                        }
                        className="px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-heading"
                      >
                        <option value="ai-automation">Show on /ai-automation &amp; /pricing</option>
                        <option value="web-development">Show on /web-development &amp; /pricing</option>
                        <option value="pricing-only">Show on /pricing only</option>
                      </select>
                      {draft.aiSoftwareServices.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAiService(idx)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-heading mb-1">Service Name</label>
                      <input
                        type="text"
                        value={svc.name}
                        onChange={(e) => updateAiService(idx, { name: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-heading mb-1">Optional Qualifier</label>
                      <input
                        type="text"
                        value={svc.qualifier || ''}
                        onChange={(e) => updateAiService(idx, { qualifier: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-heading mb-1">Tagline</label>
                    <input
                      type="text"
                      value={svc.tagline}
                      onChange={(e) => updateAiService(idx, { tagline: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <CurrencyPriceInputs
                    value={svc.price}
                    onChange={(price) => updateAiService(idx, { price })}
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: WEB DEVELOPMENT & DOCTOR PORTFOLIO                            */}
      {/* ==================================================================== */}
      {activeTab === 'web-development' && (
        <div className="space-y-6">
          {/* Business Website Tiers */}
          <section className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-krisha text-2xl text-heading tracking-wide">
                  Business Website Tiers ({draft.businessWebsiteTiers.length})
                </h2>
                <p className="text-xs text-body mt-0.5">
                  Shown prominently at the top of /web-development and inside Websites on /pricing.
                </p>
              </div>
              <button
                type="button"
                onClick={addBusinessTier}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Website Tier</span>
              </button>
            </div>

            <div className="space-y-4">
              {draft.businessWebsiteTiers.map((tier, idx) => (
                <div key={tier.id} className="rounded-2xl border border-slate-200 p-5 bg-[#F4F9FD]/60 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-krisha text-xl text-heading">{tier.name}</span>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-heading cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(tier.recommended)}
                          onChange={(e) => updateBusinessTier(idx, { recommended: e.target.checked })}
                          className="w-4 h-4 accent-[#0284C7]"
                        />
                        <span>Popular Badge</span>
                      </label>
                      {draft.businessWebsiteTiers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeBusinessTier(idx)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-heading mb-1">Tier Name</label>
                      <input
                        type="text"
                        value={tier.name}
                        onChange={(e) => updateBusinessTier(idx, { name: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-heading mb-1">Page Scope Label</label>
                      <input
                        type="text"
                        value={tier.pages}
                        onChange={(e) => updateBusinessTier(idx, { pages: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <CurrencyPriceInputs
                    value={tier.price}
                    onChange={(price) => updateBusinessTier(idx, { price })}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Individual Website Service Cards */}
          <section className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-krisha text-2xl text-heading tracking-wide">
                  Individual Website Service Cards ({draft.websiteServices.length})
                </h2>
                <p className="text-xs text-body mt-0.5">
                  Landing Pages, Website Redesign, Website Fixes, plus any custom website cards you add.
                </p>
              </div>
              <button
                type="button"
                onClick={() => addWebsiteService('web-development')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Web Service Card</span>
              </button>
            </div>

            <div className="space-y-4">
              {draft.websiteServices.map((svc, idx) => (
                <div key={svc.id} className="rounded-2xl border border-slate-200 p-5 bg-[#F4F9FD]/60 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-krisha text-xl text-heading">{svc.name}</span>
                    <div className="flex items-center gap-2">
                      <select
                        value={svc.placement || (svc.id === 'automation-existing-website' ? 'ai-automation' : 'web-development')}
                        onChange={(e) =>
                          updateWebsiteService(idx, {
                            placement: e.target.value as SimpleService['placement'],
                          })
                        }
                        className="px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-heading"
                      >
                        <option value="web-development">Show on /web-development &amp; /pricing</option>
                        <option value="ai-automation">Show on /ai-automation &amp; /pricing</option>
                        <option value="pricing-only">Show on /pricing only</option>
                      </select>
                      {draft.websiteServices.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeWebsiteService(idx)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-heading mb-1">Service Name</label>
                      <input
                        type="text"
                        value={svc.name}
                        onChange={(e) => updateWebsiteService(idx, { name: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-heading mb-1">Optional Qualifier</label>
                      <input
                        type="text"
                        value={svc.qualifier || ''}
                        onChange={(e) => updateWebsiteService(idx, { qualifier: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-heading mb-1">Tagline</label>
                    <input
                      type="text"
                      value={svc.tagline}
                      onChange={(e) => updateWebsiteService(idx, { tagline: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  <CurrencyPriceInputs
                    value={svc.price}
                    onChange={(price) => updateWebsiteService(idx, { price })}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Doctor Portfolio Launch Offer */}
          <section className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4">
            <h2 className="font-krisha text-2xl text-heading tracking-wide flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-emerald-600" />
              <span>Doctor Portfolio / Digital Doctor Profile</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-heading mb-1">Offer Title</label>
                <input
                  type="text"
                  value={draft.doctorPortfolio.name}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      doctorPortfolio: { ...p.doctorPortfolio, name: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-heading mb-1">Tagline</label>
                <input
                  type="text"
                  value={draft.doctorPortfolio.tagline}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      doctorPortfolio: { ...p.doctorPortfolio, tagline: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-heading mb-1">Billing Qualifier</label>
                <input
                  type="text"
                  value={draft.doctorPortfolio.offerQualifier}
                  onChange={(e) =>
                    updateDraft((p) => ({
                      ...p,
                      doctorPortfolio: { ...p.doctorPortfolio, offerQualifier: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
            </div>

            <CurrencyPriceInputs
              label="Standard Rate (Strikethrough Price)"
              value={draft.doctorPortfolio.standard}
              onChange={(standard) =>
                updateDraft((p) => ({
                  ...p,
                  doctorPortfolio: { ...p.doctorPortfolio, standard },
                }))
              }
            />
            <CurrencyPriceInputs
              label="Launch Offer Price"
              value={draft.doctorPortfolio.offer}
              onChange={(offer) =>
                updateDraft((p) => ({
                  ...p,
                  doctorPortfolio: { ...p.doctorPortfolio, offer },
                }))
              }
            />
            <CurrencyPriceInputs
              label="Ongoing Monthly Maintenance"
              value={draft.doctorPortfolio.monthly}
              onChange={(monthly) =>
                updateDraft((p) => ({
                  ...p,
                  doctorPortfolio: { ...p.doctorPortfolio, monthly },
                }))
              }
            />
            <CurrencyPriceInputs
              label="Launch Offer Badge Text"
              value={draft.doctorPortfolio.offerLabel}
              onChange={(offerLabel) =>
                updateDraft((p) => ({
                  ...p,
                  doctorPortfolio: { ...p.doctorPortfolio, offerLabel },
                }))
              }
            />

            <div>
              <label className="block text-xs font-bold text-heading mb-1">
                Included Features (one item per line)
              </label>
              <textarea
                rows={4}
                value={draft.doctorPortfolio.features.join('\n')}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    doctorPortfolio: {
                      ...p.doctorPortfolio,
                      features: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                    },
                  }))
                }
                className={inputCls}
              />
            </div>
          </section>

          {/* 9 Web Build Categories */}
          <section className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-krisha text-2xl text-heading tracking-wide">
                  Web Build Categories ({draft.webDevelopmentCategories.length})
                </h2>
                <p className="text-xs text-body mt-0.5">
                  Leave published price toggled off for &ldquo;Custom Scoped Quote&rdquo; or enable fixed BDT/USD/EUR pricing on any category.
                </p>
              </div>
              <button
                type="button"
                onClick={addWebCategory}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Web Category</span>
              </button>
            </div>

            <div className="space-y-4">
              {draft.webDevelopmentCategories.map((cat, idx) => (
                <div key={cat.id} className="rounded-2xl border border-slate-200 p-5 bg-[#F4F9FD]/60 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-krisha text-xl text-heading">{cat.name}</span>
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-heading cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(cat.linkedPrice)}
                          onChange={(e) =>
                            updateWebCategory(idx, {
                              linkedPrice: e.target.checked
                                ? { BDT: '৳15,000+', USD: '$799+', EUR: '€699+' }
                                : undefined,
                            })
                          }
                          className="w-4 h-4 accent-[#0284C7]"
                        />
                        <span>Show Fixed Price Range</span>
                      </label>
                      {draft.webDevelopmentCategories.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeWebCategory(idx)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-heading mb-1">Category Name</label>
                      <input
                        type="text"
                        value={cat.name}
                        onChange={(e) => updateWebCategory(idx, { name: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-heading mb-1">Pricing Note</label>
                      <input
                        type="text"
                        value={cat.pricingNote}
                        onChange={(e) => updateWebCategory(idx, { pricingNote: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-heading mb-1">Summary</label>
                    <input
                      type="text"
                      value={cat.summary}
                      onChange={(e) => updateWebCategory(idx, { summary: e.target.value })}
                      className={inputCls}
                    />
                  </div>
                  {cat.linkedPrice && (
                    <CurrencyPriceInputs
                      value={cat.linkedPrice}
                      onChange={(linkedPrice) => updateWebCategory(idx, { linkedPrice })}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3 & 4: LOGO & BRAND IDENTITY / SOCIAL MEDIA TIERS                */}
      {/* ==================================================================== */}
      {(activeTab === 'logo-branding' || activeTab === 'social-media') && (
        <section className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5">
          {(() => {
            const key = activeTab === 'logo-branding' ? 'logoDesignTiers' : 'socialMediaTiers';
            const list = draft[key];
            const isSocial = activeTab === 'social-media';

            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-krisha text-2xl text-heading tracking-wide">
                      {isSocial ? 'Social Media Monthly Retainer Tiers' : 'Logo & Brand Identity Packages'} (
                      {list.length})
                    </h2>
                    <p className="text-xs text-body mt-0.5">
                      {isSocial
                        ? 'Displayed at the top of /social-media, on /pricing, and synced in the Social Media Inquiry Form. Keep "/month" on monthly rates.'
                        : 'Displayed at the top of /logo-branding, on /pricing, and synced in the Logo Inquiry Form.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addPackageTier(key)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs font-extrabold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isSocial ? 'Add Social Package' : 'Add Logo Package'}</span>
                  </button>
                </div>

                <div className="space-y-5">
                  {list.map((tier, idx) => (
                    <div key={tier.id} className="rounded-2xl border border-slate-200 p-5 bg-[#F4F9FD]/60 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="font-sugo text-2xl font-black text-[#0284C7]">0{idx + 1}</span>
                          <span className="font-krisha text-xl text-heading">{tier.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="inline-flex items-center gap-2 text-xs font-bold text-heading cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(tier.recommended)}
                              onChange={(e) => updatePackageTier(key, idx, { recommended: e.target.checked })}
                              className="w-4 h-4 accent-[#0284C7]"
                            />
                            <span>Recommended Highlight</span>
                          </label>
                          {list.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removePackageTier(key, idx)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-heading mb-1">Package Name</label>
                          <input
                            type="text"
                            value={tier.name}
                            onChange={(e) => updatePackageTier(key, idx, { name: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-heading mb-1">Billing Cycle</label>
                          <input
                            type="text"
                            value={tier.billingCycle}
                            onChange={(e) => updatePackageTier(key, idx, { billingCycle: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-heading mb-1">Subtitle / Summary</label>
                        <input
                          type="text"
                          value={tier.subtitle}
                          onChange={(e) => updatePackageTier(key, idx, { subtitle: e.target.value })}
                          className={inputCls}
                        />
                      </div>

                      <CurrencyPriceInputs
                        value={tier.price}
                        onChange={(price) => updatePackageTier(key, idx, { price })}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-heading mb-1">Delivery / Cycle</label>
                          <input
                            type="text"
                            value={tier.deliveryTime}
                            onChange={(e) => updatePackageTier(key, idx, { deliveryTime: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-heading mb-1">Revision Rounds</label>
                          <input
                            type="text"
                            value={tier.revisions}
                            onChange={(e) => updatePackageTier(key, idx, { revisions: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-heading mb-1">
                          Deliverables List (one deliverable per line)
                        </label>
                        <textarea
                          rows={5}
                          value={tier.deliverables.join('\n')}
                          onChange={(e) =>
                            updatePackageTier(key, idx, {
                              deliverables: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                            })
                          }
                          className={inputCls}
                        />
                      </div>

                      {!isSocial ? (
                        <div>
                          <label className="block text-xs font-bold text-heading mb-1">
                            File Formats (comma-separated)
                          </label>
                          <input
                            type="text"
                            value={(tier.fileFormats || []).join(', ')}
                            onChange={(e) =>
                              updatePackageTier(key, idx, {
                                fileFormats: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                            }
                            className={inputCls}
                          />
                        </div>
                      ) : (
                        <div>
                          <label className="block text-xs font-bold text-heading mb-1">
                            Exclusion / Ad Spend Note
                          </label>
                          <input
                            type="text"
                            value={tier.excludedNote || ''}
                            onChange={(e) => updatePackageTier(key, idx, { excludedNote: e.target.value })}
                            className={inputCls}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            );
          })()}
        </section>
      )}
    </div>
  );
}
