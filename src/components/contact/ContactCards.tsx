import { Mail, MessageCircle, MapPin, Clock } from 'lucide-react';

export default function ContactCards() {
  return (
    <div className="space-y-4">
      <h2 className="sr-only">Direct Contact Channels</h2>

      <div className="bg-sky-50/90 p-5 sm:p-6 rounded-3xl border border-sky-200/70 flex items-start gap-4">
        <div className="w-11 h-11 bg-[#0284C7] rounded-2xl flex items-center justify-center text-white shrink-0">
          <Mail className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-krisha text-lg tracking-wide text-heading mb-1">Email Us</h3>
          <p className="text-xs sm:text-sm text-body mb-1.5">For general inquiries and project scoping.</p>
          <a href="mailto:floraxen27@gmail.com" className="text-sm text-primary font-bold hover:text-primary-hover">
            floraxen27@gmail.com
          </a>
        </div>
      </div>

      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 flex items-start gap-4">
        <div className="w-11 h-11 bg-[#ECFCCB] rounded-2xl flex items-center justify-center text-[#000000] shrink-0">
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-krisha text-lg tracking-wide text-heading">WhatsApp</h3>
            <span className="text-xs font-semibold text-primary">· Coming Soon</span>
          </div>
          <p className="text-xs sm:text-sm text-body">Official WhatsApp desk is launching soon — reach us via email anytime.</p>
        </div>
      </div>

      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 flex items-start gap-4">
        <div className="w-11 h-11 bg-sky-100 rounded-2xl flex items-center justify-center text-primary shrink-0">
          <Clock className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-krisha text-lg tracking-wide text-heading mb-1">Office Hours</h3>
          <p className="text-xs sm:text-sm text-body">
            Monday – Friday · 9:00 AM – 6:00 PM (GMT+6)
          </p>
        </div>
      </div>

      <div className="bg-[#075985] p-5 sm:p-6 rounded-3xl border border-sky-900 text-white flex items-start gap-4">
        <div className="w-11 h-11 bg-[#CEFB3D] rounded-2xl flex items-center justify-center text-[#000000] shrink-0">
          <MapPin className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-krisha text-lg tracking-wide text-white mb-1">Remote-First Studio</h3>
          <p className="text-xs sm:text-sm text-sky-100/90">
            Based in Bangladesh · Serving clients worldwide
          </p>
        </div>
      </div>
    </div>
  );
}
