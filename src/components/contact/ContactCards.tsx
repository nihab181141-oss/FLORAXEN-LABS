import { Mail, MessageCircle, MapPin, Clock } from 'lucide-react';

export default function ContactCards() {
  return (
    <div className="space-y-6">
      <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm flex items-start gap-4">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary flex-shrink-0">
          <Mail className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-heading mb-1">Email Us</h3>
          <p className="text-sm text-body mb-2">For general inquiries and support.</p>
          <a href="mailto:floraxen27@gmail.com" className="text-primary font-semibold hover:text-primary-hover">
            floraxen27@gmail.com
          </a>
        </div>
      </div>

      <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm flex items-start gap-4 opacity-70">
        <div className="w-12 h-12 bg-surface-secondary rounded-xl flex items-center justify-center text-body/60 flex-shrink-0">
          <MessageCircle className="w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-heading">WhatsApp</h3>
            <span className="text-[10px] font-bold uppercase tracking-wider text-body bg-gray-100 px-2 py-0.5 rounded-full border border-border">
              Coming Soon
            </span>
          </div>
          <p className="text-sm text-body">Official WhatsApp support isn't available yet — check back soon.</p>
        </div>
      </div>

      <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm flex items-start gap-4">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary flex-shrink-0">
          <Clock className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-heading mb-1">Office Hours</h3>
          <p className="text-sm text-body">
            Monday - Friday<br/>
            9:00 AM - 6:00 PM (Bangladesh Time)
          </p>
        </div>
      </div>

      <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm flex items-start gap-4">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary flex-shrink-0">
          <MapPin className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-heading mb-1">Office</h3>
          <p className="text-sm text-body">
            Remote-First<br/>Based in Bangladesh
          </p>
        </div>
      </div>
    </div>
  );
}
