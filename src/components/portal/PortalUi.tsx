import type { ReactNode } from 'react';
import { X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getInitials } from '@/lib/portalFinance';

const STATUS_STYLE_MAP: Record<string, string> = {
  active: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  approved: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  completed: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  paid: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  present: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  pending: 'text-amber-700 bg-amber-50 border-amber-200',
  pending_auth: 'text-amber-700 bg-amber-50 border-amber-200',
  submitted: 'text-sky-700 bg-sky-50 border-sky-200',
  'under review': 'text-sky-700 bg-sky-50 border-sky-200',
  'in progress': 'text-sky-700 bg-sky-50 border-sky-200',
  'pending review': 'text-amber-700 bg-amber-50 border-amber-200',
  'referral approved': 'text-sky-700 bg-sky-50 border-sky-200',
  'client contacted': 'text-sky-700 bg-sky-50 border-sky-200',
  'discussion in progress': 'text-[#075985] bg-[#E0F2FE] border-sky-300',
  'quotation sent': 'text-[#075985] bg-[#E0F2FE] border-sky-300',
  negotiation: 'text-amber-700 bg-amber-50 border-amber-200',
  'project confirmed': 'text-emerald-700 bg-emerald-50 border-emerald-200',
  'development in progress': 'text-sky-700 bg-sky-50 border-sky-200',
  'work completed': 'text-emerald-700 bg-emerald-50 border-emerald-200',
  processing: 'text-amber-700 bg-amber-50 border-amber-200',
  failed: 'text-red-700 bg-red-50 border-red-200',
  removed: 'text-slate-600 bg-slate-100 border-slate-300',
  assigned: 'text-slate-700 bg-slate-50 border-slate-200',
  draft: 'text-slate-600 bg-slate-50 border-slate-200',
  partial: 'text-amber-700 bg-amber-50 border-amber-200',
  late: 'text-amber-700 bg-amber-50 border-amber-200',
  'half day': 'text-amber-700 bg-amber-50 border-amber-200',
  'revision required': 'text-orange-700 bg-orange-50 border-orange-200',
  rejected: 'text-red-700 bg-red-50 border-red-200',
  overdue: 'text-red-700 bg-red-50 border-red-200',
  suspended: 'text-red-700 bg-red-50 border-red-200',
  inactive: 'text-slate-600 bg-slate-100 border-slate-200',
  archived: 'text-slate-500 bg-slate-100 border-slate-200',
  cancelled: 'text-slate-500 bg-slate-100 border-slate-200',
  absent: 'text-red-700 bg-red-50 border-red-200',
  unpaid: 'text-rose-700 bg-rose-50 border-rose-200',
  urgent: 'text-red-700 bg-red-50 border-red-200',
  high: 'text-orange-700 bg-orange-50 border-orange-200',
  important: 'text-amber-700 bg-amber-50 border-amber-200',
  medium: 'text-sky-700 bg-sky-50 border-sky-200',
  normal: 'text-sky-700 bg-sky-50 border-sky-200',
  low: 'text-slate-600 bg-slate-50 border-slate-200',
};

export function StatusTag({ label }: { label: string }) {
  const key = label.trim().toLowerCase();
  const styles = STATUS_STYLE_MAP[key] || 'text-slate-700 bg-slate-50 border-slate-200';
  const display = key === 'pending_auth' ? 'Pending Login' : label;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[11px] font-bold tracking-wide capitalize whitespace-nowrap ${styles}`}
    >
      {display}
    </span>
  );
}

export function InitialsAvatar({
  name,
  size = 'md',
  dark = false,
}: {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  dark?: boolean;
}) {
  const dims =
    size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-14 h-14 text-lg' : 'w-10 h-10 text-sm';
  return (
    <div
      className={`${dims} rounded-xl flex items-center justify-center font-extrabold shrink-0 select-none ${
        dark ? 'bg-[#075985] text-[#CEFB3D]' : 'bg-[#E0F2FE] text-[#075985]'
      }`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
}

export function PortalPageHeader({
  eyebrow,
  title,
  accent,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  accent?: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0284C7] mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="font-sugo text-2xl min-[380px]:text-3xl sm:text-5xl font-black uppercase text-heading leading-[0.94] tracking-tight break-words">
          {title}{' '}
          {accent && (
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7] tracking-normal">
              {accent}
            </span>
          )}
        </h1>
        {subtitle && <p className="text-xs sm:text-sm text-body mt-2 max-w-2xl break-words">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0 max-w-full">{actions}</div>}
    </div>
  );
}

export function KpiMetricTile({
  label,
  value,
  sublabel,
  icon,
  tone = 'white',
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: ReactNode;
  tone?: 'white' | 'blue' | 'navy' | 'lime';
}) {
  const toneClass =
    tone === 'blue'
      ? 'bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white border-[#0284C7]/25'
      : tone === 'navy'
        ? 'bg-[#075985] text-white border-[#075985]'
        : tone === 'lime'
          ? 'bg-[#CEFB3D] text-heading border-lime-400/80'
          : 'bg-white text-heading border-slate-200/90';

  const labelClass =
    tone === 'white'
      ? 'text-slate-500'
      : tone === 'lime'
        ? 'text-heading/75'
        : 'text-sky-100';

  const valueClass =
    tone === 'blue' || tone === 'navy' ? 'text-[#CEFB3D]' : 'text-heading';

  const subClass =
    tone === 'white' ? 'text-slate-500' : tone === 'lime' ? 'text-heading/80' : 'text-sky-100/90';

  return (
    <div className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between min-h-[116px] sm:min-h-[126px] min-w-0 ${toneClass}`}>
      <div className={`flex items-center justify-between gap-2 text-xs font-bold ${labelClass}`}>
        <span className="truncate">{label}</span>
        <span className="shrink-0">{icon}</span>
      </div>
      <div className="mt-2.5 sm:mt-3 min-w-0">
        <div className={`font-sugo tabular-nums text-2xl min-[380px]:text-3xl sm:text-4xl font-black leading-[0.95] truncate ${valueClass}`}>
          {value}
        </div>
        {sublabel && <p className={`text-[11px] font-medium mt-1.5 truncate ${subClass}`}>{sublabel}</p>}
      </div>
    </div>
  );
}

export function PortalNotice({
  type,
  message,
  onClose,
}: {
  type: 'success' | 'error';
  message: string;
  onClose?: () => void;
}) {
  if (!message) return null;
  const isError = type === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 px-4 py-3 rounded-2xl border text-xs sm:text-sm font-medium ${
        isError
          ? 'bg-red-50 border-red-200 text-red-800'
          : 'bg-emerald-50 border-emerald-200 text-emerald-800'
      }`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {isError ? (
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <span className="break-words">{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-black/5 cursor-pointer shrink-0"
          aria-label="Dismiss notice"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="px-6 py-12 text-center flex flex-col items-center justify-center">
      {icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#F4F9FD] border border-sky-200/70 text-[#0284C7] flex items-center justify-center mb-3">
          {icon}
        </div>
      )}
      <h3 className="font-krisha text-xl text-heading tracking-wide">{title}</h3>
      <p className="text-sm text-body max-w-md mt-1">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PortalModal({
  open,
  title,
  subtitle,
  onClose,
  size = 'lg',
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  size?: 'md' | 'lg' | 'xl';
  children: ReactNode;
}) {
  if (!open) return null;
  const maxW =
    size === 'md' ? 'max-w-lg' : size === 'xl' ? 'max-w-4xl' : 'max-w-2xl';
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/50 backdrop-blur-[2px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className={`w-full ${maxW} bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col`}>
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200/90 flex items-start justify-between gap-3 sm:gap-4 shrink-0 bg-[#F4F9FD]">
          <div className="min-w-0">
            <h2 className="font-krisha text-xl sm:text-2xl text-heading tracking-wide leading-tight break-words">{title}</h2>
            {subtitle && <p className="text-xs text-body mt-0.5 break-words">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-slate-500 hover:bg-white hover:text-heading transition-colors cursor-pointer shrink-0 min-w-[36px] min-h-[36px] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}

export const INPUT_CLASS =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-heading placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/15 transition-colors';

export const LABEL_CLASS = 'block text-xs font-bold text-slate-700 mb-1.5';

export const BTN_PRIMARY =
  'inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0 max-w-full min-h-[40px]';

export const BTN_ACCENT =
  'inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl bg-[#CEFB3D] hover:bg-[#BEF264] text-heading text-xs sm:text-sm font-extrabold transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0 max-w-full min-h-[40px]';

export const BTN_OUTLINE =
  'inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-[#0284C7] text-heading text-xs sm:text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0 max-w-full min-h-[40px]';

export const BTN_DANGER =
  'inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs sm:text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0 max-w-full min-h-[40px]';
