import { Mail, MessageCircle, MapPin, Clock } from 'lucide-react';
import { CONTACT_INFO } from '@/config/contact';

export default function ContactCards() {
  return (
    <div className="space-y-4">
      <h2 className="sr-only">Direct Contact Channels</h2>

      <div className="bg-sky-50/90 p-5 sm:p-6 rounded-3xl border border-sky-200/70 flex items-start gap-4">
        <div className="w-11 h-11 bg-[#0284C7] rounded-2xl flex items-center justify-center text-white shrink-0">
          <Mail className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="font-krisha text-lg tracking-wide text-heading mb-1">Email Us</h3>
          <p className="text-xs sm:text-sm text-body mb-1.5">For general inquiries and project scoping.</p>
          <a
            href={`mailto:${CONTACT_INFO.email}`}
            className="text-sm text-primary font-bold hover:text-primary-hover break-all"
          >
            {CONTACT_INFO.email}
          </a>
        </div>
      </div>

      <a
        href={CONTACT_INFO.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 hover:border-[#0284C7] transition-colors flex items-start gap-4 group"
      >
        <div className="w-11 h-11 bg-[#ECFCCB] rounded-2xl flex items-center justify-center text-[#000000] shrink-0">
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-krisha text-lg tracking-wide text-heading mb-1 group-hover:text-primary transition-colors">
            WhatsApp Direct
          </h3>
          <p className="text-xs sm:text-sm text-body mb-1">
            Fast answers and live project chat with our team.
          </p>
          <span className="text-sm text-primary font-bold">{CONTACT_INFO.whatsappDisplay}</span>
        </div>
      </a>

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
