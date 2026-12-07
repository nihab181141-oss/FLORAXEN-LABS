import { Mail, MessageCircle, Clock, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

export default function ContactMethods() {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-4"
    >
      <h2 className="font-krisha text-2xl tracking-wide text-heading mb-4">Contact Info</h2>
      
      <div className="flex items-center gap-4 p-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="w-11 h-11 bg-[#ECFCCB] text-[#000000] rounded-2xl flex items-center justify-center shrink-0">
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold text-heading">WhatsApp Support</span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7] bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200/80">
              Coming Soon
            </span>
          </div>
          <div className="text-xs sm:text-sm text-body">Not yet available</div>
        </div>
      </div>

      <a href="mailto:floraxen27@gmail.com" className="flex items-center gap-4 p-4 bg-sky-50/90 rounded-3xl border border-sky-200/80 shadow-sm hover:border-[#0284C7] transition-colors group">
        <div className="w-11 h-11 bg-[#0284C7] text-white rounded-2xl flex items-center justify-center shrink-0">
          <Mail className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <div className="text-sm font-extrabold text-heading">Email Us</div>
          <div className="text-xs sm:text-sm text-[#0284C7] font-bold">floraxen27@gmail.com</div>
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
