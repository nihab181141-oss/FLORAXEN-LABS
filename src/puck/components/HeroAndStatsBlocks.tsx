import { useState } from 'react';
import type { ComponentConfig } from '@puckeditor/core';
import { ArrowRight, Check, Cpu, Star } from 'lucide-react';
import Counter from '@/components/ui/Counter';
import TechMarquee from '@/components/home/TechMarquee';
import Hero from '@/components/home/Hero';
import WorkflowDemo from '@/components/home/WorkflowDemo';
import WhyAutomation from '@/components/home/WhyAutomation';
import Industries from '@/components/home/Industries';
import {
  SECTION_SPACING_CLASSES,
  SECTION_SURFACE_CLASSES,
  type SectionSpacingToken,
  type SectionSurfaceToken,
} from '@/config/designTokens';
import { sanitizeUrl } from '@/lib/sanitize';
import { MediaPickerFieldRender } from '@/puck/fields/MediaPickerField';
import { spacingField, surfaceField } from '@/puck/fields/sharedFields';
import { SmartLink } from '@/puck/components/helpers';
import { cn } from '@/lib/utils';

/* 1. Hero Banner */
export interface HeroBannerProps {
  mode: 'studio-carousel' | 'custom-visual';
  eyebrow: string;
  headlinePrefix: string;
  headlineHighlight: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  ratingText: string;
  heroImageUrl: string;
  heroImageAlt: string;
  surface: SectionSurfaceToken;
}

export const HeroBannerConfig: ComponentConfig<HeroBannerProps> = {
  label: 'Hero Section',
  fields: {
    mode: {
      type: 'select',
      label: 'Hero Visual Mode',
      options: [
        { label: 'Interactive AI System Stage (Homepage Default)', value: 'studio-carousel' },
        { label: 'Custom Hero Layout + Optional Image', value: 'custom-visual' },
      ],
    },
    eyebrow: { type: 'text', label: 'Optional Eyebrow', contentEditable: true },
    headlinePrefix: { type: 'text', label: 'Headline Text', contentEditable: true },
    headlineHighlight: { type: 'text', label: 'Lime Accent Words', contentEditable: true },
    subtitle: { type: 'textarea', label: 'Subheadline Copy', contentEditable: true },
    primaryCtaLabel: { type: 'text', label: 'Primary CTA Label', contentEditable: true },
    primaryCtaHref: { type: 'text', label: 'Primary CTA Link' },
    secondaryCtaLabel: { type: 'text', label: 'Secondary CTA Label', contentEditable: true },
    secondaryCtaHref: { type: 'text', label: 'Secondary CTA Link' },
    ratingText: { type: 'text', label: 'Social Proof Line', contentEditable: true },
    heroImageUrl: {
      type: 'custom',
      label: 'Optional Custom Hero Image',
      render: MediaPickerFieldRender,
    },
    heroImageAlt: { type: 'text', label: 'Hero Image Alt Text' },
    surface: surfaceField,
  },
  defaultProps: {
    mode: 'studio-carousel',
    eyebrow: '',
    headlinePrefix: 'Building the Future with',
    headlineHighlight: 'AI & Strategy',
    subtitle:
      'If your team does it repeatedly, our AI automation agency can automate it. Custom AI agents, WhatsApp & DM bots, CRM pipelines, and bespoke workflows running 24/7 — plus web, social & branding.',
    primaryCtaLabel: 'Start Your Project',
    primaryCtaHref: '/book',
    secondaryCtaLabel: 'See Live System',
    secondaryCtaHref: '#demo',
    ratingText: 'Rated 4.9/5 across 50+ deployed AI automation systems',
    heroImageUrl: '',
    heroImageAlt: 'Floraxen Labs AI automation system preview',
    surface: 'sky-hero',
  },
  render: ({
    mode,
    eyebrow,
    headlinePrefix,
    headlineHighlight,
    subtitle,
    primaryCtaLabel,
    primaryCtaHref,
    secondaryCtaLabel,
    secondaryCtaHref,
    ratingText,
    heroImageUrl,
    heroImageAlt,
    surface,
    puck,
  }) => {
    const matchesLegacyDefault =
      headlinePrefix === 'Building the Future with' && headlineHighlight === 'AI & Strategy';
    const matchesCurrentDefault =
      headlinePrefix === 'AI Automation Built To' && headlineHighlight === 'automate anything';
    const isDefaultCopy =
      mode === 'studio-carousel' &&
      !eyebrow &&
      !heroImageUrl &&
      (matchesLegacyDefault || matchesCurrentDefault) &&
      surface === 'sky-hero';

    if (isDefaultCopy && !puck.isEditing) {
      return <Hero />;
    }

    const isDarkSurface =
      surface === 'sky-hero' || surface === 'sky-compact' || surface === 'cobalt' || surface === 'dark';
    const safeImage = sanitizeUrl(heroImageUrl, '');

    return (
      <section
        className={cn(
          'relative pt-24 pb-12 sm:pt-28 sm:pb-14 lg:pt-32 lg:pb-16 overflow-hidden text-center',
          SECTION_SURFACE_CLASSES[surface]
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col items-center">
          {eyebrow && (
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-3">
              {eyebrow}
            </p>
          )}

          <h1
            className={cn(
              'font-sugo text-[2.55rem] sm:text-7xl lg:text-[6rem] font-black uppercase leading-[0.98] sm:leading-[0.93] tracking-tight mb-4 sm:mb-5 max-w-5xl mx-auto [text-wrap:balance]',
              isDarkSurface ? 'text-white' : 'text-heading'
            )}
          >
            {headlinePrefix}{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#CEFB3D] tracking-normal">
              {headlineHighlight}
            </span>
          </h1>

          <p
            className={cn(
              'text-sm sm:text-base lg:text-lg font-medium max-w-xl mx-auto mb-6 sm:mb-7 leading-relaxed',
              isDarkSurface ? 'text-white/92' : 'text-body'
            )}
          >
            {subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-7 sm:mb-9">
            {secondaryCtaLabel && (
              <SmartLink
                href={secondaryCtaHref}
                isEditing={puck.isEditing}
                className="inline-flex items-center justify-center bg-white hover:bg-slate-50 text-heading px-6 py-3 rounded-full text-sm font-bold shadow-[0_8px_22px_rgba(30,73,99,0.16)] transition-all min-h-[44px]"
              >
                {secondaryCtaLabel}
              </SmartLink>
            )}
            {primaryCtaLabel && (
              <SmartLink
                href={primaryCtaHref}
                isEditing={puck.isEditing}
                className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-[0_8px_22px_rgba(30,73,99,0.18)] transition-all min-h-[44px]"
              >
                <span>{primaryCtaLabel}</span>
                <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </SmartLink>
            )}
          </div>

          {safeImage ? (
            <div className="w-full max-w-4xl mx-auto rounded-3xl overflow-hidden border border-white/30 shadow-2xl mb-6 bg-white/10">
              <img
                src={safeImage}
                alt={heroImageAlt || headlinePrefix}
                className="w-full h-auto max-h-[460px] object-cover"
              />
            </div>
          ) : mode === 'studio-carousel' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl w-full mx-auto mb-6 text-left">
              <div className="rounded-3xl bg-white text-heading p-5 shadow-lg border border-slate-200/80">
                <p className="text-xs font-bold text-slate-500 mb-2">Omnichannel Inbox</p>
                <p className="font-sugo text-4xl font-black text-heading leading-none mb-1">1.2s Reply</p>
                <p className="text-xs text-body">WhatsApp, IG, Web Chat & Email synced 24/7.</p>
              </div>
              <div className="rounded-3xl bg-gradient-to-br from-[#0284C7] to-[#38BDF8] text-white p-5 shadow-lg border border-white/25">
                <p className="text-xs font-bold text-sky-100 mb-2">Lead Qualification</p>
                <p className="font-sugo text-4xl font-black text-[#CEFB3D] leading-none mb-1">+140%</p>
                <p className="text-xs text-white/95">Higher lead-to-call conversion automatically.</p>
              </div>
              <div className="rounded-3xl bg-[#CEFB3D] text-heading p-5 shadow-lg border border-lime-400">
                <p className="text-xs font-bold text-heading/75 mb-2">Pipeline Synced</p>
                <p className="font-sugo text-4xl font-black text-heading leading-none mb-1">100%</p>
                <p className="text-xs font-semibold text-heading/85 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  CRM & Calendar Automated
                </p>
              </div>
            </div>
          ) : null}

          {ratingText && (
            <div
              className={cn(
                'flex flex-wrap items-center justify-center gap-2 pt-1 text-xs sm:text-sm font-bold',
                isDarkSurface && surface !== 'sky-hero' ? 'text-white' : 'text-heading'
              )}
            >
              <span>{ratingText}</span>
              <div className="flex items-center gap-0.5 text-amber-500" aria-label="5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  },
};

/* 2. Statistics & Trust Bento Section */
export interface StatsBentoProps {
  showTechMarquee: boolean;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  stat1Value: number;
  stat1Suffix: string;
  stat1Desc: string;
  stat2Value: number;
  stat2Suffix: string;
  stat2Label: string;
  quoteText: string;
  stat3Label: string;
  stat3Value: number;
  stat3Suffix: string;
  stat3Desc: string;
  stat4Label: string;
  stat4Sublabel: string;
  stat4Value: number;
  stat4Suffix: string;
}

export const StatsBentoConfig: ComponentConfig<StatsBentoProps> = {
  label: 'Statistics & Trust Bento',
  fields: {
    showTechMarquee: { type: 'radio', label: 'Tech Stack Marquee', options: [{ label: 'Show', value: true }, { label: 'Hide', value: false }] },
    headingPrefix: { type: 'text', label: 'Heading Start', contentEditable: true },
    headingHighlight: { type: 'text', label: 'Heading Italic Word', contentEditable: true },
    headingSuffix: { type: 'text', label: 'Heading End', contentEditable: true },
    stat1Value: { type: 'number', label: 'Tile 1 Number' },
    stat1Suffix: { type: 'text', label: 'Tile 1 Suffix' },
    stat1Desc: { type: 'textarea', label: 'Tile 1 Description', contentEditable: true },
    stat2Value: { type: 'number', label: 'Tile 2 Number' },
    stat2Suffix: { type: 'text', label: 'Tile 2 Suffix' },
    stat2Label: { type: 'text', label: 'Tile 2 Label', contentEditable: true },
    quoteText: { type: 'textarea', label: 'Client Quote', contentEditable: true },
    stat3Label: { type: 'text', label: 'Tile 3 Label', contentEditable: true },
    stat3Value: { type: 'number', label: 'Tile 3 Number' },
    stat3Suffix: { type: 'text', label: 'Tile 3 Suffix' },
    stat3Desc: { type: 'textarea', label: 'Tile 3 Description', contentEditable: true },
    stat4Label: { type: 'text', label: 'Tile 4 Label', contentEditable: true },
    stat4Sublabel: { type: 'text', label: 'Tile 4 Sublabel', contentEditable: true },
    stat4Value: { type: 'number', label: 'Tile 4 Number' },
    stat4Suffix: { type: 'text', label: 'Tile 4 Suffix' },
  },
  defaultProps: {
    showTechMarquee: true,
    headingPrefix: 'An AI Automation Agency Built To',
    headingHighlight: 'automate',
    headingSuffix: 'Every workflow',
    stat1Value: 50,
    stat1Suffix: '+',
    stat1Desc: 'Custom AI agents, omnichannel bots, end-to-end workflows, and integrated web systems built for growing businesses.',
    stat2Value: 99,
    stat2Suffix: '%',
    stat2Label: 'Client Satisfaction',
    quoteText: 'Their automation system completely reshaped how we qualify leads and book appointments 24/7.',
    stat3Label: 'Workflows Built',
    stat3Value: 200,
    stat3Suffix: '+',
    stat3Desc: 'Automating sales, customer support, WhatsApp, CRM pipelines, and internal ops daily.',
    stat4Label: 'Hours Reclaimed',
    stat4Sublabel: 'For client operations',
    stat4Value: 10,
    stat4Suffix: 'k+',
  },
  render: (props) => (
    <section className="bg-white border-b border-slate-200/80">
      {props.showTechMarquee && (
        <div className="bg-white border-y border-slate-200/80 overflow-hidden">
          <TechMarquee showExtendedRows />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center max-w-4xl mx-auto mb-9 sm:mb-11">
          <h2 className="font-sugo text-4xl sm:text-6xl lg:text-[4.25rem] font-black uppercase text-heading leading-[0.92] tracking-tight [text-wrap:balance]">
            {props.headingPrefix}{' '}
            <span className="font-kage lowercase italic font-extrabold text-[#0284C7]">
              {props.headingHighlight}
            </span>{' '}
            {props.headingSuffix}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div className="md:col-span-4 min-w-0 rounded-3xl border border-[#0284C7]/20 bg-gradient-to-br from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] p-5 sm:p-6 text-white flex flex-col justify-between min-h-[210px] sm:min-h-[260px] shadow-[0_12px_30px_rgba(30,73,99,0.14)]">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-sky-100">
              <span>Floraxen Systems</span>
              <Cpu className="w-4 h-4 shrink-0" aria-hidden="true" />
            </div>
            <div className="mt-6">
              <div className="font-sugo tabular-nums text-5xl sm:text-6xl lg:text-7xl font-black text-[#CEFB3D] leading-[0.86] mb-2">
                <Counter end={Number(props.stat1Value) || 0} suffix={props.stat1Suffix} />
              </div>
              <p className="text-xs sm:text-sm font-medium text-sky-50 leading-relaxed">{props.stat1Desc}</p>
            </div>
          </div>

          <div className="md:col-span-4 min-w-0 rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 flex flex-col justify-between min-h-[210px] sm:min-h-[260px]">
            <div>
              <p className="text-xs font-bold text-slate-500 mb-1.5">Commitment to measurable ROI</p>
              <div className="font-sugo tabular-nums text-5xl sm:text-6xl lg:text-7xl font-black text-heading leading-[0.86]">
                <Counter end={Number(props.stat2Value) || 0} suffix={props.stat2Suffix} />
              </div>
              <p className="text-xs font-bold text-[#0284C7] mt-1.5">{props.stat2Label}</p>
            </div>

            <div className="pt-5 mt-5 border-t border-slate-200/80">
              <p className="text-xs sm:text-sm text-body font-medium leading-relaxed">
                &ldquo;{props.quoteText}&rdquo;
              </p>
            </div>
          </div>

          <div className="md:col-span-4 min-w-0 flex flex-col gap-4">
            <div className="min-w-0 rounded-3xl border border-lime-400 bg-[#CEFB3D] p-5 sm:p-6 flex-1 flex flex-col justify-between text-heading">
              <div>
                <p className="text-xs font-bold text-heading/75 mb-1">{props.stat3Label}</p>
                <div className="font-sugo tabular-nums text-5xl sm:text-6xl font-black text-heading leading-[0.86]">
                  <Counter end={Number(props.stat3Value) || 0} suffix={props.stat3Suffix} />
                </div>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-heading/85 mt-3 leading-relaxed">
                {props.stat3Desc}
              </p>
            </div>

            <div className="min-w-0 rounded-3xl border border-[#075985] bg-[#075985] p-5 sm:p-6 text-white flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-4">
              <div className="min-w-0">
                <p className="text-xs font-bold text-sky-100/80">{props.stat4Label}</p>
                <p className="text-xs text-sky-100/75 mt-0.5">{props.stat4Sublabel}</p>
              </div>
              <div className="font-sugo tabular-nums text-4xl sm:text-6xl font-black text-[#CEFB3D] leading-[0.88] shrink-0">
                <Counter end={Number(props.stat4Value) || 0} suffix={props.stat4Suffix} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  ),
};

/* 3. Workflow Simulator Wrapper */
export interface WorkflowDemoBlockProps {
  sectionId: string;
}

export const WorkflowDemoBlockConfig: ComponentConfig<WorkflowDemoBlockProps> = {
  label: 'Interactive Workflow Demo',
  fields: {
    sectionId: { type: 'text', label: 'Section Anchor ID' },
  },
  defaultProps: {
    sectionId: 'demo',
  },
  render: ({ sectionId }) => (
    <div id={sectionId || 'demo'}>
      <WorkflowDemo />
    </div>
  ),
};

/* 4. Why Automation & Industries Wrappers */
export interface WhyAutomationBlockProps {
  spacing: SectionSpacingToken;
}

export const WhyAutomationBlockConfig: ComponentConfig<WhyAutomationBlockProps> = {
  label: 'Why Automation Comparison',
  fields: {
    spacing: spacingField,
  },
  defaultProps: {
    spacing: 'normal',
  },
  render: ({ spacing }) => (
    <div className={SECTION_SPACING_CLASSES[spacing] === 'py-8 sm:py-12' ? '-my-2' : ''}>
      <WhyAutomation />
    </div>
  ),
};

export interface IndustriesGridBlockProps {
  spacing: SectionSpacingToken;
}

export const IndustriesGridBlockConfig: ComponentConfig<IndustriesGridBlockProps> = {
  label: 'Industries Grid',
  fields: {
    spacing: spacingField,
  },
  defaultProps: {
    spacing: 'normal',
  },
  render: () => <Industries />,
};

/* 5. Call-To-Action Banner */
export interface CTABannerProps {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  surface: SectionSurfaceToken;
}

export const CTABannerConfig: ComponentConfig<CTABannerProps> = {
  label: 'CTA Conversion Banner',
  fields: {
    eyebrow: { type: 'text', label: 'Eyebrow Badge', contentEditable: true },
    headingPrefix: { type: 'text', label: 'Heading Start', contentEditable: true },
    headingHighlight: { type: 'text', label: 'Accent Phrase', contentEditable: true },
    description: { type: 'textarea', label: 'Description', contentEditable: true },
    primaryLabel: { type: 'text', label: 'Primary Button Text', contentEditable: true },
    primaryHref: { type: 'text', label: 'Primary Button Link' },
    secondaryLabel: { type: 'text', label: 'Secondary Button Text', contentEditable: true },
    secondaryHref: { type: 'text', label: 'Secondary Button Link' },
    surface: surfaceField,
  },
  defaultProps: {
    eyebrow: 'Exclusive Early Client Program · First 50 Qualified Clients',
    headingPrefix: 'Ready to Automate',
    headingHighlight: 'anything you run?',
    description:
      'Tell us what your team still does manually — from AI agents and WhatsApp workflows to custom web, social, and brand systems. Book a free strategy consultation or claim a custom AI audit.',
    primaryLabel: 'Book Free Consultation',
    primaryHref: '/book',
    secondaryLabel: 'Claim Free AI Audit',
    secondaryHref: '/audit',
    surface: 'white',
  },
  render: ({
    eyebrow,
    headingPrefix,
    headingHighlight,
    description,
    primaryLabel,
    primaryHref,
    secondaryLabel,
    secondaryHref,
    surface,
    puck,
  }) => {
    const [dismissed] = useState(false);
    if (dismissed) return <></>;
    return (
      <section className={cn('py-10 sm:py-14', SECTION_SURFACE_CLASSES[surface])}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] bg-gradient-to-br from-[#075985] via-[#0284C7] to-[#0EA5E9] p-7 sm:p-12 text-center text-white shadow-[0_18px_42px_rgba(30,73,99,0.18)]">
            {eyebrow && (
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#CEFB3D] mb-2.5">
                {eyebrow}
              </p>
            )}
            <h2 className="font-sugo text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tight mb-3 max-w-4xl mx-auto [text-wrap:balance] leading-[0.88]">
              {headingPrefix}{' '}
              <span className="font-kage lowercase italic text-[#CEFB3D]">{headingHighlight}</span>
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-sky-50/90 mb-6 max-w-2xl mx-auto leading-relaxed">
              {description}
            </p>

            <div className="flex flex-wrap justify-center items-center gap-3">
              {primaryLabel && (
                <SmartLink
                  href={primaryHref}
                  isEditing={puck.isEditing}
                  className="inline-flex items-center justify-center gap-2.5 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-md transition-all min-h-[44px]"
                >
                  <span>{primaryLabel}</span>
                  <span className="w-8 h-8 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </SmartLink>
              )}
              {secondaryLabel && (
                <SmartLink
                  href={secondaryHref}
                  isEditing={puck.isEditing}
                  className="inline-flex items-center justify-center bg-white hover:bg-slate-50 text-heading px-6 py-3 rounded-full text-sm font-bold shadow-sm transition-all min-h-[44px]"
                >
                  {secondaryLabel}
                </SmartLink>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  },
};
