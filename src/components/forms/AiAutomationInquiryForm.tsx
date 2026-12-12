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

const INTEGRATION_OPTIONS = [
  'WhatsApp Business / Cloud API',
  'Instagram DMs & Comments',
  'Facebook Messenger',
  'Website Live Chat / Forms',
  'Email & Gmail Sequences',
  'LinkedIn / X Outreach',
  'Google Sheets / Calendar',
  'Custom CRM / Webhooks',
];

export default function AiAutomationInquiryForm({
  selectedPackageProp,
}: {
  selectedPackageProp?: string;
}) {
  const location = useLocation();
  const { currency, setCurrency } = useCurrency();
  const {
    omnichannelTiers,
    omnichannelSetup,
    salesAutomation,
    fullBusinessAutomation,
    aiSoftwareServices,
    websiteServices,
  } = usePricing();
  const isSubmittingRef = useRef(false);

  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted'>('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState<ContactDeliveryResult | null>(null);

  const packageOptions = useMemo(() => {
    const aiWebsiteSvcs = websiteServices.filter(
      (s) => (s.placement || (s.id === 'automation-existing-website' ? 'ai-automation' : 'web-development')) === 'ai-automation'
    );
    const aiToolSvcs = aiSoftwareServices.filter(
      (s) => (s.placement || (s.id === 'custom-crm' ? 'web-development' : 'ai-automation')) === 'ai-automation'
    );
    return [
      ...omnichannelTiers.map((t) => ({
        name: `Omnichannel ${t.name}`,
        price: `${t.price[currency]} (+ Setup ${omnichannelSetup.price[currency]})`,
      })),
      { name: salesAutomation.name, price: salesAutomation.price[currency] },
      { name: fullBusinessAutomation.name, price: fullBusinessAutomation.price[currency] },
      ...aiWebsiteSvcs.map((s) => ({ name: s.name, price: s.price[currency] })),
      ...aiToolSvcs.map((s) => ({ name: s.name, price: s.price[currency] })),
      { name: 'Custom Enterprise AI Scope', price: 'Custom Quote' },
    ];
  }, [
    omnichannelTiers,
    omnichannelSetup,
    salesAutomation,
    fullBusinessAutomation,
    websiteServices,
    aiSoftwareServices,
    currency,
  ]);

  const [formData, setFormData] = useState({
    fullName: '',
    company: '',
    email: '',
    whatsappNumber: '',
    industry: '',
    website: '',
    selectedPackage: selectedPackageProp || packageOptions[1]?.name || packageOptions[0]?.name || 'Omnichannel Growth — Pro',
    existingWorkflows: '',
    automationRequirements: '',
    budget: '',
    timeline: 'Within 14 days',
    honeypot: '',
  });

  const [selectedIntegrations, setSelectedIntegrations] = useState<string[]>([
    'WhatsApp Business / Cloud API',
    'Instagram DMs & Comments',
    'Website Live Chat / Forms',
  ]);

  useEffect(() => {
    if (selectedPackageProp) {
      setFormData((prev) => ({ ...prev, selectedPackage: selectedPackageProp }));
    }
  }, [selectedPackageProp]);

  const toggleIntegration = (item: string) => {
    setSelectedIntegrations((prev) =>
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
    if (formData.company.trim().length < 2) return 'Please enter your business name.';
    if (!EMAIL_REGEX.test(formData.email.trim())) return 'Please enter a valid email address.';
    if (formData.whatsappNumber.replace(/\D/g, '').length < 7) {
      return 'Please enter a valid WhatsApp number.';
    }
    if (formData.automationRequirements.trim().length < 5) {
      return 'Please describe what tasks or workflows you want automated.';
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
      const matchedPkg = packageOptions.find((p) => p.name === formData.selectedPackage);
      const response = await submitCentralizedInquiry({
        inquiryType: 'ai-automation',
        name: formData.fullName,
        company: formData.company,
        email: formData.email,
        phone: formData.whatsappNumber,
        industry: formData.industry,
        website: formData.website,
        interest: `${formData.selectedPackage} (${currency})`,
        budgetRange: formData.budget || (matchedPkg ? matchedPkg.price : `Scoped in ${currency}`),
        challenges: formData.existingWorkflows,
        goals: formData.automationRequirements,
        message: formData.automationRequirements,
        sourcePage: location.pathname,
        honeypot: formData.honeypot,
        serviceDetails: {
          'Preferred Currency': currency,
          'Selected AI System': formData.selectedPackage,
          'Existing Workflows & Tools': formData.existingWorkflows || 'Manual follow-ups / spreadsheets',
          'Required Integrations': selectedIntegrations.join(', ') || 'TBD on consultation',
          'Target Timeline': formData.timeline,
        },
      });
      setResult(response);
      setStatus('submitted');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Could not submit your brief. Message us directly on WhatsApp (${CONTACT_INFO.whatsappDisplay}).`
      );
      setStatus('idle');
    } finally {
      isSubmittingRef.current = false;
    }
  };

  if (status === 'submitted' && result) {
    return (
      <InquiryConfirmationPanel
        headline="AI Automation Brief Logged"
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
            System Architecture Intake
          </p>
          <h3 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-heading leading-none">
            Scope Your AI Automation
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
          <label htmlFor="ai-honeypot">Leave blank</label>
          <input id="ai-honeypot" type="text" name="honeypot" tabIndex={-1} autoComplete="off" value={formData.honeypot} onChange={handleChange} />
        </div>

        {error && (
          <div role="alert" className="bg-red-50 text-red-700 p-4 rounded-2xl text-sm border border-red-200 font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ai-fullName" className="block text-sm font-semibold text-heading">Full Name *</label>
            <input id="ai-fullName" name="fullName" required value={formData.fullName} onChange={handleChange} className={serviceFormInputCls} placeholder="Your full name" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ai-company" className="block text-sm font-semibold text-heading">Business Name *</label>
            <input id="ai-company" name="company" required value={formData.company} onChange={handleChange} className={serviceFormInputCls} placeholder="Your company" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ai-email" className="block text-sm font-semibold text-heading">Email Address *</label>
            <input id="ai-email" name="email" type="email" required value={formData.email} onChange={handleChange} className={serviceFormInputCls} placeholder="you@company.com" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ai-whatsapp" className="block text-sm font-semibold text-heading">WhatsApp Number *</label>
            <input id="ai-whatsapp" name="whatsappNumber" type="tel" required value={formData.whatsappNumber} onChange={handleChange} className={serviceFormInputCls} placeholder="+880 1XXX-XXXXXX" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ai-industry" className="block text-sm font-semibold text-heading">Industry</label>
            <input id="ai-industry" name="industry" value={formData.industry} onChange={handleChange} className={serviceFormInputCls} placeholder="Clinics, E-commerce, Agency..." />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ai-website" className="block text-sm font-semibold text-heading">Website URL (Optional)</label>
            <input id="ai-website" name="website" type="url" value={formData.website} onChange={handleChange} className={serviceFormInputCls} placeholder="https://example.com" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ai-timeline" className="block text-sm font-semibold text-heading">Target Timeline</label>
            <select id="ai-timeline" name="timeline" value={formData.timeline} onChange={handleChange} className={serviceFormInputCls}>
              <option value="Urgent (7 days)">Urgent (7 days)</option>
              <option value="Within 14 days">Within 14 days</option>
              <option value="Within 30 days">Within 30 days</option>
              <option value="Planning phase">Planning phase</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-semibold text-heading">Target Channels &amp; Integrations</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {INTEGRATION_OPTIONS.map((item) => {
              const checked = selectedIntegrations.includes(item);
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
                    onChange={() => toggleIntegration(item)}
                    className="accent-[#0284C7] w-4 h-4 shrink-0"
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ai-package" className="block text-sm font-semibold text-heading">Selected AI Plan / System *</label>
            <select id="ai-package" name="selectedPackage" value={formData.selectedPackage} onChange={handleChange} className={serviceFormInputCls}>
              {packageOptions.map((pkg) => (
                <option key={pkg.name} value={pkg.name}>
                  {pkg.name} — {pkg.price}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ai-budget" className="block text-sm font-semibold text-heading">Preferred Budget ({currency})</label>
            <input id="ai-budget" name="budget" value={formData.budget} onChange={handleChange} className={serviceFormInputCls} placeholder={`e.g., Matches selected plan (${currency})`} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="ai-existing" className="block text-sm font-semibold text-heading">Existing Workflows &amp; Tools</label>
            <textarea id="ai-existing" name="existingWorkflows" rows={3} value={formData.existingWorkflows} onChange={handleChange} className={`${serviceFormInputCls} resize-none`} placeholder="e.g., We get leads on WhatsApp/Meta and track orders manually in Google Sheets..." />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="ai-requirements" className="block text-sm font-semibold text-heading">Automation Requirements *</label>
            <textarea id="ai-requirements" name="automationRequirements" required rows={3} value={formData.automationRequirements} onChange={handleChange} className={`${serviceFormInputCls} resize-none`} placeholder="Describe anything you want automated — instant replies, lead scoring, bookings, invoices, internal ops, or custom API sync..." />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="flex-1 min-h-[48px] bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-6 py-3.5 rounded-full text-sm sm:text-base font-extrabold transition-all shadow-sm disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer"
          >
            {status === 'submitting' ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>Submitting Automation Brief...</span>
              </>
            ) : (
              <>
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Submit AI Automation Brief</span>
              </>
            )}
          </button>
          <a
            href={buildWhatsAppUrl(
              `Hello Floraxen Labs! AI Automation Inquiry from ${formData.company || 'New Business'} (${formData.selectedPackage} · ${currency})`
            )}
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
