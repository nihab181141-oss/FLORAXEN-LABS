import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FinalCTA() {
  return (
    <section id="contact" className="py-12 sm:py-16 bg-[#FFFFFF]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[32px] bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] p-8 sm:p-14 text-center text-white shadow-[0_18px_42px_rgba(30,73,99,0.18)]">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-3">
            Exclusive Early Client Program · First 50 Qualified Clients
          </p>
          <h2 className="font-sugo text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight mb-4 max-w-4xl mx-auto [text-wrap:balance] leading-[0.98] sm:leading-[0.94]">
            Ready to Automate{' '}
            <span className="font-kage lowercase italic text-[#CEFB3D]">anything you run?</span>
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-sky-50/90 mb-7 max-w-2xl mx-auto leading-relaxed">
            Tell us what your team still does manually — from AI agents and WhatsApp workflows to custom web, social, and brand systems. Book a free strategy consultation or claim a custom AI audit.
          </p>

          <div className="flex flex-wrap justify-center items-center gap-3">
            <Link
              to="/book"
              className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[44px]"
            >
              <span>Book Free Consultation</span>
              <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
            <Link
              to="/audit"
              className="inline-flex items-center justify-center bg-[#FFFFFF] hover:bg-white text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm hover:-translate-y-0.5 transition-all whitespace-nowrap min-h-[44px]"
            >
              Claim Free AI Audit
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
