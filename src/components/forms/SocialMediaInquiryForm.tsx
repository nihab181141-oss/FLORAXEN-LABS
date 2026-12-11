import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Mail, MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useCurrency, type Currency } from '@/context/CurrencyContext';
import { usePricing } from '@/context/PricingContext';
import { buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';
import { submitCentralizedInquiry, type ContactDeliveryResult } from '@/lib/contactApi';
import { InquiryConfirmationPanel, serviceFormInputCls } from './InquiryConfirmationPanel';
import { cn } from '@/lib/utils';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PLATFORM_OPTIONS = [
  'Facebook',
  'Instagram',
  'TikTok',
  'LinkedIn',
  'Google Business / YouTube Shorts',
];

const SERVICE_OPTIONS = [
  'Social Media Management',
  'Content Planning & Strategy',
  'Graphic Design & Carousels',
  'Reels & Short-Form Video Editing',
  'Caption Writing & Hashtag Strategy',
  'Community Management',
  'Facebook & Instagram Ads Management',
  'Google Ads Management',
  'Competitor Analysis & Reporting',
];

export default function SocialMediaInquiryForm({
  selectedPackageProp,
}: {
  selectedPackageProp?: string;
}) {
  const location = useLocation();
  const { currency, setCurrency } = useCurrency();
  const { socialMediaTiers } = usePricing();
  const isSubmittingRef = useRef(false);

  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted'>('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState<ContactDeliveryResult | null>(null);

  const budgetOptions = useMemo(() => {
    const tierBudgets = socialMediaTiers.map((t) => `${t.price[currency]} (${t.name})`);
    const lastPrice = socialMediaTiers[socialMediaTiers.length - 1]?.price[currency] || 'Custom';
    return [...tierBudgets, `${lastPrice}+ (Custom Retainer)`];
  }, [socialMediaTiers, currency]);

  const defaultPkg =
    socialMediaTiers.find((t) => t.recommended)?.name ||
    socialMediaTiers[1]?.name ||
    socialMediaTiers[0]?.name ||
    'Social Growth';

  const [formData, setFormData] = useState({
    clientName: '',
    businessName: '',
    industry: '',
    website: '',
    socialLinks: '',
    currentStatus: 'Active pages, need consistent growth system',
    contentRequirements: '',
    advertisingRequirements: 'Organic + Facebook/Instagram Ads',
    monthlyAdBudget: '',
    selectedPackage: selectedPackageProp || defaultPkg,
    monthlyServiceBudget: budgetOptions[1] || budgetOptions[0] || 'Custom Retainer',
    projectObjectives: '',
    deadline: '',
    email: '',
    whatsappNumber: '',
    honeypot: '',
  });

  const [requiredPlatforms, setRequiredPlatforms] = useState<string[]>(['Facebook', 'Instagram']);
  const [requiredServices, setRequiredServices] = useState<string[]>([
    'Social Media Management',
    'Content Planning & Strategy',
    'Graphic Design & Carousels',
  ]);

  useEffect(() => {
    if (selectedPackageProp) {
      setFormData((prev) => {
        const tierIdx = socialMediaTiers.findIndex((t) => t.name === selectedPackageProp);
        return {
          ...prev,
          selectedPackage: selectedPackageProp,
          monthlyServiceBudget:
            tierIdx >= 0
              ? budgetOptions[tierIdx]
              : budgetOptions[budgetOptions.length - 1],
        };
      });
    }
  }, [selectedPackageProp, socialMediaTiers, budgetOptions]);

  useEffect(() => {
    const tierIdx = socialMediaTiers.findIndex((t) => t.name === formData.selectedPackage);
    setFormData((prev) => ({
      ...prev,
      monthlyServiceBudget:
        tierIdx >= 0
          ? budgetOptions[tierIdx]
          : budgetOptions[budgetOptions.length - 1],
    }));
  }, [currency, formData.selectedPackage, socialMediaTiers, budgetOptions]);

  const toggleItem = (list: string[], setter: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = (): string | null => {
    if (formData.clientName.trim().length < 2) return 'Please enter your name.';
    if (formData.businessName.trim().length < 2) return 'Please enter your business name.';
    if (!formData.industry.trim()) return 'Please specify your business industry.';
    if (requiredPlatforms.length === 0) return 'Please select at least one social platform.';
    if (requiredServices.length === 0) return 'Please select at least one required service.';
    if (formData.projectObjectives.trim().length < 5) {
      return 'Please outline your project objectives.';
    }
    if (!EMAIL_REGEX.test(formData.email.trim())) return 'Please enter a valid email address.';
    if (formData.whatsappNumber.replace(/\D/g, '').length < 7) {
      return 'Please enter a valid WhatsApp number.';
    }
    if (formData.website.trim() && !/^https?:\/\//i.test(formData.website.trim())) {
      return 'Website URL must start with http:// or https://.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || status === 'submitting') return;
    setError('');
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    isSubmittingRef.current = true;
    setStatus('submitting');

    try {
      const response = await submitCentralizedInquiry({
        inquiryType: 'social-media',
        name: formData.clientName,
        company: formData.businessName,
        email: formData.email,
        phone: formData.whatsappNumber,
        website: formData.website,
        industry: formData.industry,
        interest: `${formData.selectedPackage} (${currency})`,
        budgetRange: formData.monthlyServiceBudget,
        goals: formData.projectObjectives,
        message: formData.contentRequirements || formData.projectObjectives,
        sourcePage: location.pathname,
        honeypot: formData.honeypot,
        serviceDetails: {
          'Preferred Currency': currency,
          'Selected Package': formData.selectedPackage,
          'Existing Social Links': formData.socialLinks || 'None provided yet',
          'Required Platforms': requiredPlatforms.join(', '),
          'Required Services': requiredServices.join(', '),
          'Current Social Status': formData.currentStatus,
          'Content Requirements': formData.contentRequirements || 'Standard package cadence',
          'Advertising Requirements': formData.advertisingRequirements,
          'Monthly Ad Spend Budget (Excluded from Fee)': formData.monthlyAdBudget || 'Not specified / Organic focus',
          'Launch Timeline': formData.deadline || 'Immediate',
        },
      });
      setResult(response);
      setStatus('submitted');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Could not submit your inquiry. Please message us on WhatsApp (${CONTACT_INFO.whatsappDisplay}).`
      );
      setStatus('idle');
    } finally {
      isSubmittingRef.current = false;
    }
  };

  if (status === 'submitted' && result) {
    return (
      <InquiryConfirmationPanel
        headline="Social Media Inquiry Received"
        result={result}
        onReset={() => {
          setResult(null);
          setStatus('idle');
          setError('');
        }}
      />
    );
  }

  return (
    <div className="bg-white p-6 sm:p-8 lg:p-10 rounded-3xl border border-slate-200/90 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200/80">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-1">
            Monthly Retainer &amp; Ads Brief
          </p>
          <h3 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-heading leading-none">
            Request Your Social Growth Plan
          </h3>
        </div>
        <div className="flex items-center gap-1.5 p-1 rounded-full bg-sky-50 border border-sky-200" role="group" aria-label="Preferred currency">
          {(['BDT', 'USD', 'EUR'] as Currency[]).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setCurrency(code)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-extrabold transition-colors cursor-pointer',
                currency === code ? 'bg-[#0284C7] text-white' : 'text-heading hover:text-[#0284C7]'
              )}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="hidden" aria-hidden="true">
          <label htmlFor="social-honeypot">Leave blank</label>
          <input id="social-honeypot" type="text" name="honeypot" tabIndex={-1} autoComplete="off" value={formData.honeypot} onChange={handleChange} />
        </div>

        {error && (
          <div role="alert" className="bg-red-50 text-red-700 p-4 rounded-2xl text-sm border border-red-200 font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="sm-clientName" className="block text-sm font-semibold text-heading">Client Name *</label>
            <input id="sm-clientName" name="clientName" required value={formData.clientName} onChange={handleChange} className={serviceFormInputCls} placeholder="Your full name" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sm-businessName" className="block text-sm font-semibold text-heading">Business Name *</label>
            <input id="sm-businessName" name="businessName" required value={formData.businessName} onChange={handleChange} className={serviceFormInputCls} placeholder="Your business or brand" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="sm-email" className="block text-sm font-semibold text-heading">Email Address *</label>
            <input id="sm-email" name="email" type="email" required value={formData.email} onChange={handleChange} className={serviceFormInputCls} placeholder="you@company.com" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sm-whatsapp" className="block text-sm font-semibold text-heading">WhatsApp Number *</label>
            <input id="sm-whatsapp" name="whatsappNumber" type="tel" required value={formData.whatsappNumber} onChange={handleChange} className={serviceFormInputCls} placeholder="+880 1XXX-XXXXXX" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="sm-industry" className="block text-sm font-semibold text-heading">Industry *</label>
            <input id="sm-industry" name="industry" required value={formData.industry} onChange={handleChange} className={serviceFormInputCls} placeholder="E-commerce, Healthcare, Real Estate..." />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sm-website" className="block text-sm font-semibold text-heading">Website URL (Optional)</label>
            <input id="sm-website" name="website" type="url" value={formData.website} onChange={handleChange} className={serviceFormInputCls} placeholder="https://yourbusiness.com" />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="sm-links" className="block text-sm font-semibold text-heading">Existing Social Media Links</label>
          <input id="sm-links" name="socialLinks" value={formData.socialLinks} onChange={handleChange} className={serviceFormInputCls} placeholder="Links or handles to Facebook, Instagram, TikTok, or LinkedIn" />
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-semibold text-heading">Required Platforms *</span>
          <div className="flex flex-wrap gap-2">
            {PLATFORM_OPTIONS.map((plat) => {
              const checked = requiredPlatforms.includes(plat);
              return (
                <label
                  key={plat}
                  className={cn(
                    'flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-bold cursor-pointer transition-colors',
                    checked
                      ? 'bg-[#0284C7] border-[#0284C7] text-white'
                      : 'bg-slate-50 border-slate-200 text-heading hover:border-sky-300'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem(requiredPlatforms, setRequiredPlatforms, plat)}
                    className="sr-only"
                  />
                  <span>{plat}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-semibold text-heading">Required Services *</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {SERVICE_OPTIONS.map((svc) => {
              const checked = requiredServices.includes(svc);
              return (
                <label
                  key={svc}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors',
                    checked
                      ? 'bg-[#E0F2FE] border-[#0284C7] text-heading'
                      : 'bg-slate-50/70 border-slate-200 text-body hover:border-sky-300'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem(requiredServices, setRequiredServices, svc)}
                    className="accent-[#0284C7] w-4 h-4 shrink-0"
                  />
                  <span>{svc}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="sm-status" className="block text-sm font-semibold text-heading">Current Social Status</label>
            <select id="sm-status" name="currentStatus" value={formData.currentStatus} onChange={handleChange} className={serviceFormInputCls}>
              <option value="Starting fresh accounts">Starting fresh accounts</option>
              <option value="Active pages, need consistent growth system">Active pages, need consistency</option>
              <option value="Running ads, need better creative & management">Running ads, need stronger creative</option>
              <option value="Full brand & marketing overhaul">Full social overhaul</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sm-ads" className="block text-sm font-semibold text-heading">Advertising Requirements</label>
            <select id="sm-ads" name="advertisingRequirements" value={formData.advertisingRequirements} onChange={handleChange} className={serviceFormInputCls}>
              <option value="Organic content only (no paid ads)">Organic content only</option>
              <option value="Organic + Facebook/Instagram Ads">Organic + Meta (FB/IG) Ads</option>
              <option value="Organic + Google Ads">Organic + Google Ads</option>
              <option value="Full Funnel (Meta + Google Ads)">Full Funnel (Meta + Google Ads)</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sm-adbudget" className="block text-sm font-semibold text-heading">Monthly Ad Spend Budget</label>
            <input id="sm-adbudget" name="monthlyAdBudget" value={formData.monthlyAdBudget} onChange={handleChange} className={serviceFormInputCls} placeholder={`Separate ad spend in ${currency}`} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="sm-package" className="block text-sm font-semibold text-heading">Selected Package *</label>
            <select id="sm-package" name="selectedPackage" value={formData.selectedPackage} onChange={handleChange} className={serviceFormInputCls}>
              {socialMediaTiers.map((tier) => (
                <option key={tier.id} value={tier.name}>
                  {tier.name} ({tier.price[currency]})
                </option>
              ))}
              <option value="Custom Social Retainer">Custom Social Retainer</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sm-budget" className="block text-sm font-semibold text-heading">Monthly Management Budget *</label>
            <select id="sm-budget" name="monthlyServiceBudget" value={formData.monthlyServiceBudget} onChange={handleChange} className={serviceFormInputCls}>
              {budgetOptions.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sm-deadline" className="block text-sm font-semibold text-heading">Target Start Date</label>
            <input id="sm-deadline" name="deadline" value={formData.deadline} onChange={handleChange} className={serviceFormInputCls} placeholder="e.g., This week / Next month" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="sm-content" className="block text-sm font-semibold text-heading">Content Requirements</label>
            <textarea id="sm-content" name="contentRequirements" rows={3} value={formData.contentRequirements} onChange={handleChange} className={`${serviceFormInputCls} resize-none`} placeholder="Monthly post/Reels frequency, raw footage availability, or language notes..." />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sm-objectives" className="block text-sm font-semibold text-heading">Project Objectives *</label>
            <textarea id="sm-objectives" name="projectObjectives" required rows={3} value={formData.projectObjectives} onChange={handleChange} className={`${serviceFormInputCls} resize-none`} placeholder="What business goals should your social presence support (awareness, inquiries, bookings)?" />
          </div>
        </div>

        <p className="text-xs text-slate-600 bg-sky-50/80 border border-sky-200/80 rounded-2xl px-4 py-3">
          Note: Paid advertising budgets billed by Meta, Google, or TikTok are strictly excluded from monthly agency management fees.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="flex-1 min-h-[48px] bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-6 py-3.5 rounded-full text-sm sm:text-base font-extrabold transition-all shadow-sm disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer"
          >
            {status === 'submitting' ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>Sending Inquiry...</span>
              </>
            ) : (
              <>
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Submit Social Media Inquiry</span>
              </>
            )}
          </button>
          <a
            href={buildWhatsAppUrl(
              `Hello Floraxen Labs! Social Media Inquiry from ${formData.businessName || 'New Client'} (${formData.selectedPackage} · ${currency})`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#075985] hover:bg-[#0284C7] text-white text-sm font-bold transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </form>
    </div>
  );
}
