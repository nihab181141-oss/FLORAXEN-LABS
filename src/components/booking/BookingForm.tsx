import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2, CheckCircle2, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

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
  const cleanDate = dateStr.replace(/-/g, '') || new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const cleanTime = (timeStr ? timeStr.replace(/:/g, '') : '1000') + '00';
  const start = `${cleanDate}T${cleanTime}`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Floraxen Labs//Consultation//EN',
    'BEGIN:VEVENT',
    `UID:floraxen-${Date.now()}@floraxenlabs.com`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART:${start}`,
    'DURATION:PT30M',
    `SUMMARY:Floraxen Labs AI Strategy Consultation (${company || 'Discovery Call'})`,
    'DESCRIPTION:30-minute discovery and automation architecture consultation with Floraxen Labs.',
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

export default function BookingForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    company: '',
    email: '',
    phone: '',
    country: '',
    website: '',
    preferredDate: '',
    preferredTime: '',
    challenges: '',
    budgetRange: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.firstName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!EMAIL_REGEX.test(formData.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (formData.phone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (formData.website.trim() && !isValidHttpUrl(formData.website.trim())) {
      setError('Website URL must start with http:// or https://.');
      return;
    }
    if (!db) {
      setError('Online booking storage is currently unavailable. Please email support@floraxenlabs.com or message us on WhatsApp.');
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'consultations'), {
        ...formData,
        firstName: formData.firstName.trim(),
        company: formData.company.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        createdAt: serverTimestamp(),
      });
      setIsSuccess(true);
    } catch {
      setError('Failed to submit the form. Please try again or contact us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-surface p-12 rounded-3xl border border-border shadow-sm text-center"
      >
        <div className="w-20 h-20 bg-blue-100 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10" aria-hidden="true" />
        </div>
        <h2 className="text-3xl font-bold text-heading mb-4">Meeting Requested!</h2>
        <p className="text-lg text-body mb-8">
          Thank you for reaching out. We have received your consultation request and will confirm the meeting time via email shortly.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => downloadIcsEvent(formData.preferredDate, formData.preferredTime, formData.company)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary text-white px-6 py-3 rounded-full font-semibold hover:bg-primary-hover transition-colors"
          >
            <Calendar className="w-5 h-5" aria-hidden="true" />
            Add to Calendar
          </button>
          <Link to="/" className="w-full sm:w-auto bg-surface-secondary text-heading px-6 py-3 rounded-full font-semibold hover:bg-gray-200 transition-colors">
            Return Home
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-surface p-8 md:p-10 rounded-3xl border border-border shadow-sm"
    >
      <h2 className="text-2xl font-bold text-heading mb-8">Consultation Details</h2>
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {error && (
          <div role="alert" className="bg-red-50 text-danger p-4 rounded-xl text-sm border border-red-200 font-medium">
            {error}
          </div>
        )}

        {/* Personal Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="booking-firstName" className="text-sm font-semibold text-heading block">Full Name *</label>
            <input id="booking-firstName" required type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
          </div>
          <div className="space-y-2">
            <label htmlFor="booking-company" className="text-sm font-semibold text-heading block">Business Name *</label>
            <input id="booking-company" required type="text" name="company" value={formData.company} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
          </div>
        </div>

        {/* Contact */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="booking-email" className="text-sm font-semibold text-heading block">Email *</label>
            <input id="booking-email" required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
          </div>
          <div className="space-y-2">
            <label htmlFor="booking-phone" className="text-sm font-semibold text-heading block">Phone Number *</label>
            <input id="booking-phone" required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
          </div>
        </div>

        {/* Location & Industry */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="booking-country" className="text-sm font-semibold text-heading block">Country</label>
            <input id="booking-country" type="text" name="country" value={formData.country} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
          </div>
          <div className="space-y-2">
            <label htmlFor="booking-website" className="text-sm font-semibold text-heading block">Website</label>
            <input id="booking-website" type="url" name="website" placeholder="https://example.com" value={formData.website} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
          </div>
        </div>

        {/* Scheduling */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="booking-preferredDate" className="text-sm font-semibold text-heading block">Preferred Meeting Date *</label>
            <input id="booking-preferredDate" required type="date" name="preferredDate" value={formData.preferredDate} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-body bg-surface" />
          </div>
          <div className="space-y-2">
            <label htmlFor="booking-preferredTime" className="text-sm font-semibold text-heading block">Preferred Time *</label>
            <input id="booking-preferredTime" required type="time" name="preferredTime" value={formData.preferredTime} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-body bg-surface" />
          </div>
        </div>

        {/* Details */}
        <div className="space-y-2">
          <label htmlFor="booking-challenges" className="text-sm font-semibold text-heading block">Current Challenges *</label>
          <textarea id="booking-challenges" required name="challenges" value={formData.challenges} onChange={handleChange} rows={3} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none" />
        </div>

        <div className="space-y-2">
          <label htmlFor="booking-budgetRange" className="text-sm font-semibold text-heading block">Budget Range (Optional)</label>
          <select id="booking-budgetRange" name="budgetRange" value={formData.budgetRange} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-body bg-surface">
            <option value="">Select a range</option>
            <option value="under_100k">Under ৳100,000</option>
            <option value="100k_500k">৳100,000 - ৳500,000</option>
            <option value="500k_plus">৳500,000+</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-xl text-lg font-bold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.39)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.23)] disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              Scheduling...
            </>
          ) : (
            'Book Consultation'
          )}
        </button>
      </form>
    </motion.div>
  );
}
