import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2, CheckCircle2, Mail } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const CONTACT_EMAIL = 'floraxen27@gmail.com';

// Human-readable labels for each form field, used to build the email body
// dynamically — add a field here (and to formData below) and it will
// automatically be included, so the mailto body can never fall out of
// sync with the actual form fields.
const FIELD_LABELS: Record<string, string> = {
  name: 'Name',
  company: 'Company',
  email: 'Email',
  phone: 'Phone',
  country: 'Country',
  interest: 'Service Interested In',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactFormSection() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'opened'>('idle');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    country: '',
    interest: '',
    message: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validate = (): string | null => {
    if (!formData.name.trim()) return 'Please enter your name.';
    if (!formData.company.trim()) return 'Please enter your company.';
    if (!formData.email.trim() || !EMAIL_REGEX.test(formData.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!formData.interest) return 'Please select a service you\'re interested in.';
    if (!formData.message.trim()) return 'Please enter a message.';
    return null;
  };

  const buildMailto = () => {
    const subject = `New Contact Message — ${formData.name.trim()}`;

    const lines: string[] = [];
    (Object.keys(FIELD_LABELS) as (keyof typeof FIELD_LABELS)[]).forEach((key) => {
      const value = formData[key as keyof typeof formData];
      if (value && value.trim()) {
        lines.push(`${FIELD_LABELS[key]}: ${value.trim()}`);
      }
    });
    lines.push('', 'Message:', formData.message.trim());

    const body = lines.join('\n');
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setStatus('submitting');

    // Best-effort lead capture — this should never block opening the
    // visitor's email client, which is the actual delivery mechanism here.
    if (db) {
      try {
        await addDoc(collection(db, 'contact_messages'), {
          ...formData,
          createdAt: serverTimestamp()
        });
      } catch (err) {
        console.error('Failed to save contact message to Firestore:', err);
      }
    }

    window.location.href = buildMailto();
    setStatus('opened');
  };

  const handleReset = () => {
    setStatus('idle');
    setFormData({ name: '', company: '', email: '', phone: '', country: '', interest: '', message: '' });
  };

  if (status === 'opened') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-surface p-8 md:p-12 rounded-3xl border border-border shadow-sm flex flex-col items-center justify-center text-center h-full min-h-[400px]"
      >
        <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-2xl font-bold text-heading mb-2">Almost Done — Check Your Email App</h3>
        <p className="text-body max-w-sm mx-auto">
          We've opened your email app with your message pre-filled and addressed to {CONTACT_EMAIL}. Just hit send there to reach us.
        </p>
        <button
          onClick={handleReset}
          className="mt-8 text-primary font-semibold hover:text-primary-hover"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <div className="bg-surface p-8 md:p-12 rounded-3xl border border-border shadow-sm">
      <h2 className="text-2xl font-bold text-heading mb-8">Send us a Message</h2>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {error && (
          <div role="alert" className="bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-100">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm font-medium text-heading">Full Name *</label>
            <input required type="text" id="name" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border bg-surface-secondary focus:bg-surface focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" placeholder="John Doe" />
          </div>
          <div className="space-y-2">
            <label htmlFor="company" className="block text-sm font-medium text-heading">Company *</label>
            <input required type="text" id="company" name="company" value={formData.company} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border bg-surface-secondary focus:bg-surface focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" placeholder="Acme Corp" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-heading">Email Address *</label>
            <input required type="email" id="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border bg-surface-secondary focus:bg-surface focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" placeholder="john@example.com" />
          </div>
          <div className="space-y-2">
            <label htmlFor="phone" className="block text-sm font-medium text-heading">Phone Number</label>
            <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border bg-surface-secondary focus:bg-surface focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" placeholder="+1 (555) 000-0000" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label htmlFor="country" className="block text-sm font-medium text-heading">Country</label>
            <input type="text" id="country" name="country" value={formData.country} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border bg-surface-secondary focus:bg-surface focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none" placeholder="United States" />
          </div>
          <div className="space-y-2">
            <label htmlFor="interest" className="block text-sm font-medium text-heading">Service Interested In *</label>
            <select required id="interest" name="interest" value={formData.interest} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-border bg-surface-secondary focus:bg-surface focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none text-heading">
              <option value="">Select a service...</option>
              <option value="ai-agents">Custom AI Agents</option>
              <option value="workflow">Workflow Automation</option>
              <option value="consulting">AI Strategy Consulting</option>
              <option value="audit">Free AI Audit</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="message" className="block text-sm font-medium text-heading">Message *</label>
          <textarea required id="message" name="message" value={formData.message} onChange={handleChange} rows={5} className="w-full px-4 py-3 rounded-xl border border-border bg-surface-secondary focus:bg-surface focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none resize-none" placeholder="How can we help you?"></textarea>
        </div>

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="w-full bg-primary hover:bg-primary-hover text-white py-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {status === 'submitting' ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Opening your email app...
            </>
          ) : (
            <>
              <Mail className="w-5 h-5" />
              Send Message
            </>
          )}
        </button>
        <p className="text-xs text-body text-center -mt-2">
          This opens your email app with the message pre-filled — you'll just need to hit send there.
        </p>
      </form>
    </div>
  );
}
