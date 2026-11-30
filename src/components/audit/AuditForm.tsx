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
    goals: ''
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
        createdAt: serverTimestamp()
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
        goals: ''
      });
    } catch {
      setError('Failed to submit request. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <section className="py-24 bg-surface">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface p-12 rounded-3xl border border-border shadow-sm text-center"
          >
            <div className="w-20 h-20 bg-blue-100 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10" aria-hidden="true" />
            </div>
            <h2 className="text-3xl font-bold text-heading mb-4">Request Received!</h2>
            <p className="text-lg text-body mb-8">
              Thank you for requesting a Free AI Automation Audit. Our team will review your details and contact you within 24 hours to schedule the review.
            </p>
            <button 
              type="button"
              onClick={() => setIsSuccess(false)}
              className="bg-surface-secondary text-heading px-8 py-3 rounded-full font-semibold hover:bg-gray-200 transition-colors"
            >
              Submit Another Request
            </button>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 bg-surface">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface p-8 md:p-12 rounded-3xl border border-border shadow-sm"
        >
          <h2 className="sr-only">Free AI Audit Request Form</h2>
          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {error && (
              <div role="alert" className="bg-red-50 text-danger p-4 rounded-xl text-sm border border-red-200 font-medium">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-semibold text-heading block">Full Name *</label>
                <input id="name" name="name" value={formData.name} onChange={handleChange} required type="text" className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="John Doe" />
              </div>
              <div className="space-y-2">
                <label htmlFor="company" className="text-sm font-semibold text-heading block">Company Name *</label>
                <input id="company" name="company" value={formData.company} onChange={handleChange} required type="text" className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="Your Business LLC" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-semibold text-heading block">Work Email *</label>
                <input id="email" name="email" value={formData.email} onChange={handleChange} required type="email" className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="john@company.com" />
              </div>
              <div className="space-y-2">
                <label htmlFor="phone" className="text-sm font-semibold text-heading block">Phone Number *</label>
                <input id="phone" name="phone" value={formData.phone} onChange={handleChange} required type="tel" className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="+1 (555) 000-0000" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="industry" className="text-sm font-semibold text-heading block">Industry *</label>
                <select id="industry" name="industry" value={formData.industry} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all bg-surface">
                  <option value="">Select an industry</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="E-commerce">E-commerce</option>
                  <option value="Agency">Agency / Services</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="website" className="text-sm font-semibold text-heading block">Business Website</label>
                <input id="website" name="website" value={formData.website} onChange={handleChange} type="url" className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all" placeholder="https://yourwebsite.com" />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="challenges" className="text-sm font-semibold text-heading block">Current Challenges *</label>
              <textarea id="challenges" name="challenges" value={formData.challenges} onChange={handleChange} required rows={4} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none" placeholder="What repetitive tasks are slowing you down?"></textarea>
            </div>

            <div className="space-y-2">
              <label htmlFor="goals" className="text-sm font-semibold text-heading block">Business Goals *</label>
              <textarea id="goals" name="goals" value={formData.goals} onChange={handleChange} required rows={3} className="w-full px-4 py-3 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none" placeholder="What do you want to achieve with automation?"></textarea>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-xl text-lg font-bold transition-all shadow-[0_4px_14px_0_rgba(59,91,255,0.39)] hover:shadow-[0_6px_20px_rgba(59,91,255,0.23)] disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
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
            <p className="text-xs text-center text-body mt-4">
              By submitting this form, you agree to our privacy policy. Your data is secure and will not be shared.
            </p>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
