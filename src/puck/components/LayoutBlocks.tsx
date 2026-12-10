import type { ComponentConfig, Slot } from '@puckeditor/core';
import { ArrowRight, Sparkles } from 'lucide-react';
import Logo from '@/components/Logo';
import { CONTACT_INFO } from '@/config/contact';
import {
  SECTION_SPACING_CLASSES,
  SECTION_SURFACE_CLASSES,
  type SectionSpacingToken,
  type SectionSurfaceToken,
} from '@/config/designTokens';
import { spacingField, surfaceField } from '@/puck/fields/sharedFields';
import { SmartLink } from '@/puck/components/helpers';
import { cn } from '@/lib/utils';

export interface AnnouncementBarProps {
  badge: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
  variant: 'lime' | 'cobalt' | 'dark';
}

export const AnnouncementBarConfig: ComponentConfig<AnnouncementBarProps> = {
  label: 'Announcement Bar',
  fields: {
    badge: { type: 'text', label: 'Badge Text', contentEditable: true },
    message: { type: 'text', label: 'Announcement Copy', contentEditable: true },
    ctaLabel: { type: 'text', label: 'Action Label', contentEditable: true },
    ctaHref: { type: 'text', label: 'Action Link' },
    variant: {
      type: 'select',
      label: 'Color Style',
      options: [
        { label: 'Acid Lime (#CEFB3D)', value: 'lime' },
        { label: 'Ocean Cobalt (#0284C7)', value: 'cobalt' },
        { label: 'Deep Ink (#075985)', value: 'dark' },
      ],
    },
  },
  defaultProps: {
    badge: 'Early Client Program',
    message: 'Launch your AI assistant + conversion site with our special onboarding offer.',
    ctaLabel: 'Claim Offer',
    ctaHref: '/audit',
    variant: 'lime',
  },
  render: ({ badge, message, ctaLabel, ctaHref, variant, puck }) => {
    const tone =
      variant === 'cobalt'
        ? 'bg-[#0284C7] text-white border-[#0369A1]'
        : variant === 'dark'
          ? 'bg-[#075985] text-white border-[#0369A1]'
          : 'bg-[#CEFB3D] text-heading border-lime-400';

    return (
      <div className={cn('w-full border-b px-4 py-2.5 text-center', tone)}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm font-semibold">
          {badge && (
            <span
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider',
                variant === 'lime' ? 'bg-[#075985] text-[#CEFB3D]' : 'bg-[#CEFB3D] text-heading'
              )}
            >
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              {badge}
            </span>
          )}
          <span>{message}</span>
          {ctaLabel && (
            <SmartLink
              href={ctaHref}
              isEditing={puck.isEditing}
              className={cn(
                'inline-flex items-center gap-1 font-extrabold underline underline-offset-4',
                variant === 'lime' ? 'text-[#075985]' : 'text-[#CEFB3D]'
              )}
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </SmartLink>
          )}
        </div>
      </div>
    );
  },
};

export interface NavbarBlockProps {
  ctaLabel: string;
  ctaHref: string;
  styleVariant: 'sky' | 'light';
  links: { label: string; href: string }[];
}

export const NavbarBlockConfig: ComponentConfig<NavbarBlockProps> = {
  label: 'Navbar Block',
  fields: {
    styleVariant: {
      type: 'select',
      label: 'Header Surface',
      options: [
        { label: 'Sky Cobalt Header', value: 'sky' },
        { label: 'Clean White Header', value: 'light' },
      ],
    },
    ctaLabel: { type: 'text', label: 'Primary Button Label', contentEditable: true },
    ctaHref: { type: 'text', label: 'Primary Button Link' },
    links: {
      type: 'array',
      label: 'Navigation Links',
      max: 7,
      getItemSummary: (item) => item.label || 'Link',
      arrayFields: {
        label: { type: 'text', label: 'Label' },
        href: { type: 'text', label: 'Route / URL' },
      },
    },
  },
  defaultProps: {
    styleVariant: 'sky',
    ctaLabel: 'Get Started',
    ctaHref: '/book',
    links: [
      { label: 'Services', href: '/services' },
      { label: 'Solutions', href: '/solutions' },
      { label: 'Portfolio', href: '/portfolio' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'About', href: '/about' },
    ],
  },
  render: ({ styleVariant, ctaLabel, ctaHref, links, puck }) => {
    const isSky = styleVariant === 'sky';
    return (
      <header
        className={cn(
          'w-full py-3.5 px-4 sm:px-6 lg:px-8',
          isSky ? 'bg-[#0284C7] text-white' : 'bg-white text-heading border-b border-slate-200'
        )}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <SmartLink href="/" isEditing={puck.isEditing} className="flex items-center shrink-0">
            <Logo className="w-8 h-8 sm:w-9 sm:h-9" light={isSky} />
          </SmartLink>

          <nav className="hidden md:flex items-center gap-6">
            {(links || []).map((link, idx) => (
              <SmartLink
                key={`${link.href}-${idx}`}
                href={link.href}
                isEditing={puck.isEditing}
                className={cn(
                  'text-sm font-bold transition-colors',
                  isSky ? 'text-white/95 hover:text-[#CEFB3D]' : 'text-heading/80 hover:text-[#0284C7]'
                )}
              >
                {link.label}
              </SmartLink>
            ))}
          </nav>

          <SmartLink
            href={ctaHref}
            isEditing={puck.isEditing}
            className="inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-4 pr-1.5 py-1.5 rounded-full text-sm font-extrabold shadow-sm"
          >
            <span>{ctaLabel}</span>
            <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </SmartLink>
        </div>
      </header>
    );
  },
};

export interface ColumnsLayoutProps {
  columns: '2' | '3' | '4';
  gap: 'compact' | 'normal' | 'wide';
  surface: SectionSurfaceToken;
  spacing: SectionSpacingToken;
  col1: Slot;
  col2: Slot;
  col3: Slot;
  col4: Slot;
}

export const ColumnsLayoutConfig: ComponentConfig<ColumnsLayoutProps> = {
  label: 'Responsive Columns Grid',
  fields: {
    columns: {
      type: 'select',
      label: 'Number of Columns',
      options: [
        { label: '2 Columns', value: '2' },
        { label: '3 Columns', value: '3' },
        { label: '4 Columns', value: '4' },
      ],
    },
    gap: {
      type: 'select',
      label: 'Grid Gap',
      options: [
        { label: 'Tight (12px)', value: 'compact' },
        { label: 'Standard (20px)', value: 'normal' },
        { label: 'Generous (32px)', value: 'wide' },
      ],
    },
    surface: surfaceField,
    spacing: spacingField,
    col1: { type: 'slot', label: 'Column 1' },
    col2: { type: 'slot', label: 'Column 2' },
    col3: { type: 'slot', label: 'Column 3' },
    col4: { type: 'slot', label: 'Column 4' },
  },
  defaultProps: {
    columns: '3',
    gap: 'normal',
    surface: 'white',
    spacing: 'normal',
    col1: [],
    col2: [],
    col3: [],
    col4: [],
  },
  render: ({ columns, gap, surface, spacing, col1: Col1, col2: Col2, col3: Col3, col4: Col4 }) => {
    const colCls =
      columns === '4'
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : columns === '2'
          ? 'grid-cols-1 md:grid-cols-2'
          : 'grid-cols-1 md:grid-cols-3';

    const gapCls = gap === 'compact' ? 'gap-3' : gap === 'wide' ? 'gap-8' : 'gap-5';

    return (
      <section className={cn(SECTION_SURFACE_CLASSES[surface], SECTION_SPACING_CLASSES[spacing])}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={cn('grid items-stretch', colCls, gapCls)}>
            <div className="min-w-0">
              <Col1 className="h-full" />
            </div>
            <div className="min-w-0">
              <Col2 className="h-full" />
            </div>
            {(columns === '3' || columns === '4') && (
              <div className="min-w-0">
                <Col3 className="h-full" />
              </div>
            )}
            {columns === '4' && (
              <div className="min-w-0">
                <Col4 className="h-full" />
              </div>
            )}
          </div>
        </div>
      </section>
    );
  },
};

export interface FooterBlockProps {
  description: string;
  copyrightNote: string;
  contactEmail: string;
  whatsappDisplay: string;
}

export const FooterBlockConfig: ComponentConfig<FooterBlockProps> = {
  label: 'Footer Section',
  fields: {
    description: { type: 'textarea', label: 'Studio Summary', contentEditable: true },
    copyrightNote: { type: 'text', label: 'Copyright Note', contentEditable: true },
    contactEmail: { type: 'text', label: 'Official Email', contentEditable: true },
    whatsappDisplay: { type: 'text', label: 'WhatsApp Display Number', contentEditable: true },
  },
  defaultProps: {
    description:
      'Floraxen Labs builds custom websites, AI agents, and automated business workflows designed to save hours and accelerate client conversion.',
    copyrightNote: 'Floraxen Labs. All rights reserved.',
    contactEmail: CONTACT_INFO.email,
    whatsappDisplay: CONTACT_INFO.whatsappDisplay,
  },
  render: ({ description, copyrightNote, contactEmail, whatsappDisplay, puck }) => (
    <footer className="bg-[#F4F9FD] border-t border-slate-200/90 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-md space-y-2.5">
          <SmartLink href="/" isEditing={puck.isEditing} className="inline-flex items-center">
            <Logo className="w-8 h-8" />
          </SmartLink>
          <p className="text-sm text-body leading-relaxed">{description}</p>
        </div>
        <div className="text-xs sm:text-sm text-body space-y-1 md:text-right">
          <p className="font-semibold text-heading">
            © {new Date().getFullYear()} {copyrightNote}
          </p>
          <p>
            {contactEmail} · WhatsApp {whatsappDisplay}
          </p>
        </div>
      </div>
    </footer>
  ),
};

export interface SpacerBlockProps {
  height: 'sm' | 'md' | 'lg';
  surface: SectionSurfaceToken;
}

export const SpacerBlockConfig: ComponentConfig<SpacerBlockProps> = {
  label: 'Section Spacer',
  fields: {
    height: {
      type: 'select',
      label: 'Spacer Height',
      options: [
        { label: 'Small (24px)', value: 'sm' },
        { label: 'Medium (48px)', value: 'md' },
        { label: 'Large (80px)', value: 'lg' },
      ],
    },
    surface: surfaceField,
  },
  defaultProps: {
    height: 'md',
    surface: 'white',
  },
  render: ({ height, surface }) => {
    const h = height === 'sm' ? 'h-6' : height === 'lg' ? 'h-20' : 'h-12';
    return <div className={cn(h, SECTION_SURFACE_CLASSES[surface])} aria-hidden="true" />;
  },
};
