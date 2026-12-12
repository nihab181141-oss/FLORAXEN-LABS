import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  MessageCircle,
  Workflow,
  Calendar,
  Users,
  Mail,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Cpu,
  Layers,
} from 'lucide-react';
import { isExternalHref, sanitizeUrl } from '@/lib/sanitize';

export type IconKey =
  | 'bot'
  | 'message'
  | 'workflow'
  | 'calendar'
  | 'users'
  | 'mail'
  | 'sparkles'
  | 'shield'
  | 'trending'
  | 'cpu'
  | 'layers';

export function renderFloraxenIcon(icon: IconKey | undefined, className = 'w-5 h-5') {
  switch (icon) {
    case 'message':
      return <MessageCircle className={className} aria-hidden="true" />;
    case 'workflow':
      return <Workflow className={className} aria-hidden="true" />;
    case 'calendar':
      return <Calendar className={className} aria-hidden="true" />;
    case 'users':
      return <Users className={className} aria-hidden="true" />;
    case 'mail':
      return <Mail className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'trending':
      return <TrendingUp className={className} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'bot':
    default:
      return <Bot className={className} aria-hidden="true" />;
  }
}

export const CARD_TONE_CLASSES: Record<
  'white' | 'cobalt' | 'lime' | 'mist' | 'slate',
  { container: string; iconBg: string; titleText: string; bodyText: string; linkText: string }
> = {
  white: {
    container: 'bg-white border-slate-200/90 text-heading',
    iconBg: 'bg-[#E0F2FE] text-[#0284C7]',
    titleText: 'text-heading',
    bodyText: 'text-body font-medium',
    linkText: 'text-heading hover:text-[#0284C7]',
  },
  cobalt: {
    container: 'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] border-[#0284C7]/30 text-white',
    iconBg: 'bg-[#CEFB3D] text-heading',
    titleText: 'text-white',
    bodyText: 'text-sky-50/90',
    linkText: 'text-[#CEFB3D] hover:text-white',
  },
  lime: {
    container: 'bg-[#CEFB3D] border-lime-400 text-heading',
    iconBg: 'bg-[#075985] text-[#CEFB3D]',
    titleText: 'text-heading',
    bodyText: 'text-heading/85 font-medium',
    linkText: 'text-heading hover:text-[#075985]',
  },
  mist: {
    container: 'bg-[#E0F2FE] border-sky-200 text-heading',
    iconBg: 'bg-[#0284C7] text-white',
    titleText: 'text-heading',
    bodyText: 'text-body font-medium',
    linkText: 'text-heading hover:text-[#0284C7]',
  },
  slate: {
    container: 'bg-[#075985] border-[#075985] text-white',
    iconBg: 'bg-[#CEFB3D] text-heading',
    titleText: 'text-white',
    bodyText: 'text-sky-100/90',
    linkText: 'text-[#CEFB3D] hover:text-white',
  },
};

interface SmartLinkProps {
  href?: string;
  className?: string;
  children: ReactNode;
  isEditing?: boolean;
  ariaLabel?: string;
}

export function SmartLink({ href, className, children, isEditing, ariaLabel }: SmartLinkProps) {
  const safeHref = sanitizeUrl(href, '/');

  if (isEditing) {
    return (
      <a
        href={safeHref}
        aria-label={ariaLabel}
        onClick={(e) => e.preventDefault()}
        className={className}
      >
        {children}
      </a>
    );
  }

  if (isExternalHref(safeHref) || safeHref.startsWith('mailto:') || safeHref.startsWith('tel:')) {
    return (
      <a
        href={safeHref}
        aria-label={ariaLabel}
        target={isExternalHref(safeHref) ? '_blank' : undefined}
        rel={isExternalHref(safeHref) ? 'noopener noreferrer' : undefined}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={safeHref} aria-label={ariaLabel} className={className}>
      {children}
    </Link>
  );
}
