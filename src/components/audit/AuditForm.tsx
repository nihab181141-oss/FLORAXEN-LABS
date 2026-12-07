import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2, CheckCircle2 } from 'lucide-react';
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

const inputCls =
  'w-full min-h-[46px] px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#0284C7] focus:ring-2 focus:ring-sky-500/20 outline-none transition-all text-heading text-sm sm:text-base';

export default function AuditForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    industry: '',
    website: '',
    challenges: '',
    goals: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!formData.company.trim()) {
      setError('Please enter your company name.');
      return;
    }
    if (!EMAIL_REGEX.test(formData.email.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (formData.phone.replace(/\D/g, '').length < 7) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (!formData.industry) {
      setError('Please select an industry.');
      return;
    }
    if (formData.website.trim() && !isValidHttpUrl(formData.website.trim())) {
      setError('Business website URL must start with http:// or https://.');
      return;
    }
    if (!formData.challenges.trim() || !formData.goals.trim()) {
      setError('Please share your current challenges and automation goals.');
      return;
    }
    if (!db) {
      setError('Online audit submission storage is currently unavailable. Please email floraxen27@gmail.com.');
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'free_audits'), {
        ...formData,
        name: formData.name.trim(),
        company: formData.company.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        createdAt: serverTimestamp(),
      });
      setIsSuccess(true);
      setFormData({
        name: '',
        company: '',
        email: '',
        phone: '',
        industry: '',
        website: '',
        challenges: '',
        goals: '',
      });
    } catch {
      setError('Failed to submit request. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <section className="py-12 sm:py-16 bg-surface">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm text-center"
          >
            <div className="w-16 h-16 bg-sky-100 text-primary rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            </div>
            <h2 className="font-sugo text-3xl font-black uppercase text-heading mb-3">Request Received</h2>
            <p className="text-sm sm:text-base text-body mb-7">
              Thank you for requesting a Free AI Automation Audit. We will review your workflow details and reply within 24 hours.
            </p>
            <button
              type="button"
              onClick={() => setIsSuccess(false)}
              className="bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-7 py-3 rounded-full font-bold text-sm transition-colors cursor-pointer min-h-[44px]"
            >
              Submit Another Request
            </button>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 sm:py-16 bg-surface">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 sm:p-9 rounded-3xl border border-slate-200/80 shadow-sm"
        >
          <h2 className="sr-only">Free AI Audit Request Form</h2>
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5" noValidate>
            {error && (
              <div role="alert" className="bg-red-50 text-danger p-4 rounded-2xl text-sm border border-red-200 font-medium">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div className="space-y-1.5">
                <label htmlFor="name" className="text-sm font-semibold text-heading block">Full Name *</label>
                <input id="name" name="name" value={formData.name} onChange={handleChange} required type="text" className={inputCls} placeholder="Alex Rivera" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="company" className="text-sm font-semibold text-heading block">Company Name *</label>
                <input id="company" name="company" value={formData.company} onChange={handleChange} required type="text" className={inputCls} placeholder="Your Business LLC" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div className="space-y-1.5">
                <label htmlFor="email" className="text-sm font-semibold text-heading block">Work Email *</label>
                <input id="email" name="email" value={formData.email} onChange={handleChange} required type="email" className={inputCls} placeholder="alex@company.com" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="phone" className="text-sm font-semibold text-heading block">Phone Number *</label>
                <input id="phone" name="phone" value={formData.phone} onChange={handleChange} required type="tel" className={inputCls} placeholder="+1 (555) 000-0000" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div className="space-y-1.5">
                <label htmlFor="industry" className="text-sm font-semibold text-heading block">Industry *</label>
                <select id="industry" name="industry" value={formData.industry} onChange={handleChange} required className={inputCls}>
                  <option value="">Select an industry</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="E-commerce">E-commerce</option>
                  <option value="Agency">Agency / Services</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="website" className="text-sm font-semibold text-heading block">Business Website</label>
                <input id="website" name="website" value={formData.website} onChange={handleChange} type="url" className={inputCls} placeholder="https://yourwebsite.com" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="challenges" className="text-sm font-semibold text-heading block">Current Challenges *</label>
              <textarea id="challenges" name="challenges" value={formData.challenges} onChange={handleChange} required rows={4} className={`${inputCls} resize-none`} placeholder="What repetitive tasks are slowing you down?"></textarea>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="goals" className="text-sm font-semibold text-heading block">Business Goals *</label>
              <textarea id="goals" name="goals" value={formData.goals} onChange={handleChange} required rows={3} className={`${inputCls} resize-none`} placeholder="What do you want to achieve with automation?"></textarea>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[48px] bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-8 py-3.5 rounded-full text-sm sm:text-base font-bold transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting Request...
                </>
              ) : (
                'Request Free Audit'
              )}
            </button>
            <p className="text-xs text-center text-body pt-1">
              By submitting this form, you agree to our privacy policy. Your data stays private.
            </p>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
