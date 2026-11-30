import { Mail, MessageCircle, Clock, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

export default function ContactMethods() {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-4"
    >
      <h2 className="text-xl font-bold text-heading mb-6">Contact Info</h2>
      
      <div className="flex items-center gap-4 p-4 bg-surface-secondary/70 rounded-2xl border border-border shadow-sm">
        <div className="w-12 h-12 bg-surface text-body rounded-full flex items-center justify-center border border-border">
          <MessageCircle className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-heading">WhatsApp Support</span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-body bg-surface px-2 py-0.5 rounded-full border border-border">
              Coming Soon
            </span>
          </div>
          <div className="text-sm text-body">Not yet available</div>
        </div>
      </div>

      <a href="mailto:floraxen27@gmail.com" className="flex items-center gap-4 p-4 bg-surface rounded-2xl border border-border shadow-sm hover:border-primary/50 transition-colors group">
        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
          <Mail className="w-6 h-6" />
        </div>
        <div>
          <div className="text-sm font-bold text-heading">Email Us</div>
          <div className="text-sm text-body">floraxen27@gmail.com</div>
        </div>
      </a>

      <div className="flex items-center gap-4 p-4 bg-surface rounded-2xl border border-border shadow-sm">
        <div className="w-12 h-12 bg-surface-secondary text-body rounded-full flex items-center justify-center">
          <Clock className="w-6 h-6" />
        </div>
        <div>
          <div className="text-sm font-bold text-heading">Office Hours</div>
          <div className="text-sm text-body">Mon - Fri, 9AM - 6PM (Bangladesh Time)</div>
        </div>
      </div>

      <div className="flex items-center gap-4 p-4 bg-surface rounded-2xl border border-border shadow-sm">
        <div className="w-12 h-12 bg-surface-secondary text-body rounded-full flex items-center justify-center">
          <MapPin className="w-6 h-6" />
        </div>
        <div>
          <div className="text-sm font-bold text-heading">Headquarters</div>
          <div className="text-sm text-body">Remote-First — Based in Bangladesh</div>
        </div>
      </div>

    </motion.div>
  );
}
