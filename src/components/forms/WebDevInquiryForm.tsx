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

const FEATURE_OPTIONS = [
  'Responsive Custom UI',
  'Lead Capture & WhatsApp Hooks',
  'On-Page Technical SEO & Sitemap',
  'Booking / Appointment Calendar',
  'E-commerce Cart & Checkout',
  'Custom CRM / Admin Dashboard',
  'AI Chatbot Integration',
  'Speed & Bug Remediation',
];

export default function WebDevInquiryForm({
  selectedPackageProp,
  selectedCategoryProp,
}: {
  selectedPackageProp?: string;
  selectedCategoryProp?: string;
}) {
  const location = useLocation();
  const { currency, setCurrency } = useCurrency();
  const {
    aiSoftwareServices,
    businessWebsiteTiers,
    doctorPortfolio,
    webDevelopmentCategories,
    websiteServices,
  } = usePricing();
  const isSubmittingRef = useRef(false);

  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted'>('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState<ContactDeliveryResult | null>(null);

  const packageOptions = useMemo(() => {
    const webSvcs = websiteServices.filter(
      (s) => (s.placement || (s.id === 'automation-existing-website' ? 'ai-automation' : 'web-development')) === 'web-development'
    );
    const webSoftSvcs = aiSoftwareServices.filter(
      (s) => (s.placement || (s.id === 'custom-crm' ? 'web-development' : 'ai-automation')) === 'web-development'
    );
    return [
      ...businessWebsiteTiers.map((t) => ({
        name: `Business Website — ${t.name} (${t.pages})`,
        price: t.price[currency],
      })),
      ...webSvcs.map((s) => ({ name: s.name, price: s.price[currency] })),
      ...webSoftSvcs.map((s) => ({ name: s.name, price: s.price[currency] })),
      {
        name: doctorPortfolio.name,
        price: `${doctorPortfolio.offer[currency]} launch (+ ${doctorPortfolio.monthly[currency]})`,
      },
      { name: 'Custom E-commerce / Booking / Web App Quote', price: 'Custom Scoped Quote' },
    ];
  }, [businessWebsiteTiers, websiteServices, aiSoftwareServices, doctorPortfolio, currency]);

  const defaultTier = businessWebsiteTiers.find((t) => t.recommended) || businessWebsiteTiers[1] || businessWebsiteTiers[0];

  const [formData, setFormData] = useState({
    fullName: '',
    company: '',
    email: '',
    whatsappNumber: '',
    projectType: selectedCategoryProp || webDevelopmentCategories[1]?.name || webDevelopmentCategories[0]?.name || 'Business Websites',
    selectedPackage: selectedPackageProp || (defaultTier ? `Business Website — ${defaultTier.name} (${defaultTier.pages})` : packageOptions[0]?.name || 'Custom E-commerce / Booking / Web App Quote'),
    pagesCount: '5–7 pages',
    integrations: '',
    referenceUrls: '',
    budget: '',
    deadline: '',
    projectNotes: '',
    honeypot: '',
  });

  const [requiredFeatures, setRequiredFeatures] = useState<string[]>([
    'Responsive Custom UI',
    'Lead Capture & WhatsApp Hooks',
    'On-Page Technical SEO & Sitemap',
  ]);

  useEffect(() => {
    if (selectedPackageProp || selectedCategoryProp) {
      setFormData((prev) => ({
        ...prev,
        ...(selectedPackageProp ? { selectedPackage: selectedPackageProp } : {}),
        ...(selectedCategoryProp ? { projectType: selectedCategoryProp } : {}),
      }));
    }
  }, [selectedPackageProp, selectedCategoryProp]);

  const toggleFeature = (item: string) => {
    setRequiredFeatures((prev) =>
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
    if (formData.company.trim().length < 2) return 'Please enter your company or project name.';
    if (!EMAIL_REGEX.test(formData.email.trim())) return 'Please enter a valid email address.';
    if (formData.whatsappNumber.replace(/\D/g, '').length < 7) {
      return 'Please enter a valid WhatsApp number.';
    }
    if (formData.projectNotes.trim().length < 5) {
      return 'Please share details about your website pages or features.';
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
        inquiryType: 'web-development',
        name: formData.fullName,
        company: formData.company,
        email: formData.email,
        phone: formData.whatsappNumber,
        interest: `${formData.projectType} · ${formData.selectedPackage} (${currency})`,
        budgetRange: formData.budget || (matchedPkg ? matchedPkg.price : `Scoped in ${currency}`),
        message: formData.projectNotes,
        sourcePage: location.pathname,
        honeypot: formData.honeypot,
        serviceDetails: {
          'Preferred Currency': currency,
          'Project Category': formData.projectType,
          'Selected Plan / Service': formData.selectedPackage,
          'Estimated Pages': formData.pagesCount || 'Not specified',
          'Required Features': requiredFeatures.join(', ') || 'Standard responsive build',
          'Required Integrations': formData.integrations || 'None specified',
          'Reference Websites': formData.referenceUrls || 'None listed',
          'Target Deadline': formData.deadline || 'Flexible',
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
        headline="Web Development Brief Logged"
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
            Project Scope &amp; Technical Intake
          </p>
          <h3 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-heading leading-none">
            Start Your Web Development Project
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
          <label htmlFor="web-honeypot">Leave blank</label>
          <input id="web-honeypot" type="text" name="honeypot" tabIndex={-1} autoComplete="off" value={formData.honeypot} onChange={handleChange} />
        </div>

        {error && (
          <div role="alert" className="bg-red-50 text-red-700 p-4 rounded-2xl text-sm border border-red-200 font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="web-fullName" className="block text-sm font-semibold text-heading">Full Name *</label>
            <input id="web-fullName" name="fullName" required value={formData.fullName} onChange={handleChange} className={serviceFormInputCls} placeholder="Your full name" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="web-company" className="block text-sm font-semibold text-heading">Company / Project Name *</label>
            <input id="web-company" name="company" required value={formData.company} onChange={handleChange} className={serviceFormInputCls} placeholder="Business or brand name" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="web-email" className="block text-sm font-semibold text-heading">Email Address *</label>
            <input id="web-email" name="email" type="email" required value={formData.email} onChange={handleChange} className={serviceFormInputCls} placeholder="you@company.com" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="web-whatsapp" className="block text-sm font-semibold text-heading">WhatsApp Number *</label>
            <input id="web-whatsapp" name="whatsappNumber" type="tel" required value={formData.whatsappNumber} onChange={handleChange} className={serviceFormInputCls} placeholder="+880 1XXX-XXXXXX" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="web-type" className="block text-sm font-semibold text-heading">Project Category *</label>
            <select id="web-type" name="projectType" value={formData.projectType} onChange={handleChange} className={serviceFormInputCls}>
              {webDevelopmentCategories.map((cat) => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="web-package" className="block text-sm font-semibold text-heading">Selected Plan / Tier *</label>
            <select id="web-package" name="selectedPackage" value={formData.selectedPackage} onChange={handleChange} className={serviceFormInputCls}>
              {packageOptions.map((pkg) => (
                <option key={pkg.name} value={pkg.name}>
                  {pkg.name} — {pkg.price}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-sm font-semibold text-heading">Required Features</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {FEATURE_OPTIONS.map((feat) => {
              const checked = requiredFeatures.includes(feat);
              return (
                <label
                  key={feat}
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
                    onChange={() => toggleFeature(feat)}
                    className="accent-[#0284C7] w-4 h-4 shrink-0"
                  />
                  <span>{feat}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="web-pages" className="block text-sm font-semibold text-heading">Estimated Pages</label>
            <input id="web-pages" name="pagesCount" value={formData.pagesCount} onChange={handleChange} className={serviceFormInputCls} placeholder="e.g., 1 page / 5-7 pages / 12+" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="web-budget" className="block text-sm font-semibold text-heading">Preferred Budget ({currency})</label>
            <input id="web-budget" name="budget" value={formData.budget} onChange={handleChange} className={serviceFormInputCls} placeholder={`Selected tier or custom (${currency})`} />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="web-deadline" className="block text-sm font-semibold text-heading">Target Deadline</label>
            <input id="web-deadline" name="deadline" value={formData.deadline} onChange={handleChange} className={serviceFormInputCls} placeholder="e.g., 2 weeks / Specific date" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="web-integrations" className="block text-sm font-semibold text-heading">Required Integrations</label>
            <input id="web-integrations" name="integrations" value={formData.integrations} onChange={handleChange} className={serviceFormInputCls} placeholder="Payment gateway, WhatsApp, CRM, booking..." />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="web-refs" className="block text-sm font-semibold text-heading">Reference / Existing Website URLs</label>
            <input id="web-refs" name="referenceUrls" value={formData.referenceUrls} onChange={handleChange} className={serviceFormInputCls} placeholder="URLs of inspiration or current site" />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="web-notes" className="block text-sm font-semibold text-heading">Project Requirements &amp; Details *</label>
          <textarea id="web-notes" name="projectNotes" required rows={3} value={formData.projectNotes} onChange={handleChange} className={`${serviceFormInputCls} resize-none`} placeholder="Share your site goals, specific pages needed, e-commerce or hotel booking requirements..." />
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
                <span>Submitting Project Brief...</span>
              </>
            ) : (
              <>
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Submit Web Project Brief</span>
              </>
            )}
          </button>
          <a
            href={buildWhatsAppUrl(
              `Hello Floraxen Labs! Web Development Inquiry from ${formData.company || 'New Client'} (${formData.projectType} · ${currency})`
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
