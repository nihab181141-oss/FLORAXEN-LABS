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
      <h3 className="font-krisha text-2xl tracking-wide mb-5">Why Clients Trust Us</h3>
      
      <ul className="space-y-5">
        <li className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#0284C7] flex items-center justify-center text-white flex-shrink-0 mt-0.5">
            <Zap className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <div className="font-extrabold text-sm">Fast, Direct Communication</div>
            <div className="text-body text-xs mt-1">Clear timelines and direct responses — we aim to reply within 2 business hours.</div>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#CEFB3D] flex items-center justify-center text-[#000000] flex-shrink-0 mt-0.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <div className="font-extrabold text-sm">Reliable, Secure Engineering</div>
            <div className="text-body text-xs mt-1">Built with clean architecture, role-scoped permissions, and tested before launch.</div>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#075985] flex items-center justify-center text-[#CEFB3D] flex-shrink-0 mt-0.5">
            <HeartHandshake className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <div className="font-extrabold text-sm">Long-Term Business Partnership</div>
            <div className="text-body text-xs mt-1">We stay by your side post-launch to monitor, refine, and scale as your needs grow.</div>
          </div>
        </li>
      </ul>
    </motion.div>
  );
}
