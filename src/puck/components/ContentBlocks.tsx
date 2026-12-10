import { useState } from 'react';
import type { ComponentConfig } from '@puckeditor/core';
import { ArrowRight, ChevronDown } from 'lucide-react';
import {
  SECTION_SPACING_CLASSES,
  SECTION_SURFACE_CLASSES,
  type SectionSpacingToken,
  type SectionSurfaceToken,
} from '@/config/designTokens';
import { sanitizeUrl } from '@/lib/sanitize';
import { MediaPickerFieldRender } from '@/puck/fields/MediaPickerField';
import { alignmentField, cardToneField, iconField, spacingField, surfaceField } from '@/puck/fields/sharedFields';
import {
  CARD_TONE_CLASSES,
  renderFloraxenIcon,
  SmartLink,
  type IconKey,
} from '@/puck/components/helpers';
import { cn } from '@/lib/utils';

/* 1. Editorial Text Section */
export interface TextSectionProps {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  align: 'left' | 'center' | 'right';
  surface: SectionSurfaceToken;
  spacing: SectionSpacingToken;
}

export const TextSectionConfig: ComponentConfig<TextSectionProps> = {
  label: 'Text & Editorial Section',
  fields: {
    eyebrow: { type: 'text', label: 'Eyebrow Label', contentEditable: true },
    headingPrefix: { type: 'text', label: 'Heading Start', contentEditable: true },
    headingHighlight: { type: 'text', label: 'Heading Highlight', contentEditable: true },
    body: { type: 'textarea', label: 'Body Copy', contentEditable: true },
    ctaLabel: { type: 'text', label: 'Optional Button Label', contentEditable: true },
    ctaHref: { type: 'text', label: 'Optional Button Link' },
    align: alignmentField,
    surface: surfaceField,
    spacing: spacingField,
  },
  defaultProps: {
    eyebrow: 'Floraxen Approach',
    headingPrefix: 'Engineered for',
    headingHighlight: 'speed & clarity',
    body: 'Every workflow we deliver connects directly to your existing customer channels, CRM records, and booking calendar—without creating operational overhead.',
    ctaLabel: 'Book a Strategy Call',
    ctaHref: '/book',
    align: 'center',
    surface: 'white',
    spacing: 'normal',
  },
  render: ({
    eyebrow,
    headingPrefix,
    headingHighlight,
    body,
    ctaLabel,
    ctaHref,
    align,
    surface,
    spacing,
    puck,
  }) => {
    const isDark =
      surface === 'sky-hero' || surface === 'sky-compact' || surface === 'cobalt' || surface === 'dark';
    const alignCls =
      align === 'left' ? 'text-left items-start' : align === 'right' ? 'text-right items-end' : 'text-center items-center';

    return (
      <section className={cn(SECTION_SURFACE_CLASSES[surface], SECTION_SPACING_CLASSES[spacing])}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col">
          <div className={cn('flex flex-col max-w-3xl', align === 'center' && 'mx-auto', alignCls)}>
            {eyebrow && (
              <p
                className={cn(
                  'text-xs font-extrabold uppercase tracking-[0.15em] mb-2',
                  isDark ? 'text-[#CEFB3D]' : 'text-[#0284C7]'
                )}
              >
                {eyebrow}
              </p>
            )}
            <h2
              className={cn(
                'font-sugo text-4xl sm:text-6xl font-black uppercase leading-[0.9] mb-4',
                isDark ? 'text-white' : 'text-heading'
              )}
            >
              {headingPrefix}{' '}
              <span
                className={cn(
                  'font-kage lowercase italic',
                  isDark ? 'text-[#CEFB3D]' : 'text-[#0284C7]'
                )}
              >
                {headingHighlight}
              </span>
            </h2>
            <p
              className={cn(
                'text-sm sm:text-base lg:text-lg leading-relaxed whitespace-pre-line',
                isDark ? 'text-white/90' : 'text-body font-medium'
              )}
            >
              {body}
            </p>
            {ctaLabel && (
              <SmartLink
                href={ctaHref}
                isEditing={puck.isEditing}
                className="mt-6 inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-sm"
              >
                <span>{ctaLabel}</span>
                <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </SmartLink>
            )}
          </div>
        </div>
      </section>
    );
  },
};

/* 2. Image Showcase Section */
export interface ImageSectionProps {
  imageUrl: string;
  altText: string;
  caption: string;
  maxWidth: 'md' | 'lg' | 'full';
  rounded: '2xl' | '3xl';
  surface: SectionSurfaceToken;
  spacing: SectionSpacingToken;
}

export const ImageSectionConfig: ComponentConfig<ImageSectionProps> = {
  label: 'Image Section',
  fields: {
    imageUrl: { type: 'custom', label: 'Select or Upload Image', render: MediaPickerFieldRender },
    altText: { type: 'text', label: 'SEO Alt Text' },
    caption: { type: 'text', label: 'Caption (Optional)', contentEditable: true },
    maxWidth: {
      type: 'select',
      label: 'Container Width',
      options: [
        { label: 'Medium (768px)', value: 'md' },
        { label: 'Wide (1024px)', value: 'lg' },
        { label: 'Full Container (1280px)', value: 'full' },
      ],
    },
    rounded: {
      type: 'select',
      label: 'Corner Radius',
      options: [
        { label: 'Medium Rounded', value: '2xl' },
        { label: 'Studio Bento (3xl)', value: '3xl' },
      ],
    },
    surface: surfaceField,
    spacing: spacingField,
  },
  defaultProps: {
    imageUrl: '/og-image.jpg',
    altText: 'Floraxen Labs AI Automation Studio',
    caption: '',
    maxWidth: 'lg',
    rounded: '3xl',
    surface: 'white',
    spacing: 'normal',
  },
  render: ({ imageUrl, altText, caption, maxWidth, rounded, surface, spacing }) => {
    const safeUrl = sanitizeUrl(imageUrl, '/og-image.jpg');
    const widthCls =
      maxWidth === 'md' ? 'max-w-3xl' : maxWidth === 'full' ? 'max-w-7xl' : 'max-w-5xl';

    return (
      <section className={cn(SECTION_SURFACE_CLASSES[surface], SECTION_SPACING_CLASSES[spacing])}>
        <div className={cn('mx-auto px-4 sm:px-6 lg:px-8', widthCls)}>
          <figure>
            <img
              src={safeUrl}
              alt={altText || 'Floraxen Labs visual'}
              loading="lazy"
              className={cn(
                'w-full h-auto object-cover border border-slate-200/80 shadow-md',
                rounded === '2xl' ? 'rounded-2xl' : 'rounded-3xl'
              )}
            />
            {caption && (
              <figcaption className="mt-3 text-center text-xs sm:text-sm text-muted font-medium">
                {caption}
              </figcaption>
            )}
          </figure>
        </div>
      </section>
    );
  },
};

/* 3. Flexible Bento Grid */
export interface BentoTileItem {
  tag: string;
  icon: IconKey;
  title: string;
  description: string;
  tone: 'white' | 'cobalt' | 'lime' | 'mist' | 'slate';
}

export interface BentoGridProps {
  headingPrefix: string;
  headingHighlight: string;
  surface: SectionSurfaceToken;
  spacing: SectionSpacingToken;
  tiles: BentoTileItem[];
}

export const BentoGridConfig: ComponentConfig<BentoGridProps> = {
  label: 'Bento Feature Grid',
  fields: {
    headingPrefix: { type: 'text', label: 'Heading Start', contentEditable: true },
    headingHighlight: { type: 'text', label: 'Heading Highlight', contentEditable: true },
    surface: surfaceField,
    spacing: spacingField,
    tiles: {
      type: 'array',
      label: 'Bento Tiles',
      max: 9,
      getItemSummary: (item) => item.title || 'Bento Tile',
      arrayFields: {
        tag: { type: 'text', label: 'Top Tag / Metric' },
        icon: iconField,
        title: { type: 'text', label: 'Title' },
        description: { type: 'textarea', label: 'Body Copy' },
        tone: cardToneField,
      },
    },
  },
  defaultProps: {
    headingPrefix: 'Built Into Every',
    headingHighlight: 'system',
    surface: 'mist',
    spacing: 'normal',
    tiles: [
      {
        tag: '7–14 Days',
        icon: 'workflow',
        title: 'Rapid Deployment',
        description: 'Go live cleanly with zero disruption to your active customer conversations.',
        tone: 'white',
      },
      {
        tag: '24/7 Sync',
        icon: 'calendar',
        title: 'Direct Calendar Booking',
        description: 'Qualify leads and place confirmed consultations straight onto your schedule.',
        tone: 'cobalt',
      },
      {
        tag: '100% Owned',
        icon: 'shield',
        title: 'Clean Architecture',
        description: 'Maintain full ownership of your lead records, analytics, and website assets.',
        tone: 'lime',
      },
    ],
  },
  render: ({ headingPrefix, headingHighlight, surface, spacing, tiles }) => (
    <section className={cn(SECTION_SURFACE_CLASSES[surface], SECTION_SPACING_CLASSES[spacing])}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="font-sugo text-4xl sm:text-5xl font-black uppercase text-heading leading-[0.9]">
            {headingPrefix}{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">{headingHighlight}</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {(tiles || []).map((tile, idx) => {
            const cls = CARD_TONE_CLASSES[tile.tone || 'white'];
            return (
              <div key={`${tile.title}-${idx}`} className={cn('bento-tile p-6 flex flex-col justify-between border', cls.container)}>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', cls.iconBg)}>
                      {renderFloraxenIcon(tile.icon)}
                    </div>
                    {tile.tag && <span className="text-xs font-extrabold uppercase tracking-wider opacity-80">{tile.tag}</span>}
                  </div>
                  <h3 className={cn('font-krisha text-2xl mb-1.5', cls.titleText)}>{tile.title}</h3>
                  <p className={cn('text-sm leading-relaxed', cls.bodyText)}>{tile.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  ),
};

/* 4. Editable FAQ Accordion */
export interface FaqItem {
  question: string;
  answer: string;
}

export interface FAQSectionProps {
  headingPrefix: string;
  headingHighlight: string;
  surface: SectionSurfaceToken;
  spacing: SectionSpacingToken;
  items: FaqItem[];
}

export const FAQSectionConfig: ComponentConfig<FAQSectionProps> = {
  label: 'FAQ Accordion',
  fields: {
    headingPrefix: { type: 'text', label: 'Heading Start', contentEditable: true },
    headingHighlight: { type: 'text', label: 'Heading Highlight', contentEditable: true },
    surface: surfaceField,
    spacing: spacingField,
    items: {
      type: 'array',
      label: 'Questions & Answers',
      max: 12,
      getItemSummary: (item) => item.question || 'FAQ Question',
      arrayFields: {
        question: { type: 'text', label: 'Question' },
        answer: { type: 'textarea', label: 'Answer' },
      },
    },
  },
  defaultProps: {
    headingPrefix: 'Frequently Asked',
    headingHighlight: 'questions',
    surface: 'white',
    spacing: 'normal',
    items: [
      {
        question: 'What is AI Automation, and how does it help my business?',
        answer:
          'AI Automation uses dependable workflows and trained assistants to reply to inquiries in seconds, qualify leads, update your CRM, and book calls automatically.',
      },
      {
        question: 'How long does setup take?',
        answer:
          'Most custom websites, AI chatbots, and omnichannel automation workflows launch within 7 to 14 days with zero disruption to ongoing operations.',
      },
      {
        question: 'Can you integrate WhatsApp, Instagram, and Facebook together?',
        answer:
          'Yes. We unify WhatsApp, Instagram DMs, Facebook Messenger, Email, and your CRM into one reliable omnichannel system.',
      },
    ],
  },
  render: ({ headingPrefix, headingHighlight, surface, spacing, items }) => {
    const [openIdx, setOpenIdx] = useState<number | null>(0);
    return (
      <section className={cn(SECTION_SURFACE_CLASSES[surface], SECTION_SPACING_CLASSES[spacing])}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.9]">
              {headingPrefix}{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">{headingHighlight}</span>
            </h2>
          </div>

          <div className="space-y-3">
            {(items || []).map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={`${faq.question}-${idx}`}
                  className={cn(
                    'rounded-3xl border overflow-hidden transition-colors',
                    isOpen ? 'bg-[#E0F2FE] border-sky-400' : 'bg-white border-slate-200/90 hover:border-sky-400'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left cursor-pointer min-h-[54px]"
                  >
                    <span className="text-base sm:text-lg font-extrabold text-heading leading-snug">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={cn(
                        'w-5 h-5 text-heading transition-transform shrink-0 ml-4',
                        isOpen && 'rotate-180 text-[#0284C7]'
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 text-sm sm:text-base text-body leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  },
};
