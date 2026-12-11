import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Mail, MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useCurrency, type Currency } from '@/context/CurrencyContext';
import { usePricing } from '@/context/PricingContext';
import { LOGO_DESIGN_DELIVERABLE_OPTIONS } from '@/data/pricingData';
import { buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';
import { submitCentralizedInquiry, type ContactDeliveryResult } from '@/lib/contactApi';
import { InquiryConfirmationPanel, serviceFormInputCls } from './InquiryConfirmationPanel';
import { cn } from '@/lib/utils';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LogoInquiryForm({
  selectedPackageProp,
}: {
  selectedPackageProp?: string;
}) {
  const location = useLocation();
  const { currency, setCurrency } = useCurrency();
  const { logoDesignTiers } = usePricing();
  const isSubmittingRef = useRef(false);

  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted'>('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState<ContactDeliveryResult | null>(null);

  const budgetOptions = useMemo(() => {
    const tierBudgets = logoDesignTiers.map((t) => `${t.price[currency]} (${t.name})`);
    const lastPrice = logoDesignTiers[logoDesignTiers.length - 1]?.price[currency] || 'Custom';
    return [...tierBudgets, `${lastPrice}+ (Custom Identity)`];
  }, [logoDesignTiers, currency]);

  const defaultPkg = logoDesignTiers.find((t) => t.recommended)?.name || logoDesignTiers[1]?.name || logoDesignTiers[0]?.name || 'Professional Brand';

  const [formData, setFormData] = useState({
    fullName: '',
    brandName: '',
    industry: '',
    businessDescription: '',
    logoType: 'Combination Mark (Icon + Wordmark)',
    designStyle: 'Modern & Minimalist',
    preferredColors: '',
    brandPersonality: '',
    targetAudience: '',
    competitorReferences: '',
    inspirationLinks: '',
    selectedPackage: selectedPackageProp || defaultPkg,
    budget: budgetOptions[1] || budgetOptions[0] || 'Custom Identity',
    deadline: '',
    additionalInstructions: '',
    email: '',
    whatsappNumber: '',
    honeypot: '',
  });

  const [requiredDeliverables, setRequiredDeliverables] = useState<string[]>([
    'Primary Logo',
    'Editable SVG Files',
    'Transparent PNG, JPG & PDF',
  ]);

  useEffect(() => {
    if (selectedPackageProp) {
      setFormData((prev) => {
        const tierIndex = logoDesignTiers.findIndex((t) => t.name === selectedPackageProp);
        const matchedBudget =
          tierIndex >= 0
            ? budgetOptions[tierIndex]
            : budgetOptions[budgetOptions.length - 1];
        return {
          ...prev,
          selectedPackage: selectedPackageProp,
          budget: matchedBudget,
        };
      });
    }
  }, [selectedPackageProp, logoDesignTiers, budgetOptions]);

  useEffect(() => {
    const tierIndex = logoDesignTiers.findIndex((t) => t.name === formData.selectedPackage);
    setFormData((prev) => ({
      ...prev,
      budget:
        tierIndex >= 0
          ? budgetOptions[tierIndex]
          : budgetOptions[budgetOptions.length - 1],
    }));
  }, [currency, formData.selectedPackage, logoDesignTiers, budgetOptions]);

  const toggleDeliverable = (item: string) => {
    setRequiredDeliverables((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = (): string | null => {
    if (formData.fullName.trim().length < 2) return 'Please enter your full name.';
    if (formData.brandName.trim().length < 2) return 'Please enter your brand or company name.';
    if (!formData.industry.trim()) return 'Please specify your industry.';
    if (formData.businessDescription.trim().length < 5) {
      return 'Please briefly describe your business and offerings.';
    }
    if (!EMAIL_REGEX.test(formData.email.trim())) return 'Please enter a valid email address.';
    if (formData.whatsappNumber.replace(/\D/g, '').length < 7) {
      return 'Please enter a valid WhatsApp or phone number.';
    }
    return null;
  };

  const buildDirectWhatsApp = () => {
    const text = [
      'Hello Floraxen Labs! Logo Design & Brand Identity Inquiry',
      `Name: ${formData.fullName || 'Client'}`,
      `Brand: ${formData.brandName || 'TBD'}`,
      `Package: ${formData.selectedPackage} (${currency})`,
      `Budget: ${formData.budget}`,
    ].join('\n');
    return buildWhatsAppUrl(text);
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
        inquiryType: 'logo-branding',
        name: formData.fullName,
        company: formData.brandName,
        email: formData.email,
        phone: formData.whatsappNumber,
        industry: formData.industry,
        interest: `${formData.selectedPackage} (${currency})`,
        budgetRange: formData.budget,
        message: formData.additionalInstructions || formData.businessDescription,
        sourcePage: location.pathname,
        honeypot: formData.honeypot,
        serviceDetails: {
          'Preferred Currency': currency,
          'Selected Package': formData.selectedPackage,
          'Business Description': formData.businessDescription,
          'Logo Type': formData.logoType,
          'Preferred Design Style': formData.designStyle,
          'Preferred Colors': formData.preferredColors || 'Open to suggestions',
          'Brand Personality': formData.brandPersonality || 'Not specified',
          'Target Audience': formData.targetAudience || 'Not specified',
          'Competitor References': formData.competitorReferences || 'None listed',
          'Inspiration / Reference Links': formData.inspirationLinks || 'None provided',
          'Required Deliverables': requiredDeliverables.join(', ') || 'Standard Package',
          'Target Deadline': formData.deadline || 'Flexible',
        },
      });
      setResult(response);
      setStatus('submitted');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Could not submit your brief. Please message us on WhatsApp (${CONTACT_INFO.whatsappDisplay}).`
      );
      setStatus('idle');
    } finally {
      isSubmittingRef.current = false;
    }
  };

  if (status === 'submitted' && result) {
    return (
      <InquiryConfirmationPanel
        headline="Brand Identity Brief Received"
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
            Dedicated Creative Brief
          </p>
          <h3 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-heading leading-none">
            Start Your Brand Identity
          </h3>
        </div>
        <div className="flex items-center gap-1.5 p-1 rounded-full bg-sky-50 border border-sky-200" role="group" aria-label="Form preferred currency">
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
          <label htmlFor="logo-honeypot">Leave blank</label>
          <input
            id="logo-honeypot"
            type="text"
            name="honeypot"
            tabIndex={-1}
            autoComplete="off"
            value={formData.honeypot}
            onChange={handleChange}
          />
        </div>

        {error && (
          <div role="alert" className="bg-red-50 text-red-700 p-4 rounded-2xl text-sm border border-red-200 font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="logo-fullName" className="block text-sm font-semibold text-heading">Full Name *</label>
            <input id="logo-fullName" name="fullName" required value={formData.fullName} onChange={handleChange} className={serviceFormInputCls} placeholder="Your full name" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="logo-brandName" className="block text-sm font-semibold text-heading">Brand Name *</label>
            <input id="logo-brandName" name="brandName" required value={formData.brandName} onChange={handleChange} className={serviceFormInputCls} placeholder="Exact text/brand name for logo" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="logo-email" className="block text-sm font-semibold text-heading">Email Address *</label>
            <input id="logo-email" name="email" type="email" required value={formData.email} onChange={handleChange} className={serviceFormInputCls} placeholder="you@brand.com" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="logo-whatsapp" className="block text-sm font-semibold text-heading">WhatsApp Number *</label>
            <input id="logo-whatsapp" name="whatsappNumber" type="tel" required value={formData.whatsappNumber} onChange={handleChange} className={serviceFormInputCls} placeholder="+880 1XXX-XXXXXX" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="logo-industry" className="block text-sm font-semibold text-heading">Industry *</label>
            <input id="logo-industry" name="industry" required value={formData.industry} onChange={handleChange} className={serviceFormInputCls} placeholder="Tech, Fashion, Hospitality..." />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="logo-type" className="block text-sm font-semibold text-heading">Logo Type</label>
            <select id="logo-type" name="logoType" value={formData.logoType} onChange={handleChange} className={serviceFormInputCls}>
              <option value="Combination Mark (Icon + Wordmark)">Combination Mark (Icon + Wordmark)</option>
              <option value="Wordmark / Logotype">Wordmark / Logotype</option>
              <option value="Lettermark / Monogram">Lettermark / Monogram</option>
              <option value="Pictorial / Icon Symbol">Pictorial / Icon Symbol</option>
              <option value="Abstract Geometric Mark">Abstract Geometric Mark</option>
              <option value="Emblem / Crest">Emblem / Crest</option>
              <option value="Recommend Best Fit">Recommend Best Fit</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="logo-style" className="block text-sm font-semibold text-heading">Preferred Design Style</label>
            <select id="logo-style" name="designStyle" value={formData.designStyle} onChange={handleChange} className={serviceFormInputCls}>
              <option value="Modern & Minimalist">Modern &amp; Minimalist</option>
              <option value="Geometric & Bold">Geometric &amp; Bold</option>
              <option value="Luxury & Editorial">Luxury &amp; Editorial</option>
              <option value="Tech & Futuristic">Tech &amp; Futuristic</option>
              <option value="Warm & Organic">Warm &amp; Organic</option>
              <option value="Classic & Corporate">Classic &amp; Corporate</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="logo-desc" className="block text-sm font-semibold text-heading">Business Description *</label>
          <textarea id="logo-desc" name="businessDescription" required rows={3} value={formData.businessDescription} onChange={handleChange} className={`${serviceFormInputCls} resize-none`} placeholder="What does your business sell or solve, and how should your brand stand apart?" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="logo-colors" className="block text-sm font-semibold text-heading">Preferred Colors</label>
            <input id="logo-colors" name="preferredColors" value={formData.preferredColors} onChange={handleChange} className={serviceFormInputCls} placeholder="Cobalt & white, emerald, etc." />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="logo-personality" className="block text-sm font-semibold text-heading">Brand Personality</label>
            <input id="logo-personality" name="brandPersonality" value={formData.brandPersonality} onChange={handleChange} className={serviceFormInputCls} placeholder="Authoritative, friendly, bold..." />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="logo-audience" className="block text-sm font-semibold text-heading">Target Audience</label>
            <input id="logo-audience" name="targetAudience" value={formData.targetAudience} onChange={handleChange} className={serviceFormInputCls} placeholder="B2B founders, Gen-Z, clinics..." />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="logo-competitors" className="block text-sm font-semibold text-heading">Competitor References</label>
            <input id="logo-competitors" name="competitorReferences" value={formData.competitorReferences} onChange={handleChange} className={serviceFormInputCls} placeholder="Key competitors to differentiate from" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="logo-inspiration" className="block text-sm font-semibold text-heading">Inspiration / Reference Links</label>
            <input id="logo-inspiration" name="inspirationLinks" value={formData.inspirationLinks} onChange={handleChange} className={serviceFormInputCls} placeholder="Pinterest, Dribbble, or brand URLs you admire" />
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-semibold text-heading">Required Deliverables</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {LOGO_DESIGN_DELIVERABLE_OPTIONS.map((item) => {
              const checked = requiredDeliverables.includes(item);
              return (
                <label
                  key={item}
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
                    onChange={() => toggleDeliverable(item)}
                    className="accent-[#0284C7] w-4 h-4 shrink-0"
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="logo-package" className="block text-sm font-semibold text-heading">Selected Package *</label>
            <select id="logo-package" name="selectedPackage" value={formData.selectedPackage} onChange={handleChange} className={serviceFormInputCls}>
              {logoDesignTiers.map((tier) => (
                <option key={tier.id} value={tier.name}>
                  {tier.name} ({tier.price[currency]})
                </option>
              ))}
              <option value="Custom Brand Identity Package">Custom Brand Identity Package</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="logo-budget" className="block text-sm font-semibold text-heading">Budget ({currency}) *</label>
            <select id="logo-budget" name="budget" value={formData.budget} onChange={handleChange} className={serviceFormInputCls}>
              {budgetOptions.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="logo-deadline" className="block text-sm font-semibold text-heading">Target Deadline</label>
            <input id="logo-deadline" name="deadline" type="text" value={formData.deadline} onChange={handleChange} className={serviceFormInputCls} placeholder="e.g., 7 days / Launch next month" />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="logo-instructions" className="block text-sm font-semibold text-heading">Additional Instructions</label>
          <textarea id="logo-instructions" name="additionalInstructions" rows={3} value={formData.additionalInstructions} onChange={handleChange} className={`${serviceFormInputCls} resize-none`} placeholder="Any symbols to avoid, printing needs, packaging details, or taglines?" />
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="flex-1 min-h-[48px] bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-6 py-3.5 rounded-full text-sm sm:text-base font-extrabold transition-all shadow-sm disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer"
          >
            {status === 'submitting' ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>Submitting Brief...</span>
              </>
            ) : (
              <>
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Submit Logo &amp; Brand Brief</span>
              </>
            )}
          </button>
          <a
            href={buildDirectWhatsApp()}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#075985] hover:bg-[#0284C7] text-white text-sm font-bold transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
            <span>Discuss on WhatsApp</span>
          </a>
        </div>
      </form>
    </div>
  );
}
