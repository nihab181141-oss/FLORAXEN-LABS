import { useState, type ReactNode } from 'react';
import { Calendar, Mail, Send, Loader2, Shield, UserCheck } from 'lucide-react';
import { DATE_RANGE_PRESETS } from '@/lib/crmAnalytics';
import { sendCrmClientReply } from '@/lib/crmService';
import type { CrmDateRange, CrmDateRangePreset, CrmOwnershipMode } from '@/types/crm';
import {
  BTN_OUTLINE,
  BTN_PRIMARY,
  INPUT_CLASS,
  LABEL_CLASS,
  PortalModal,
  PortalNotice,
} from '@/components/portal/PortalUi';

export function CrmDateRangeBar({
  value,
  onChange,
  rightSlot,
}: {
  value: CrmDateRange;
  onChange: (next: CrmDateRange) => void;
  rightSlot?: ReactNode;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 mr-1">
          <Calendar className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
          <span>Period:</span>
        </span>
        {DATE_RANGE_PRESETS.map((p) => {
          const active = value.preset === p.key;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => onChange({ ...value, preset: p.key as CrmDateRangePreset })}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-slate-50 text-slate-700 hover:bg-sky-50 hover:text-[#075985] border border-slate-200'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {value.preset === 'custom' && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              aria-label="Start date"
              value={value.customStart || ''}
              onChange={(e) => onChange({ ...value, customStart: e.target.value })}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-900 bg-white"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              aria-label="End date"
              value={value.customEnd || ''}
              onChange={(e) => onChange({ ...value, customEnd: e.target.value })}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-900 bg-white"
            />
          </div>
        )}
        {rightSlot}
      </div>
    </div>
  );
}

export function CrmOwnershipBadge({
  mode,
  delegatedName,
}: {
  mode: CrmOwnershipMode;
  delegatedName?: string;
}) {
  if (mode === 'delegated') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 text-[11px] font-semibold whitespace-nowrap">
        <UserCheck className="w-3 h-3" aria-hidden="true" />
        <span>Owner Managed · Delegated{delegatedName ? ` (${delegatedName})` : ''}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-sky-200 bg-sky-50 text-[#075985] text-[11px] font-semibold whitespace-nowrap">
      <Shield className="w-3 h-3" aria-hidden="true" />
      <span>Owner Managed</span>
    </span>
  );
}

export function CrmChartCard({
  title,
  subtitle,
  children,
  empty = false,
  emptyText = 'No real data recorded for this period yet.',
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  empty?: boolean;
  emptyText?: string;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col min-w-0">
      <div className="mb-3 min-w-0">
        <h3 className="text-sm font-bold text-slate-900 leading-snug">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {empty ? (
        <div className="h-[220px] flex flex-col items-center justify-center text-center px-4 border border-dashed border-slate-200 rounded-lg bg-slate-50/60">
          <p className="text-xs font-semibold text-slate-600">{emptyText}</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Add records or expand the selected date filter to populate this chart.
          </p>
        </div>
      ) : (
        <div className="w-full h-[240px] min-w-0">{children}</div>
      )}
    </div>
  );
}

export function CrmSkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-slate-100">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="px-4 py-3.5 flex items-center gap-4 animate-pulse">
          <div className="h-4 w-1/4 bg-slate-100 rounded" />
          <div className="h-4 w-1/5 bg-slate-100 rounded" />
          <div className="h-4 w-1/6 bg-slate-100 rounded" />
          <div className="h-4 w-16 bg-slate-100 rounded ml-auto" />
        </div>
      ))}
    </div>
  );
}

export function CrmReplyModal({
  open,
  onClose,
  recipientEmail,
  recipientName,
  leadId,
  clientId,
  defaultSubject,
  referenceCode,
  advanceLeadStage = false,
  onSent,
}: {
  open: boolean;
  onClose: () => void;
  recipientEmail: string;
  recipientName: string;
  leadId?: string;
  clientId?: string;
  defaultSubject?: string;
  referenceCode?: string;
  advanceLeadStage?: boolean;
  onSent?: () => void;
}) {
  const [subject, setSubject] = useState(
    defaultSubject || `Re: Your inquiry with Floraxen Labs`
  );
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !body.trim()) {
      setNotice({ type: 'error', message: 'Please enter both a subject and message.' });
      return;
    }
    setSending(true);
    setNotice(null);
    try {
      const res = await sendCrmClientReply({
        leadId,
        clientId,
        to: recipientEmail,
        clientName: recipientName,
        subject: subject.trim(),
        body: body.trim(),
        referenceCode,
        advanceLeadStage,
      });
      if (res.sent) {
        setNotice({
          type: 'success',
          message: `Reply delivered from floraxenlabs@gmail.com and logged to Client Conversations.`,
        });
        setBody('');
        onSent?.();
      } else {
        setNotice({
          type: 'error',
          message:
            res.error ||
            'Email delivery could not complete (logged as failed in Client Conversations). Verify Gmail SMTP settings on the server.',
        });
      }
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to send reply.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <PortalModal
      open={open}
      onClose={onClose}
      title={`Reply to ${recipientName}`}
      subtitle={`Sent from floraxenlabs@gmail.com to ${recipientEmail} and logged to Firestore thread history.`}
      size="lg"
    >
      <form onSubmit={(e) => void handleSend(e)} className="space-y-4">
        {notice && (
          <PortalNotice
            type={notice.type}
            message={notice.message}
            onClose={() => setNotice(null)}
          />
        )}
        <div className="bg-[#F4F9FD] border border-slate-200 rounded-lg px-3.5 py-2.5 flex items-center gap-2 text-xs text-slate-700">
          <Mail className="w-4 h-4 text-[#0284C7] shrink-0" />
          <span className="truncate">
            <strong>To:</strong> {recipientName} &lt;{recipientEmail}&gt;
          </span>
        </div>
        <div>
          <label className={LABEL_CLASS}>Subject</label>
          <input
            type="text"
            required
            maxLength={200}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className={INPUT_CLASS}
            placeholder="Re: Project proposal & next steps"
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Message</label>
          <textarea
            rows={7}
            required
            maxLength={6000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className={INPUT_CLASS}
            placeholder={`Hi ${recipientName},\n\nThank you for reaching out to Floraxen Labs...`}
          />
        </div>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button type="button" onClick={onClose} className={BTN_OUTLINE}>
            Close
          </button>
          <button type="submit" disabled={sending} className={BTN_PRIMARY}>
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send via Gmail</span>
              </>
            )}
          </button>
        </div>
      </form>
    </PortalModal>
  );
}
