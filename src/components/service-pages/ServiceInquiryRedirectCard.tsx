import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@/config/contact';
import { cn } from '@/lib/utils';

interface ServiceInquiryRedirectCardProps {
  id?: string;
  eyebrow: string;
  titlePrefix: string;
  titleHighlight: string;
  description: string;
  buttonLabel: string;
  to: string;
  whatsappText?: string;
  surface?: string;
}

export default function ServiceInquiryRedirectCard({
  id = 'inquiry-form',
  eyebrow,
  titlePrefix,
  titleHighlight,
  description,
  buttonLabel,
  to,
  whatsappText,
  surface = 'bg-[#FFFFFF]',
}: ServiceInquiryRedirectCardProps) {
  return (
    <section
      id={id}
      className={cn('py-14 sm:py-20 scroll-mt-24 border-b border-slate-200/80', surface)}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#0284C7] mb-2.5">
            {eyebrow}
          </p>
          <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.98] sm:leading-[0.95] mb-3.5 [text-wrap:balance]">
            {titlePrefix}{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">
              {titleHighlight}
            </span>
          </h2>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            {description}
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-br from-[#F4F9FD] via-white to-[#E0F2FE]/60 p-7 sm:p-10 shadow-[0_12px_32px_rgba(2,132,199,0.08)] flex flex-col items-center text-center gap-5">
          <div className="flex flex-wrap justify-center items-center gap-3.5">
            <Link
              to={to}
              className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-6 pr-2.5 py-2 rounded-full text-sm sm:text-base font-extrabold shadow-[0_10px_24px_rgba(7,89,133,0.16)] hover:-translate-y-0.5 transition-all min-h-[48px]"
            >
              <span>{buttonLabel}</span>
              <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>

            {whatsappText && (
              <a
                href={buildWhatsAppUrl(whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-sky-50 border border-slate-200 text-heading px-6 py-3 rounded-full text-sm font-bold shadow-xs hover:-translate-y-0.5 transition-all min-h-[48px]"
              >
                <MessageCircle className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
            )}
          </div>
          <p className="text-xs font-semibold text-slate-500">
            Opens our dedicated project brief form — takes under 2 minutes.
          </p>
        </div>
      </div>
    </section>
  );
}
