import { Mail, MessageCircle, Clock, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { CONTACT_INFO } from '@/config/contact';

export default function ContactMethods() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-4"
    >
      <h2 className="font-krisha text-2xl tracking-wide text-heading mb-4">Contact Info</h2>

      <a
        href={CONTACT_INFO.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-4 p-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:border-[#0284C7] transition-colors group"
      >
        <div className="w-11 h-11 bg-[#ECFCCB] text-[#000000] rounded-2xl flex items-center justify-center shrink-0">
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <div className="text-sm font-extrabold text-heading group-hover:text-[#0284C7] transition-colors">
            WhatsApp Support
          </div>
          <div className="text-xs sm:text-sm text-[#0284C7] font-bold">
            {CONTACT_INFO.whatsappDisplay}
          </div>
        </div>
      </a>

      <a
        href={`mailto:${CONTACT_INFO.email}`}
        className="flex items-center gap-4 p-4 bg-sky-50/90 rounded-3xl border border-sky-200/80 shadow-sm hover:border-[#0284C7] transition-colors group"
      >
        <div className="w-11 h-11 bg-[#0284C7] text-white rounded-2xl flex items-center justify-center shrink-0">
          <Mail className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-extrabold text-heading">Email Us</div>
          <div className="text-xs sm:text-sm text-[#0284C7] font-bold break-all">
            {CONTACT_INFO.email}
          </div>
        </div>
      </a>

      <div className="flex items-center gap-4 p-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="w-11 h-11 bg-sky-100 text-[#0284C7] rounded-2xl flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <div className="text-sm font-extrabold text-heading">Office Hours</div>
          <div className="text-xs sm:text-sm text-body">Mon - Fri, 9AM - 6PM (Bangladesh Time)</div>
        </div>
      </div>

      <div className="flex items-center gap-4 p-4 bg-[#075985] text-white rounded-3xl border border-sky-900 shadow-sm">
        <div className="w-11 h-11 bg-[#CEFB3D] text-[#000000] rounded-2xl flex items-center justify-center shrink-0">
          <MapPin className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <div className="text-sm font-extrabold text-white">Headquarters</div>
          <div className="text-xs sm:text-sm text-sky-100/90">Remote-First — Based in Bangladesh</div>
        </div>
      </div>
    </motion.div>
  );
}
