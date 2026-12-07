import { ShieldCheck, Zap, HeartHandshake } from 'lucide-react';
import { motion } from 'motion/react';

export default function TrustSection() {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-sky-50/80 border border-sky-200/80 rounded-3xl p-6 sm:p-7 text-heading mt-6 relative overflow-hidden"
    >
      <h3 className="font-krisha text-2xl tracking-wide mb-5">Why Clients Choose Us</h3>
      
      <ul className="space-y-5">
        <li className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#0284C7] flex items-center justify-center text-white flex-shrink-0 mt-0.5">
            <Zap className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <div className="font-extrabold text-sm">Fast Response</div>
            <div className="text-body text-xs mt-1">We aim to respond to all inquiries within 2 hours.</div>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#CEFB3D] flex items-center justify-center text-[#000000] flex-shrink-0 mt-0.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <div className="font-extrabold text-sm">Secure Systems</div>
            <div className="text-body text-xs mt-1">Your business data is handled with enterprise-grade security.</div>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#075985] flex items-center justify-center text-[#CEFB3D] flex-shrink-0 mt-0.5">
            <HeartHandshake className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <div className="font-extrabold text-sm">Dedicated Support</div>
            <div className="text-body text-xs mt-1">We partner with you for the long term, ensuring ongoing success.</div>
          </div>
        </li>
      </ul>
    </motion.div>
  );
}
