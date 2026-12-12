import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CONTACT_INFO } from '@/config/contact';
import type { ContactDeliveryResult } from '@/lib/contactApi';

export const serviceFormInputCls =
  'w-full min-h-[46px] px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:border-[#0284C7] transition-all outline-none text-heading text-sm sm:text-base';

export function InquiryConfirmationPanel({
  headline,
  result,
  onReset,
}: {
  headline: string;
  result: ContactDeliveryResult;
  onReset: () => void;
}) {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const emailDelivered = result.email.sent;
  const whatsappDelivered = result.whatsapp.sent;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopySummary = async () => {
    if (!result.formattedMessage) return;
    try {
      await navigator.clipboard.writeText(result.formattedMessage);
      setCopiedSummary(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedSummary(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      // Clipboard unavailable in restricted browser context
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white p-6 sm:p-9 rounded-3xl border border-slate-200/80 shadow-sm text-left"
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-slate-200/80">
        <div className="w-14 h-14 bg-sky-100 text-[#0284C7] rounded-2xl flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7] mb-1">
            Ref: {result.inquiryId}
          </p>
          <h3 className="font-sugo text-2xl sm:text-3xl font-black uppercase text-heading leading-none">
            {headline}
          </h3>
        </div>
      </div>

      <div className="mt-6 space-y-3.5">
        <div
          className={`p-4 rounded-2xl border ${
            emailDelivered
              ? 'bg-emerald-50/70 border-emerald-200'
              : 'bg-amber-50/80 border-amber-200'
          }`}
        >
          <div className="flex items-start gap-3">
            {emailDelivered ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-heading">
                {emailDelivered
                  ? `Brief delivered to ${CONTACT_INFO.email}`
                  : `Email brief ready for ${CONTACT_INFO.email}`}
              </p>
              <p className="text-xs sm:text-sm text-body mt-0.5 leading-relaxed">
                {emailDelivered
                  ? 'Our team has received a full copy of your project specifications and will respond promptly.'
                  : 'Use your email app below to send this formatted brief directly, or follow up instantly via WhatsApp.'}
              </p>
              {!emailDelivered && (
                <a
                  href={result.mailtoFallbackUrl}
                  className="mt-3 inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-heading border border-slate-300 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors min-h-[40px]"
                >
                  <Mail className="w-4 h-4 text-[#0284C7]" aria-hidden="true" />
                  <span>Send via Email App</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div
          className={`p-4 rounded-2xl border ${
            whatsappDelivered
              ? 'bg-emerald-50/70 border-emerald-200'
              : 'bg-sky-50/80 border-sky-200'
          }`}
        >
          <div className="flex items-start gap-3">
            <MessageCircle
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                whatsappDelivered ? 'text-emerald-700' : 'text-[#0284C7]'
              }`}
              aria-hidden="true"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-heading">
                {whatsappDelivered
                  ? `WhatsApp notification sent to ${CONTACT_INFO.whatsappDisplay}`
                  : `Send Brief on WhatsApp (${CONTACT_INFO.whatsappDisplay})`}
              </p>
              <p className="text-xs sm:text-sm text-body mt-0.5 leading-relaxed">
                {whatsappDelivered
                  ? 'A structured copy has also been sent to Floraxen Labs via WhatsApp.'
                  : `Tap below to open WhatsApp with your complete project specifications pre-filled for ${CONTACT_INFO.whatsappDisplay}.`}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <a
                  href={result.whatsapp.prefillUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-[#000000] px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold transition-colors shadow-sm min-h-[42px]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Open WhatsApp &amp; Send</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 text-heading border border-slate-200 px-4 py-2.5 rounded-full text-xs font-bold transition-colors cursor-pointer min-h-[42px]"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      Copied Brief
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      Copy Brief
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-slate-200/80 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onReset}
          className="bg-slate-100 hover:bg-slate-200 text-heading px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer min-h-[44px]"
        >
          Submit Another Brief
        </button>
        <Link
          to="/book"
          className="text-xs sm:text-sm font-semibold text-[#0284C7] hover:underline px-2 py-2"
        >
          Need a Discovery Call? Book Consulting
        </Link>
      </div>
    </motion.div>
  );
}
