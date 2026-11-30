import { ShieldCheck, Zap, HeartHandshake } from 'lucide-react';
import { motion } from 'motion/react';

export default function TrustSection() {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-surface border border-border rounded-3xl p-8 text-heading mt-8 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-[40px] -z-10" />
      
      <h3 className="text-xl font-bold mb-6">Why Clients Choose Us</h3>
      
      <ul className="space-y-6">
        <li className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 mt-0.5">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="font-semibold text-sm">Fast Response</div>
            <div className="text-body text-xs mt-1">We aim to respond to all inquiries within 2 hours.</div>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 mt-0.5">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="font-semibold text-sm">Secure Systems</div>
            <div className="text-body text-xs mt-1">Your business data is handled with enterprise-grade security.</div>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0 mt-0.5">
            <HeartHandshake className="w-4 h-4" />
          </div>
          <div>
            <div className="font-semibold text-sm">Dedicated Support</div>
            <div className="text-body text-xs mt-1">We partner with you for the long term, ensuring ongoing success.</div>
          </div>
        </li>
      </ul>
    </motion.div>
  );
}
