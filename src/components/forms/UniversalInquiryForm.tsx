import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Loader2,
  CheckCircle2,
  Calendar,
  Mail,
  MessageCircle,
  AlertCircle,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { CONTACT_INFO } from '@/config/contact';
import {
  submitCentralizedInquiry,
  type ContactDeliveryResult,
  type InquiryType,
} from '@/lib/contactApi';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function downloadIcsEvent(dateStr: string, timeStr: string, company: string) {
  const digitsDate = dateStr.replace(/\D/g, '');
  const cleanDate =
    digitsDate.length === 8
      ? digitsDate
      : new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rawDigitsTime = timeStr.replace(/\D/g, '');
  const cleanTime = (rawDigitsTime ? rawDigitsTime.padEnd(6, '0').slice(0, 6) : '100000');
  const safeCompany = (company || 'Discovery Call')
    .replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ')
    .replace(/[,;\\]/g, ' ')
    .trim()
    .slice(0, 80);
  const start = `${cleanDate}T${cleanTime}`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Floraxen Labs//Consultation//EN',
    'BEGIN:VEVENT',
    `UID:floraxen-${Date.now()}@floraxen-labs.vercel.app`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART:${start}`,
    'DURATION:PT30M',
    `SUMMARY:Floraxen Labs AI Strategy Consultation (${safeCompany})`,
    `DESCRIPTION:30-minute discovery and automation architecture consultation with Floraxen Labs (${CONTACT_INFO.email}).`,
    'LOCATION:Online Video Call',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'floraxen-labs-consultation.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const inputCls =
  'w-full min-h-[46px] px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:border-[#0284C7] transition-all outline-none text-heading text-sm sm:text-base';

export type UniversalFormMode = 'contact' | 'consultation' | 'audit';

interface UniversalInquiryFormProps {
  mode: UniversalFormMode;
  initialInterest?: string;
  initialInquiryType?: InquiryType;
}

export default function UniversalInquiryForm({
  mode,
  initialInterest = '',
  initialInquiryType,
}: UniversalInquiryFormProps) {
  const location = useLocation();
  const isSubmittingRef = useRef(false);
  const copyTimerRef = useRef<number | null>(null);

  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted'>('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState<ContactDeliveryResult | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    country: '',
    website: '',
    interest: initialInterest,
    industry: '',
    preferredDate: '',
    preferredTime: '',
    budgetRange: '',
    challenges: '',
    goals: '',
    message: '',
    honeypot: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validate = (): string | null => {
    if (formData.name.trim().length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if ((mode === 'consultation' || mode === 'audit' || mode === 'contact') && !formData.company.trim()) {
      return mode === 'consultation'
        ? 'Please enter your business name.'
        : 'Please enter your company name.';
    }
    if (!formData.email.trim() || !EMAIL_REGEX.test(formData.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (mode === 'consultation' || mode === 'audit') {
      if (formData.phone.replace(/\D/g, '').length < 7) {
        return 'Please enter a valid phone or WhatsApp number.';
      }
    } else if (formData.phone.trim() && formData.phone.replace(/\D/g, '').length < 7) {
      return 'Please enter a valid phone number or leave it blank.';
    }

    if (formData.website.trim() && !isValidHttpUrl(formData.website.trim())) {
      return 'Website URL must start with http:// or https://.';
    }

    if (mode === 'contact') {
      if (!formData.interest) return "Please select a service you're interested in.";
      if (!formData.message.trim()) return 'Please enter a message.';
    }

    if (mode === 'consultation') {
      if (!formData.preferredDate) return 'Please select your preferred meeting date.';
      if (!formData.preferredTime) return 'Please select your preferred meeting time.';
      if (!formData.challenges.trim()) return 'Please share your current challenges or goals.';
    }

    if (mode === 'audit') {
      if (!formData.industry) return 'Please select an industry.';
      if (!formData.challenges.trim() || !formData.goals.trim()) {
        return 'Please share your current challenges and automation goals.';
      }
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

    const inquiryType: InquiryType =
      initialInquiryType ||
      (mode === 'consultation'
        ? 'consultation'
        : mode === 'audit'
          ? 'audit'
          : formData.interest === 'quote' || formData.interest === 'Request a Quote'
            ? 'quote'
            : formData.interest === 'consulting' || formData.interest === 'AI Strategy Consulting'
              ? 'strategy'
              : 'contact');

    try {
      const deliveryResult = await submitCentralizedInquiry({
        inquiryType,
        name: formData.name,
        company: formData.company,
        email: formData.email,
        phone: formData.phone,
        country: formData.country,
        website: formData.website,
        interest: formData.interest,
        industry: formData.industry,
        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTime,
        budgetRange: formData.budgetRange,
        challenges: formData.challenges,
        goals: formData.goals,
        message: formData.message,
        sourcePage: location.pathname,
        honeypot: formData.honeypot,
      });

      setResult(deliveryResult);
      setStatus('submitted');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : `Failed to submit your request. Please try again or contact us on WhatsApp (${CONTACT_INFO.whatsappDisplay}).`;
      setError(msg);
      setStatus('idle');
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const handleCopySummary = async () => {
    if (!result?.formattedMessage) return;
    try {
      await navigator.clipboard.writeText(result.formattedMessage);
      setCopiedSummary(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedSummary(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };

  const handleReset = () => {
    setResult(null);
    setError('');
    setCopiedSummary(false);
    setStatus('idle');
    setFormData({
      name: '',
      company: '',
      email: '',
      phone: '',
      country: '',
      website: '',
      interest: initialInterest,
      industry: '',
      preferredDate: '',
      preferredTime: '',
      budgetRange: '',
      challenges: '',
      goals: '',
      message: '',
      honeypot: '',
    });
  };

  if (status === 'submitted' && result) {
    const emailDelivered = result.email.sent;
    const whatsappDelivered = result.whatsapp.sent;

    const headline =
      mode === 'consultation'
        ? 'Consultation Request Logged'
        : mode === 'audit'
          ? 'Audit Request Logged'
          : 'Inquiry Ready';

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-6 sm:p-9 rounded-3xl border border-slate-200/80 shadow-sm text-left"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-slate-200/80">
          <div className="w-14 h-14 bg-sky-100 text-[#0284C7] rounded-2xl flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] mb-1">
              Ref: {result.inquiryId}
            </p>
            <h3 className="font-sugo text-2xl sm:text-3xl font-black uppercase text-heading leading-none">
              {headline}
            </h3>
          </div>
        </div>

        <div className="mt-6 space-y-3.5">
          {/* Email Channel Status */}
          <div
            className={`p-4 rounded-2xl border ${
              emailDelivered
                ? 'bg-emerald-50/70 border-emerald-200'
                : 'bg-amber-50/80 border-amber-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {emailDelivered ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-heading">
                  {emailDelivered
                    ? `Email delivered to ${CONTACT_INFO.email}`
                    : `Email fallback ready for ${CONTACT_INFO.email}`}
                </p>
                <p className="text-xs sm:text-sm text-body mt-0.5 leading-relaxed">
                  {emailDelivered
                    ? 'Our team has received a formatted copy of your submission and will respond shortly.'
                    : 'Automated server email delivery is not configured in this environment yet. Use the button below to send via your email app immediately.'}
                </p>
                {!emailDelivered && (
                  <a
                    href={result.mailtoFallbackUrl}
                    className="mt-3 inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-heading border border-slate-300 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors min-h-[40px]"
                  >
                    <Mail className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                    Send via Email App
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* WhatsApp Channel Status */}
          <div
            className={`p-4 rounded-2xl border ${
              whatsappDelivered
                ? 'bg-emerald-50/70 border-emerald-200'
                : 'bg-sky-50/80 border-sky-200'
            }`}
          >
            <div className="flex items-start gap-3">
              <MessageCircle
                className={`w-5 h-5 shrink-0 mt-0.5 ${
                  whatsappDelivered ? 'text-emerald-700' : 'text-[#0284C7]'
                }`}
                aria-hidden="true"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-heading">
                  {whatsappDelivered
                    ? `WhatsApp notification sent to ${CONTACT_INFO.whatsappDisplay}`
                    : `WhatsApp Instant Follow-Up (${CONTACT_INFO.whatsappDisplay})`}
                </p>
                <p className="text-xs sm:text-sm text-body mt-0.5 leading-relaxed">
                  {whatsappDelivered
                    ? 'A structured WhatsApp copy has also been sent automatically to Floraxen Labs.'
                    : `Automated WhatsApp Cloud API delivery is not active on the server. Tap below to open WhatsApp with your message pre-filled and press Send to message ${CONTACT_INFO.whatsappDisplay} directly.`}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <a
                    href={result.whatsapp.prefillUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold transition-colors shadow-sm min-h-[42px]"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Open WhatsApp &amp; Send</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-heading border border-slate-200 px-4 py-2.5 rounded-full text-xs font-bold transition-colors cursor-pointer min-h-[42px]"
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        Copied Summary
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy Message
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200/80 flex flex-wrap items-center gap-3">
          {mode === 'consultation' && (
            <button
              type="button"
              onClick={() =>
                downloadIcsEvent(formData.preferredDate, formData.preferredTime, formData.company)
              }
              className="inline-flex items-center justify-center gap-2 bg-[#0284C7] hover:bg-[#075985] text-white px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm transition-colors cursor-pointer min-h-[44px]"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              Add to Calendar (.ics)
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="bg-slate-100 hover:bg-slate-200 text-heading px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer min-h-[44px]"
          >
            Send Another Request
          </button>
          <Link
            to="/"
            className="text-xs sm:text-sm font-semibold text-[#0284C7] hover:underline px-2 py-2"
          >
            Return Home
          </Link>
        </div>
      </motion.div>
    );
  }

  const formHeading =
    mode === 'consultation'
      ? 'Consultation Details'
      : mode === 'audit'
        ? null
        : 'Send us a Message';

  const submitLabel =
    mode === 'consultation'
      ? 'Book Free Consultation'
      : mode === 'audit'
        ? 'Claim Your Free AI Audit'
        : 'Send Message';

  const loadingLabel =
    mode === 'consultation'
      ? 'Scheduling Consultation...'
      : mode === 'audit'
        ? 'Submitting Audit Request...'
        : 'Sending Inquiry...';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={
        mode === 'audit'
          ? 'bg-white p-6 sm:p-9 rounded-3xl border border-slate-200/80 shadow-sm'
          : 'bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm'
      }
    >
      {formHeading ? (
        <h2 className="font-krisha text-2xl tracking-wide text-heading mb-6">{formHeading}</h2>
      ) : (
        <h2 className="sr-only">Free AI Audit Request Form</h2>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5" noValidate>
        {/* Honeypot anti-spam trap */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor={`${mode}-website-trap`}>Leave this field blank</label>
          <input
            id={`${mode}-website-trap`}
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
            className="bg-red-50 text-red-700 p-4 rounded-2xl text-sm border border-red-200 font-medium space-y-2"
          >
            <p>{error}</p>
            <div className="flex flex-wrap gap-3 text-xs font-bold">
              <a
                href={CONTACT_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#0284C7]"
              >
                Message on WhatsApp ({CONTACT_INFO.whatsappDisplay})
              </a>
              <a href={`mailto:${CONTACT_INFO.email}`} className="underline text-[#0284C7]">
                Email {CONTACT_INFO.email}
              </a>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <div className="space-y-1.5">
            <label htmlFor={`${mode}-name`} className="block text-sm font-semibold text-heading">
              Full Name *
            </label>
            <input
              required
              type="text"
              id={`${mode}-name`}
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={inputCls}
              placeholder="Alex Rivera"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={`${mode}-company`} className="block text-sm font-semibold text-heading">
              {mode === 'consultation' ? 'Business Name *' : 'Company Name *'}
            </label>
            <input
              required
              type="text"
              id={`${mode}-company`}
              name="company"
              value={formData.company}
              onChange={handleChange}
              className={inputCls}
              placeholder={mode === 'audit' ? 'Your Business LLC' : 'Acme Corp'}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          <div className="space-y-1.5">
            <label htmlFor={`${mode}-email`} className="block text-sm font-semibold text-heading">
              {mode === 'audit' ? 'Work Email *' : 'Email Address *'}
            </label>
            <input
              required
              type="email"
              id={`${mode}-email`}
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={inputCls}
              placeholder="alex@company.com"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor={`${mode}-phone`} className="block text-sm font-semibold text-heading">
              {mode === 'contact' ? 'Phone / WhatsApp Number' : 'Phone / WhatsApp Number *'}
            </label>
            <input
              required={mode !== 'contact'}
              type="tel"
              id={`${mode}-phone`}
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className={inputCls}
              placeholder="+880 1XXX-XXXXXX"
            />
          </div>
        </div>

        {mode === 'contact' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div className="space-y-1.5">
                <label htmlFor="contact-country" className="block text-sm font-semibold text-heading">
                  Country
                </label>
                <input
                  type="text"
                  id="contact-country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className={inputCls}
                  placeholder="Bangladesh / United States"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="contact-interest" className="block text-sm font-semibold text-heading">
                  Service Interested In *
                </label>
                <select
                  required
                  id="contact-interest"
                  name="interest"
                  value={formData.interest}
                  onChange={handleChange}
                  className={inputCls}
                >
                  <option value="">Select a service...</option>
                  <option value="Custom AI Agents">Custom AI Agents</option>
                  <option value="Workflow Automation">Workflow Automation</option>
                  <option value="Custom Website & Digital Systems">Custom Website &amp; Digital Systems</option>
                  <option value="AI Strategy Consulting">AI Strategy Consulting</option>
                  <option value="Request a Quote">Request a Quote</option>
                  <option value="Free AI Audit">Free AI Audit</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-message" className="block text-sm font-semibold text-heading">
                Message *
              </label>
              <textarea
                required
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={4}
                className={`${inputCls} resize-none`}
                placeholder="How can we help automate or scale your business?"
              />
            </div>
          </>
        )}

        {mode === 'consultation' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div className="space-y-1.5">
                <label htmlFor="consultation-country" className="block text-sm font-semibold text-heading">
                  Country
                </label>
                <input
                  id="consultation-country"
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className={inputCls}
                  placeholder="Bangladesh / Global"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="consultation-website" className="block text-sm font-semibold text-heading">
                  Website
                </label>
                <input
                  id="consultation-website"
                  type="url"
                  name="website"
                  placeholder="https://example.com"
                  value={formData.website}
                  onChange={handleChange}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div className="space-y-1.5">
                <label htmlFor="consultation-date" className="block text-sm font-semibold text-heading">
                  Preferred Meeting Date *
                </label>
                <input
                  id="consultation-date"
                  required
                  type="date"
                  name="preferredDate"
                  value={formData.preferredDate}
                  onChange={handleChange}
                  className={inputCls}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="consultation-time" className="block text-sm font-semibold text-heading">
                  Preferred Time *
                </label>
                <input
                  id="consultation-time"
                  required
                  type="time"
                  name="preferredTime"
                  value={formData.preferredTime}
                  onChange={handleChange}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="consultation-challenges" className="block text-sm font-semibold text-heading">
                Current Challenges &amp; Project Scope *
              </label>
              <textarea
                id="consultation-challenges"
                required
                name="challenges"
                value={formData.challenges}
                onChange={handleChange}
                rows={3}
                className={`${inputCls} resize-none`}
                placeholder="Tell us what workflows or website systems you want to build..."
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="consultation-budget" className="block text-sm font-semibold text-heading">
                Budget Range (Optional)
              </label>
              <select
                id="consultation-budget"
                name="budgetRange"
                value={formData.budgetRange}
                onChange={handleChange}
                className={inputCls}
              >
                <option value="">Select a range</option>
                <option value="Under BDT 25,000">Under BDT 25,000</option>
                <option value="BDT 25,000 - BDT 100,000">BDT 25,000 - BDT 100,000</option>
                <option value="BDT 100,000 - BDT 500,000">BDT 100,000 - BDT 500,000</option>
                <option value="BDT 500,000+">BDT 500,000+</option>
              </select>
            </div>
          </>
        )}

        {mode === 'audit' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div className="space-y-1.5">
                <label htmlFor="audit-industry" className="block text-sm font-semibold text-heading">
                  Industry *
                </label>
                <select
                  id="audit-industry"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  required
                  className={inputCls}
                >
                  <option value="">Select an industry</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="E-commerce">E-commerce</option>
                  <option value="Agency / Services">Agency / Services</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="audit-website" className="block text-sm font-semibold text-heading">
                  Business Website
                </label>
                <input
                  id="audit-website"
                  name="website"
                  value={formData.website}
                  onChange={handleChange}
                  type="url"
                  className={inputCls}
                  placeholder="https://yourwebsite.com"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="audit-challenges" className="block text-sm font-semibold text-heading">
                Current Challenges *
              </label>
              <textarea
                id="audit-challenges"
                name="challenges"
                value={formData.challenges}
                onChange={handleChange}
                required
                rows={4}
                className={`${inputCls} resize-none`}
                placeholder="What repetitive tasks are slowing your team down?"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="audit-goals" className="block text-sm font-semibold text-heading">
                Business Goals *
              </label>
              <textarea
                id="audit-goals"
                name="goals"
                value={formData.goals}
                onChange={handleChange}
                required
                rows={3}
                className={`${inputCls} resize-none`}
                placeholder="What outcomes do you want to achieve with automation?"
              />
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="w-full min-h-[48px] bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-8 py-3.5 rounded-full text-sm sm:text-base font-bold transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 cursor-pointer"
        >
          {status === 'submitting' ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              {loadingLabel}
            </>
          ) : (
            <>
              <Mail className="w-4 h-4" aria-hidden="true" />
              {submitLabel}
            </>
          )}
        </button>

        <p className="text-xs text-center text-body pt-1">
          {mode === 'consultation'
            ? '30-minute discovery session · Dual-channel confirmation & WhatsApp follow-up · Zero pressure.'
            : mode === 'audit'
              ? '100% confidential · Actionable roadmap within 24 hours · Instant WhatsApp follow-up available.'
              : `Direct routing to ${CONTACT_INFO.email} + instant WhatsApp option (${CONTACT_INFO.whatsappDisplay}).`}
        </p>
      </form>
    </motion.div>
  );
}
