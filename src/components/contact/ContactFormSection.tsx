import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Loader2, CheckCircle2, Mail } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const CONTACT_EMAIL = 'floraxen27@gmail.com';

const FIELD_LABELS: Record<string, string> = {
  name: 'Name',
  company: 'Company',
  email: 'Email',
  phone: 'Phone',
  country: 'Country',
  interest: 'Service Interested In',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputCls =
  'w-full min-h-[46px] px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:border-[#0284C7] transition-all outline-none text-heading text-sm sm:text-base';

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
    message: '',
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
    if (!formData.interest) return "Please select a service you're interested in.";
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

    if (db) {
      try {
        await addDoc(collection(db, 'contact_messages'), {
          ...formData,
          createdAt: serverTimestamp(),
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
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col items-center justify-center text-center min-h-[340px]"
      >
        <div className="w-16 h-16 bg-sky-100 text-primary rounded-full flex items-center justify-center mb-5">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-krisha text-2xl tracking-wide text-heading mb-2">Almost Done — Check Your Email App</h3>
        <p className="text-sm sm:text-base text-body max-w-sm mx-auto">
          Your message is pre-filled and addressed to {CONTACT_EMAIL}. Just click send in your email app.
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="mt-7 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-6 py-2.5 rounded-full text-sm font-bold transition-colors cursor-pointer"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm">
      <h2 className="font-krisha text-2xl tracking-wide text-heading mb-6">Send us a Message</h2>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5" noValidate>
        {error && (
          <div role="alert" className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm border border-red-100">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div className="space-y-1.5">
            <label htmlFor="name" className="block text-sm font-semibold text-heading">Full Name *</label>
            <input required type="text" id="name" name="name" value={formData.name} onChange={handleChange} className={inputCls} placeholder="Alex Rivera" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="company" className="block text-sm font-semibold text-heading">Company *</label>
            <input required type="text" id="company" name="company" value={formData.company} onChange={handleChange} className={inputCls} placeholder="Acme Corp" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-semibold text-heading">Email Address *</label>
            <input required type="email" id="email" name="email" value={formData.email} onChange={handleChange} className={inputCls} placeholder="alex@example.com" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="phone" className="block text-sm font-semibold text-heading">Phone Number</label>
            <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className={inputCls} placeholder="+1 (555) 000-0000" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div className="space-y-1.5">
            <label htmlFor="country" className="block text-sm font-semibold text-heading">Country</label>
            <input type="text" id="country" name="country" value={formData.country} onChange={handleChange} className={inputCls} placeholder="United States" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="interest" className="block text-sm font-semibold text-heading">Service Interested In *</label>
            <select required id="interest" name="interest" value={formData.interest} onChange={handleChange} className={inputCls}>
              <option value="">Select a service...</option>
              <option value="ai-agents">Custom AI Agents</option>
              <option value="workflow">Workflow Automation</option>
              <option value="consulting">AI Strategy Consulting</option>
              <option value="audit">Free AI Audit</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="message" className="block text-sm font-semibold text-heading">Message *</label>
          <textarea required id="message" name="message" value={formData.message} onChange={handleChange} rows={4} className={`${inputCls} resize-none`} placeholder="How can we help you?"></textarea>
        </div>

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="w-full min-h-[48px] bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] py-3.5 rounded-full text-sm sm:text-base font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
        >
          {status === 'submitting' ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Opening your email app...
            </>
          ) : (
            <>
              <Mail className="w-4 h-4" />
              Send Message
            </>
          )}
        </button>
        <p className="text-xs text-body text-center">
          This opens your email app with the message pre-filled — just hit send there.
        </p>
      </form>
    </div>
  );
}
