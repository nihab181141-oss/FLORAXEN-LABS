import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { buildWhatsAppUrl, CONTACT_INFO } from '@/config/contact';
import { submitCentralizedInquiry, type ContactDeliveryResult } from '@/lib/contactApi';
import { InquiryConfirmationPanel, serviceFormInputCls } from '@/components/forms/InquiryConfirmationPanel';
import { cn } from '@/lib/utils';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INDUSTRY_OPTIONS = [
  'Hotels and Resorts',
  'Hospitals and Clinics',
  'Restaurants and Cafés',
  'Real Estate',
  'E-commerce',
  'Educational Institutions',
  'Travel Agencies',
  'Automotive Businesses',
  'Financial Services',
  'Law Firms',
  'Logistics and Transportation',
  'Corporate Organizations',
  'Property Management',
  'Beauty and Wellness',
  'Other Custom Businesses',
];

const INTEGRATION_CHOICES = [
  'Twilio / SIP Telephony',
  'Google Calendar Scheduling',
  'HubSpot / Custom CRM',
  'Supabase / Firebase Database',
  'n8n / Custom Webhooks & APIs',
  'WhatsApp / Email Follow-ups',
];

interface AvailabilitySlot {
  label: string;
  isoStart: string;
  isoEnd: string;
  available: boolean;
  reason?: string;
}

interface AvailabilityResponse {
  ok: boolean;
  error?: string;
  timezone?: string;
  googleCalendarConfigured: boolean;
  configurationRequired?: string[];
  note?: string;
  slots?: AvailabilitySlot[];
}

function getDefaultTomorrowIsoDate(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return tomorrow.toISOString().slice(0, 10);
}

export default function VoiceConsultationForm() {
  const location = useLocation();
  const isSubmittingRef = useRef(false);

  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted'>('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState<ContactDeliveryResult | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    companyName: '',
    businessWebsite: '',
    businessEmail: '',
    phoneNumber: '',
    country: '',
    industry: INDUSTRY_OPTIONS[0],
    agentType: 'Inbound Voice Agent',
    monthlyCallVolume: '250 – 1,000 calls / month',
    requiredLanguages: 'English',
    mainRequirements: '',
    preferredDate: getDefaultTomorrowIsoDate(),
    preferredTimeSlot: '10:00 AM (BDT / UTC+6)',
    additionalInfo: '',
    honeypot: '',
  });

  const [selectedIntegrations, setSelectedIntegrations] = useState<string[]>([
    'Twilio / SIP Telephony',
    'Google Calendar Scheduling',
  ]);
  const [customIntegrationNote, setCustomIntegrationNote] = useState('');

  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityData, setAvailabilityData] = useState<AvailabilityResponse | null>(null);
  const [availabilityError, setAvailabilityError] = useState('');

  useEffect(() => {
    const selectedDate = formData.preferredDate.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      setAvailabilityData(null);
      return;
    }

    const controller = new AbortController();
    setAvailabilityLoading(true);
    setAvailabilityError('');

    fetch(`/api/availability?date=${encodeURIComponent(selectedDate)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as AvailabilityResponse | null;
        if (!res.ok || !json?.ok) {
          throw new Error(json?.error || `Could not check availability (HTTP ${res.status}).`);
        }
        setAvailabilityData(json);
        const firstOpen = json.slots?.find((s) => s.available);
        if (firstOpen) {
          setFormData((prev) => {
            const currentStillValid = json.slots?.some(
              (s) => s.label === prev.preferredTimeSlot && s.available
            );
            return currentStillValid
              ? prev
              : { ...prev, preferredTimeSlot: firstOpen.label };
          });
        }
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setAvailabilityData(null);
        setAvailabilityError(
          err instanceof Error ? err.message : 'Could not fetch meeting availability.'
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setAvailabilityLoading(false);
        }
      });

    return () => controller.abort();
  }, [formData.preferredDate]);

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
    if (formData.companyName.trim().length < 2) return 'Please enter your company or business name.';
    if (formData.businessWebsite.trim() && !/^https?:\/\//i.test(formData.businessWebsite.trim())) {
      return 'Business website URL must start with http:// or https://.';
    }
    if (!EMAIL_REGEX.test(formData.businessEmail.trim())) {
      return 'Please enter a valid business email address.';
    }
    if (formData.phoneNumber.replace(/\D/g, '').length < 7) {
      return 'Please enter a valid phone or WhatsApp number.';
    }
    if (formData.country.trim().length < 2) return 'Please enter your country.';
    if (formData.requiredLanguages.trim().length < 2) {
      return 'Please enter required languages for your voice agent.';
    }
    if (formData.mainRequirements.trim().length < 10) {
      return 'Please describe your main business requirements (at least 10 characters).';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(formData.preferredDate.trim())) {
      return 'Please select a valid preferred meeting date.';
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

    const integrationsList = [
      ...selectedIntegrations,
      ...(customIntegrationNote.trim() ? [customIntegrationNote.trim()] : []),
    ];
    const integrationsSummary =
      integrationsList.length > 0 ? integrationsList.join(', ') : 'To be evaluated during discovery';

    try {
      const response = await submitCentralizedInquiry({
        inquiryType: 'voice-agents',
        name: formData.fullName,
        company: formData.companyName,
        website: formData.businessWebsite,
        email: formData.businessEmail,
        phone: formData.phoneNumber,
        country: formData.country,
        industry: formData.industry,
        interest: `Voice Agents — ${formData.agentType}`,
        agentType: formData.agentType,
        callVolume: formData.monthlyCallVolume,
        languages: formData.requiredLanguages,
        integrations: integrationsSummary,
        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTimeSlot,
        budgetRange: 'Custom Quotation',
        challenges: formData.mainRequirements,
        goals: formData.mainRequirements,
        message: formData.additionalInfo,
        sourcePage: location.pathname || '/voice-agents',
        honeypot: formData.honeypot,
        requirePersistentStorage: true,
        serviceDetails: {
          'Type of Voice Agent': formData.agentType,
          'Estimated Monthly Call Volume': formData.monthlyCallVolume,
          'Required Languages': formData.requiredLanguages,
          'Desired Integrations': integrationsSummary,
          'Preferred Meeting Slot': `${formData.preferredDate} · ${formData.preferredTimeSlot}`,
          'Google Calendar Status': availabilityData?.googleCalendarConfigured
            ? 'Live slot checked against Google Calendar'
            : 'Provisional slot pending team confirmation',
        },
      });
      setResult(response);
      setStatus('submitted');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Could not submit your consultation request. Please contact us on WhatsApp (${CONTACT_INFO.whatsappDisplay}).`
      );
      setStatus('idle');
    } finally {
      isSubmittingRef.current = false;
    }
  };

  if (status === 'submitted' && result) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl bg-[#ECFCCB] border border-lime-300/80 p-4 sm:p-5 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#075985] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-heading leading-relaxed">
            <p className="font-extrabold">Voice Agents Consultation Request Saved</p>
            <p className="text-body mt-0.5">
              Your brief is stored in our consultation queue ({result.inquiryId}).{' '}
              {result.email.clientConfirmationSent
                ? `A confirmation email was sent to ${formData.businessEmail}.`
                : result.email.sent
                  ? 'Our team received your consultation brief and will follow up to confirm your meeting slot.'
                  : 'Use the email or WhatsApp option below if you also want an immediate direct copy.'}
            </p>
          </div>
        </div>

        <InquiryConfirmationPanel
          headline="Strategy Meeting Request Logged"
          result={result}
          onReset={() => {
            setResult(null);
            setStatus('idle');
            setError('');
          }}
        />
      </div>
    );
  }

  return (
    <div className="bg-white p-6 sm:p-8 lg:p-10 rounded-3xl border border-slate-200/90 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200/80">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-1">
            Custom Consultation &amp; Quotation Request
          </p>
          <h3 className="font-sugo text-3xl sm:text-4xl font-black uppercase text-heading leading-none">
            Discuss Your Voice Agents Project
          </h3>
        </div>
        <p className="text-xs font-semibold text-slate-600 max-w-xs leading-relaxed">
          Tailored architecture &amp; custom quotation prepared from your business workflows.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="hidden" aria-hidden="true">
          <label htmlFor="va-honeypot">Leave blank</label>
          <input
            id="va-honeypot"
            type="text"
            name="honeypot"
            tabIndex={-1}
            autoComplete="off"
            value={formData.honeypot}
            onChange={handleChange}
          />
        </div>

        {error && (
          <div
            role="alert"
            className="bg-red-50 text-red-700 p-4 rounded-2xl text-sm border border-red-200 font-medium flex items-start gap-2.5"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Row 1: Name & Company */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="va-fullName" className="block text-sm font-semibold text-heading">
              1. Full Name *
            </label>
            <input
              id="va-fullName"
              name="fullName"
              required
              value={formData.fullName}
              onChange={handleChange}
              className={serviceFormInputCls}
              placeholder="Your full name"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="va-companyName" className="block text-sm font-semibold text-heading">
              2. Company / Business Name *
            </label>
            <input
              id="va-companyName"
              name="companyName"
              required
              value={formData.companyName}
              onChange={handleChange}
              className={serviceFormInputCls}
              placeholder="Your company or organization"
            />
          </div>
        </div>

        {/* Row 2: Website, Business Email, Phone */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="va-website" className="block text-sm font-semibold text-heading">
              3. Business Website
            </label>
            <input
              id="va-website"
              name="businessWebsite"
              type="url"
              value={formData.businessWebsite}
              onChange={handleChange}
              className={serviceFormInputCls}
              placeholder="https://yourbusiness.com"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="va-email" className="block text-sm font-semibold text-heading">
              4. Business Email *
            </label>
            <input
              id="va-email"
              name="businessEmail"
              type="email"
              required
              value={formData.businessEmail}
              onChange={handleChange}
              className={serviceFormInputCls}
              placeholder="name@company.com"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="va-phone" className="block text-sm font-semibold text-heading">
              5. Phone Number *
            </label>
            <input
              id="va-phone"
              name="phoneNumber"
              type="tel"
              required
              value={formData.phoneNumber}
              onChange={handleChange}
              className={serviceFormInputCls}
              placeholder="+880 1XXX-XXXXXX"
            />
          </div>
        </div>

        {/* Row 3: Country, Industry, Agent Type */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="va-country" className="block text-sm font-semibold text-heading">
              6. Country *
            </label>
            <input
              id="va-country"
              name="country"
              required
              value={formData.country}
              onChange={handleChange}
              className={serviceFormInputCls}
              placeholder="Bangladesh, UAE, UK, USA..."
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="va-industry" className="block text-sm font-semibold text-heading">
              7. Industry *
            </label>
            <select
              id="va-industry"
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              className={serviceFormInputCls}
            >
              {INDUSTRY_OPTIONS.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="va-agentType" className="block text-sm font-semibold text-heading">
              8. Type of Voice Agent *
            </label>
            <select
              id="va-agentType"
              name="agentType"
              value={formData.agentType}
              onChange={handleChange}
              className={serviceFormInputCls}
            >
              <option value="Inbound Voice Agent">Inbound Voice Agent</option>
              <option value="Outbound Voice Agent">Outbound Voice Agent</option>
              <option value="Both Inbound & Outbound">Both Inbound &amp; Outbound</option>
            </select>
          </div>
        </div>

        {/* Row 4: Call Volume & Required Languages */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="va-volume" className="block text-sm font-semibold text-heading">
              9. Estimated Monthly Call Volume *
            </label>
            <select
              id="va-volume"
              name="monthlyCallVolume"
              value={formData.monthlyCallVolume}
              onChange={handleChange}
              className={serviceFormInputCls}
            >
              <option value="Under 250 calls / month">Under 250 calls / month</option>
              <option value="250 – 1,000 calls / month">250 – 1,000 calls / month</option>
              <option value="1,000 – 5,000 calls / month">1,000 – 5,000 calls / month</option>
              <option value="5,000+ calls / month">5,000+ calls / month</option>
              <option value="Not sure yet / Seasonal volume">Not sure yet / Seasonal volume</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="va-languages" className="block text-sm font-semibold text-heading">
              10. Required Languages *
            </label>
            <input
              id="va-languages"
              name="requiredLanguages"
              required
              value={formData.requiredLanguages}
              onChange={handleChange}
              className={serviceFormInputCls}
              placeholder="e.g., English, Bengali, Arabic"
            />
          </div>
        </div>

        {/* Field 11: Desired Integrations */}
        <div className="space-y-2.5">
          <span className="block text-sm font-semibold text-heading">
            11. Desired Integrations
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {INTEGRATION_CHOICES.map((item) => {
              const checked = selectedIntegrations.includes(item);
              return (
                <label
                  key={item}
                  className={cn(
                    'flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer transition-colors',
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
          <input
            type="text"
            aria-label="Other custom integrations or CRM names"
            value={customIntegrationNote}
            onChange={(e) => setCustomIntegrationNote(e.target.value)}
            className={serviceFormInputCls}
            placeholder="Any other PMS, EHR, ERP, or custom API you want connected (optional)"
          />
        </div>

        {/* Field 12: Main Business Requirements */}
        <div className="space-y-1.5">
          <label htmlFor="va-requirements" className="block text-sm font-semibold text-heading">
            12. Main Business Requirements *
          </label>
          <textarea
            id="va-requirements"
            name="mainRequirements"
            required
            rows={4}
            value={formData.mainRequirements}
            onChange={handleChange}
            className={`${serviceFormInputCls} resize-y`}
            placeholder="Describe what calls the agent should handle, booking or qualification steps, escalation conditions, and operating hours..."
          />
        </div>

        {/* Field 13: Preferred Meeting Date + Availability Slot Check */}
        <div className="rounded-2xl bg-[#F4F9FD] border border-sky-200/80 p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div className="space-y-1.5">
              <label htmlFor="va-date" className="block text-sm font-semibold text-heading">
                13. Preferred Meeting Date *
              </label>
              <div className="relative">
                <input
                  id="va-date"
                  name="preferredDate"
                  type="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  value={formData.preferredDate}
                  onChange={handleChange}
                  className={serviceFormInputCls}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-semibold text-heading">
                Consultation Time Window
              </span>
              {availabilityLoading ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0284C7] py-3">
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Checking consultation slots...</span>
                </div>
              ) : availabilityError ? (
                <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
                  {availabilityError}
                </p>
              ) : availabilityData?.slots ? (
                <div className="grid grid-cols-2 gap-2">
                  {availabilityData.slots.map((slot) => {
                    const selected = formData.preferredTimeSlot === slot.label;
                    return (
                      <button
                        key={slot.isoStart}
                        type="button"
                        disabled={!slot.available}
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, preferredTimeSlot: slot.label }))
                        }
                        className={cn(
                          'px-3 py-2 rounded-xl border text-xs font-bold text-left transition-all cursor-pointer flex items-center gap-1.5',
                          !slot.available
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through'
                            : selected
                              ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-xs'
                              : 'bg-white border-sky-200 text-heading hover:border-[#0284C7]'
                        )}
                      >
                        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{slot.label}</span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>

          {availabilityData?.note && (
            <div className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed">
              <Calendar className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{availabilityData.note}</span>
            </div>
          )}
        </div>

        {/* Field 14: Additional Information */}
        <div className="space-y-1.5">
          <label htmlFor="va-additional" className="block text-sm font-semibold text-heading">
            14. Additional Information
          </label>
          <textarea
            id="va-additional"
            name="additionalInfo"
            rows={3}
            value={formData.additionalInfo}
            onChange={handleChange}
            className={`${serviceFormInputCls} resize-y`}
            placeholder="Share target launch window, existing phone provider, security requirements, or questions for our team..."
          />
        </div>

        {/* Submit & Direct Fallback Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="flex-1 min-h-[48px] bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-6 py-3.5 rounded-full text-sm sm:text-base font-extrabold transition-all shadow-sm disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer"
          >
            {status === 'submitting' ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>Submitting Strategy Request...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Book Strategy Meeting &amp; Request Quote</span>
              </>
            )}
          </button>

          <a
            href={buildWhatsAppUrl(
              `Hello Floraxen Labs! Voice Agents Inquiry from ${formData.companyName || 'New Business'} (${formData.industry} · ${formData.agentType})`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#075985] hover:bg-[#0284C7] text-white text-sm font-bold transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 text-[#CEFB3D]" aria-hidden="true" />
            <span>Discuss on WhatsApp</span>
          </a>
        </div>

        <p className="text-xs text-slate-500 flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5 text-[#0284C7] shrink-0" aria-hidden="true" />
          <span>
            Requests are stored directly in our consultation queue and routed to{' '}
            <span className="font-semibold text-heading">{CONTACT_INFO.email}</span>.
          </span>
        </p>
      </form>
    </div>
  );
}
