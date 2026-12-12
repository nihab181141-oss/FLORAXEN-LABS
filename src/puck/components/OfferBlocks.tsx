import type { ComponentConfig } from '@puckeditor/core';
import { ArrowRight, Check, Clock, Star, TrendingUp } from 'lucide-react';
import { projects } from '@/data/projects';
import { useCurrency, type Currency } from '@/context/CurrencyContext';
import { usePricing } from '@/context/PricingContext';
import CurrencySwitcher from '@/components/pricing/CurrencySwitcher';
import {
  SECTION_SPACING_CLASSES,
  SECTION_SURFACE_CLASSES,
  type SectionSpacingToken,
  type SectionSurfaceToken,
} from '@/config/designTokens';
import { cardToneField, iconField, spacingField, surfaceField } from '@/puck/fields/sharedFields';
import { MediaPickerFieldRender } from '@/puck/fields/MediaPickerField';
import {
  CARD_TONE_CLASSES,
  renderFloraxenIcon,
  SmartLink,
  type IconKey,
} from '@/puck/components/helpers';
import { sanitizeUrl } from '@/lib/sanitize';
import { cn } from '@/lib/utils';

/* 1. Services Grid */
export interface ServiceItem {
  num: string;
  icon: IconKey;
  title: string;
  description: string;
  tone: 'white' | 'cobalt' | 'lime' | 'mist' | 'slate';
  spanCols: '3' | '4' | '6';
  href: string;
}

export interface ServicesGridProps {
  headingPrefix: string;
  headingHighlight: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  surface: SectionSurfaceToken;
  spacing: SectionSpacingToken;
  items: ServiceItem[];
}

export const ServicesGridConfig: ComponentConfig<ServicesGridProps> = {
  label: 'Services Grid',
  fields: {
    headingPrefix: { type: 'text', label: 'Heading Start', contentEditable: true },
    headingHighlight: { type: 'text', label: 'Heading Highlight', contentEditable: true },
    subtitle: { type: 'textarea', label: 'Section Intro', contentEditable: true },
    ctaLabel: { type: 'text', label: 'CTA Label', contentEditable: true },
    ctaHref: { type: 'text', label: 'CTA Route' },
    surface: surfaceField,
    spacing: spacingField,
    items: {
      type: 'array',
      label: 'Service Tiles',
      max: 12,
      getItemSummary: (item) => item.title || 'Service Tile',
      arrayFields: {
        num: { type: 'text', label: 'Number Badge' },
        icon: iconField,
        title: { type: 'text', label: 'Title' },
        description: { type: 'textarea', label: 'Description' },
        tone: cardToneField,
        spanCols: {
          type: 'select',
          label: 'Desktop Column Span',
          options: [
            { label: 'Quarter (3 cols)', value: '3' },
            { label: 'Third (4 cols)', value: '4' },
            { label: 'Half (6 cols)', value: '6' },
          ],
        },
        href: { type: 'text', label: 'Link URL' },
      },
    },
  },
  defaultProps: {
    headingPrefix: 'We Automate Anything',
    headingHighlight: 'in your business',
    subtitle:
      'AI automation is our core craft. Tell us any repetitive workflow — we build custom AI agents and systems around it, backed by web development, social media, and branding.',
    ctaLabel: 'Explore AI Automation',
    ctaHref: '/ai-automation',
    surface: 'mist',
    spacing: 'normal',
    items: [
      {
        num: '01',
        icon: 'bot',
        title: 'Custom AI Agents & Chatbots',
        description:
          '24/7 AI assistants trained on your exact offers, pricing, and policies — answering questions, qualifying leads, and booking calls automatically.',
        tone: 'cobalt',
        spanCols: '6',
        href: '/ai-automation',
      },
      {
        num: '02',
        icon: 'message',
        title: 'WhatsApp & Social DM Bots',
        description:
          'Instant, human-like replies inside WhatsApp, Instagram DMs, and Messenger that capture buyer intent and book appointments around the clock.',
        tone: 'lime',
        spanCols: '3',
        href: '/ai-automation',
      },
      {
        num: '03',
        icon: 'workflow',
        title: 'Automate Anything Workflows',
        description:
          'Connect forms, spreadsheets, invoices, APIs, and internal approvals — if your team repeats a task, we engineer an automation around it.',
        tone: 'white',
        spanCols: '3',
        href: '/ai-automation',
      },
      {
        num: '04',
        icon: 'users',
        title: 'CRM & Sales Pipeline AI',
        description:
          'Eliminate lost deals and manual data entry. Every inquiry, follow-up reminder, and pipeline stage stays synced in real time.',
        tone: 'white',
        spanCols: '4',
        href: '/ai-automation',
      },
      {
        num: '05',
        icon: 'cpu',
        title: 'Full Business AI Employees',
        description:
          'Bespoke multi-step AI systems tailored to your exact operations — customer support, lead nurturing, reporting, and back-office automation.',
        tone: 'mist',
        spanCols: '4',
        href: '/ai-automation',
      },
      {
        num: '06',
        icon: 'layers',
        title: 'Web, Social & Brand Studio',
        description:
          'High-converting websites, custom CRMs, social media growth, and logo branding built cleanly alongside your core AI automation stack.',
        tone: 'slate',
        spanCols: '4',
        href: '/services',
      },
    ],
  },
  render: ({
    headingPrefix,
    headingHighlight,
    subtitle,
    ctaLabel,
    ctaHref,
    surface,
    spacing,
    items,
    puck,
  }) => (
    <section
      id="services"
      className={cn(
        'border-b border-slate-200/80',
        SECTION_SURFACE_CLASSES[surface],
        SECTION_SPACING_CLASSES[spacing]
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div className="max-w-2xl text-center md:text-left mx-auto md:mx-0">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-2 leading-[0.9] [text-wrap:balance]">
              {headingPrefix}{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">{headingHighlight}</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium">{subtitle}</p>
          </div>
          {ctaLabel && (
            <SmartLink
              href={ctaHref}
              isEditing={puck.isEditing}
              className="mx-auto md:mx-0 inline-flex items-center gap-2 bg-[#CEFB3D] hover:bg-[#BEF264] text-heading pl-5 pr-2 py-1.5 rounded-full text-sm font-extrabold shadow-sm transition-all whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <span>{ctaLabel}</span>
              <span className="w-7 h-7 rounded-full bg-[#075985] text-[#CEFB3D] flex items-center justify-center">
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </SmartLink>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
          {(items || []).map((service, idx) => {
            const tone = CARD_TONE_CLASSES[service.tone || 'white'];
            const spanClass =
              service.spanCols === '6'
                ? 'lg:col-span-6'
                : service.spanCols === '3'
                  ? 'lg:col-span-3'
                  : 'lg:col-span-4';

            return (
              <div
                key={`${service.title}-${idx}`}
                className={cn(spanClass, 'bento-tile group p-5 sm:p-6 flex flex-col justify-between border', tone.container)}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center shrink-0', tone.iconBg)}>
                      {renderFloraxenIcon(service.icon)}
                    </div>
                    <span className="font-sugo tabular-nums text-3xl font-black leading-none opacity-30">
                      {service.num}
                    </span>
                  </div>
                  <h3 className={cn('font-krisha text-2xl sm:text-[1.65rem] tracking-wide leading-tight mb-1.5', tone.titleText)}>
                    {service.title}
                  </h3>
                  <p className={cn('text-sm leading-relaxed', tone.bodyText)}>{service.description}</p>
                </div>

                <SmartLink
                  href={service.href}
                  isEditing={puck.isEditing}
                  className={cn('mt-5 inline-flex items-center gap-1.5 text-sm font-bold transition-colors min-h-[40px]', tone.linkText)}
                >
                  <span>Learn more</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                </SmartLink>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  ),
};

/* 2. Standalone Service Card (for ColumnsLayout Slots) */
export interface ServiceCardProps {
  badge: string;
  icon: IconKey;
  title: string;
  description: string;
  linkLabel: string;
  linkHref: string;
  tone: 'white' | 'cobalt' | 'lime' | 'mist' | 'slate';
}

export const ServiceCardConfig: ComponentConfig<ServiceCardProps> = {
  label: 'Service Card',
  fields: {
    badge: { type: 'text', label: 'Badge / Number', contentEditable: true },
    icon: iconField,
    title: { type: 'text', label: 'Title', contentEditable: true },
    description: { type: 'textarea', label: 'Description', contentEditable: true },
    linkLabel: { type: 'text', label: 'Link Label', contentEditable: true },
    linkHref: { type: 'text', label: 'Link URL' },
    tone: cardToneField,
  },
  defaultProps: {
    badge: '01',
    icon: 'bot',
    title: 'Custom AI Assistant',
    description: 'Trained on your services and pricing to qualify visitors and book meetings automatically.',
    linkLabel: 'Learn more',
    linkHref: '/services',
    tone: 'white',
  },
  render: ({ badge, icon, title, description, linkLabel, linkHref, tone, puck }) => {
    const cls = CARD_TONE_CLASSES[tone || 'white'];
    return (
      <div className={cn('bento-tile h-full p-6 flex flex-col justify-between border', cls.container)}>
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center shrink-0', cls.iconBg)}>
              {renderFloraxenIcon(icon)}
            </div>
            {badge && <span className="font-sugo text-2xl font-black opacity-35">{badge}</span>}
          </div>
          <h3 className={cn('font-krisha text-2xl tracking-wide leading-tight mb-2', cls.titleText)}>{title}</h3>
          <p className={cn('text-sm leading-relaxed', cls.bodyText)}>{description}</p>
        </div>

        {linkLabel && (
          <SmartLink
            href={linkHref}
            isEditing={puck.isEditing}
            className={cn('mt-5 inline-flex items-center gap-1.5 text-sm font-bold', cls.linkText)}
          >
            <span>{linkLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </SmartLink>
        )}
      </div>
    );
  },
};

/* 3. Pricing Grid (with live Currency Switcher) */
const CURRENCIES: Currency[] = ['BDT', 'USD', 'EUR'];

export interface PricingGridProps {
  eyebrow: string;
  headingPrefix: string;
  headingHighlight: string;
  showCurrencySwitcher: boolean;
  ctaLabel: string;
  ctaHref: string;
  surface: SectionSurfaceToken;
  spacing: SectionSpacingToken;
}

export const PricingGridConfig: ComponentConfig<PricingGridProps> = {
  label: 'Pricing Grid (BDT/USD/EUR)',
  fields: {
    eyebrow: { type: 'text', label: 'Eyebrow Badge', contentEditable: true },
    headingPrefix: { type: 'text', label: 'Heading Start', contentEditable: true },
    headingHighlight: { type: 'text', label: 'Heading Highlight', contentEditable: true },
    showCurrencySwitcher: {
      type: 'radio',
      label: 'Currency Switcher',
      options: [
        { label: 'Show Live Switcher', value: true },
        { label: 'Hide', value: false },
      ],
    },
    ctaLabel: { type: 'text', label: 'Card CTA Label', contentEditable: true },
    ctaHref: { type: 'text', label: 'Card CTA Route' },
    surface: surfaceField,
    spacing: spacingField,
  },
  defaultProps: {
    eyebrow: 'AI Automation Plans · First 50 Qualified Clients',
    headingPrefix: 'AI Automation',
    headingHighlight: 'pricing',
    showCurrencySwitcher: true,
    ctaLabel: 'Start Your Project',
    ctaHref: '/book',
    surface: 'white',
    spacing: 'normal',
  },
  render: ({
    eyebrow,
    headingPrefix,
    headingHighlight,
    showCurrencySwitcher,
    ctaLabel,
    ctaHref,
    surface,
    spacing,
    puck,
  }) => {
    const { currency, setCurrency } = useCurrency();
    const { omnichannelTiers, omnichannelSetup } = usePricing();

    return (
      <section
        id="pricing"
        className={cn(SECTION_SURFACE_CLASSES[surface], SECTION_SPACING_CLASSES[spacing])}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            {eyebrow && (
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0284C7] mb-2">
                {eyebrow}
              </p>
            )}
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-3 leading-[0.9]">
              {headingPrefix}{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">{headingHighlight}</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium mb-5">
              One-Time Setup:{' '}
              <span className="font-extrabold text-heading tabular-nums">
                {omnichannelSetup.price[currency]}
              </span>{' '}
              <span className="text-xs text-slate-600">({omnichannelSetup.qualifier})</span>
            </p>
            {showCurrencySwitcher && (
              <div className="flex flex-col items-center gap-2">
                <CurrencySwitcher />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 max-w-5xl mx-auto items-stretch">
            {omnichannelTiers.map((tier, idx) => {
              const popular = Boolean(tier.recommended);
              const isLime = idx === 2;
              const rawPrice = tier.price[currency] || '';
              const slashIdx = rawPrice.indexOf('/');
              const price = slashIdx >= 0 ? rawPrice.slice(0, slashIdx).trim() : rawPrice;
              const period = slashIdx >= 0 ? rawPrice.slice(slashIdx + 1).trim() : '';

              return (
                <div
                  key={tier.id}
                  className={cn(
                    'bento-tile min-w-0 p-5 sm:p-7 flex flex-col border',
                    popular
                      ? 'bg-gradient-to-br from-[#0284C7] via-[#0369A1] to-[#075985] text-white border-[#0284C7]/40'
                      : isLime
                        ? 'bg-[#CEFB3D] border-lime-400 text-heading'
                        : 'bg-white border-slate-200/90 text-heading'
                  )}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className={cn('font-krisha text-3xl tracking-wide', popular ? 'text-white' : 'text-heading')}>
                      {tier.name}
                    </h3>
                    {popular && <span className="text-xs font-extrabold text-[#CEFB3D]">Recommended</span>}
                  </div>

                  <p className={cn('text-sm mb-4', popular ? 'text-sky-100/90' : 'text-body font-medium')}>
                    {tier.positioning}
                  </p>

                  <div className="mb-5 pb-5 border-b border-current/15">
                    <div className="flex items-baseline gap-1">
                      <span
                        className={cn(
                          'font-sugo tabular-nums text-4xl sm:text-5xl font-black leading-[0.88]',
                          popular ? 'text-[#CEFB3D]' : 'text-heading'
                        )}
                      >
                        {price}
                      </span>
                      {period && (
                        <span className={cn('text-sm font-bold', popular ? 'text-sky-100/90' : 'text-body')}>
                          /{period}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {CURRENCIES.map((code) => {
                        const [shortAmount] = (tier.price[code] || '').split('/');
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setCurrency(code)}
                            className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-black/10 hover:bg-black/15 cursor-pointer"
                          >
                            {code} {shortAmount}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <ul className="space-y-2 mb-6 flex-1">
                    {[
                      tier.compare.supportedChannels,
                      tier.compare.workflowCapacity,
                      tier.compare.automationDepth,
                      tier.compare.prioritySupport ? 'Priority Support' : 'Email Support',
                    ].map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check
                          className={cn('w-4 h-4 mt-0.5 shrink-0', popular ? 'text-[#CEFB3D]' : 'text-heading')}
                          aria-hidden="true"
                        />
                        <span className={cn('text-sm font-semibold', popular ? 'text-white' : 'text-heading')}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <SmartLink
                    href={ctaHref}
                    isEditing={puck.isEditing}
                    className={cn(
                      'inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-full text-sm font-extrabold min-h-[44px]',
                      popular
                        ? 'bg-[#CEFB3D] text-heading'
                        : isLime
                          ? 'bg-[#075985] text-[#CEFB3D]'
                          : 'bg-[#0284C7] text-white'
                    )}
                  >
                    <span>{ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </SmartLink>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  },
};

/* 4. Custom Pricing Card (fully custom pricing in ColumnsLayout Slots) */
export interface PricingCardProps {
  name: string;
  badge: string;
  referencePrice: string;
  price: string;
  period: string;
  description: string;
  featuresText: string;
  ctaLabel: string;
  ctaHref: string;
  tone: 'white' | 'cobalt' | 'lime' | 'mist' | 'slate';
}

export const PricingCardConfig: ComponentConfig<PricingCardProps> = {
  label: 'Custom Pricing Card',
  fields: {
    name: { type: 'text', label: 'Package Name', contentEditable: true },
    badge: { type: 'text', label: 'Highlight Tag', contentEditable: true },
    referencePrice: { type: 'text', label: 'Strikethrough Reference Price (optional)', contentEditable: true },
    price: { type: 'text', label: 'Selling Price', contentEditable: true },
    period: { type: 'text', label: 'Billing Period', contentEditable: true },
    description: { type: 'textarea', label: 'Package Summary', contentEditable: true },
    featuresText: { type: 'textarea', label: 'Features (one per line)' },
    ctaLabel: { type: 'text', label: 'Button Label', contentEditable: true },
    ctaHref: { type: 'text', label: 'Button Link' },
    tone: cardToneField,
  },
  defaultProps: {
    name: 'Growth AI Package',
    badge: 'Most Popular',
    referencePrice: 'BDT 15,000',
    price: 'BDT 10,000',
    period: '/month',
    description: 'Complete website + WhatsApp AI qualification + automated consultation booking.',
    featuresText: 'Custom Website & Booking\nWhatsApp & IG Automation\nCRM Lead Sync\nPriority Support',
    ctaLabel: 'Start Your Project',
    ctaHref: '/book',
    tone: 'cobalt',
  },
  render: ({
    name,
    badge,
    referencePrice,
    price,
    period,
    description,
    featuresText,
    ctaLabel,
    ctaHref,
    tone,
    puck,
  }) => {
    const cls = CARD_TONE_CLASSES[tone || 'white'];
    const isDark = tone === 'cobalt' || tone === 'slate';
    const features = (featuresText || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    return (
      <div className={cn('bento-tile h-full p-6 sm:p-7 flex flex-col border', cls.container)}>
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className={cn('font-krisha text-3xl tracking-wide', cls.titleText)}>{name}</h3>
          {badge && (
            <span className={cn('text-xs font-extrabold', isDark ? 'text-[#CEFB3D]' : 'text-[#0284C7]')}>
              {badge}
            </span>
          )}
        </div>
        <p className={cn('text-sm mb-4', cls.bodyText)}>{description}</p>

        <div className="mb-5 pb-5 border-b border-current/15">
          {referencePrice && (
            <div className="text-xs line-through opacity-65 font-semibold mb-1">{referencePrice}</div>
          )}
          <div className="flex items-baseline gap-1">
            <span
              className={cn(
                'font-sugo tabular-nums text-4xl sm:text-5xl font-black leading-[0.88]',
                isDark ? 'text-[#CEFB3D]' : 'text-heading'
              )}
            >
              {price}
            </span>
            {period && <span className="text-sm font-bold opacity-85">{period}</span>}
          </div>
        </div>

        <ul className="space-y-2 mb-6 flex-1">
          {features.map((feat, i) => (
            <li key={`${feat}-${i}`} className="flex items-start gap-2">
              <Check
                className={cn('w-4 h-4 mt-0.5 shrink-0', isDark ? 'text-[#CEFB3D]' : 'text-heading')}
                aria-hidden="true"
              />
              <span className="text-sm font-semibold">{feat}</span>
            </li>
          ))}
        </ul>

        <SmartLink
          href={ctaHref}
          isEditing={puck.isEditing}
          className={cn(
            'inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-full text-sm font-extrabold min-h-[44px]',
            isDark ? 'bg-[#CEFB3D] text-heading' : 'bg-[#0284C7] text-white'
          )}
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </SmartLink>
      </div>
    );
  },
};

/* 5. Portfolio Grid & Project Showcase */
export interface PortfolioGridProps {
  headingPrefix: string;
  headingHighlight: string;
  subtitle: string;
  maxItems: number;
  surface: SectionSurfaceToken;
  spacing: SectionSpacingToken;
}

export const PortfolioGridConfig: ComponentConfig<PortfolioGridProps> = {
  label: 'Portfolio Grid',
  fields: {
    headingPrefix: { type: 'text', label: 'Heading Start', contentEditable: true },
    headingHighlight: { type: 'text', label: 'Heading Highlight', contentEditable: true },
    subtitle: { type: 'textarea', label: 'Subtitle', contentEditable: true },
    maxItems: { type: 'number', label: 'Max Case Studies to Display', min: 1, max: 12 },
    surface: surfaceField,
    spacing: spacingField,
  },
  defaultProps: {
    headingPrefix: 'Featured Case',
    headingHighlight: 'studies',
    subtitle: 'Verified AI automation, omnichannel chat, and custom web builds across industries.',
    maxItems: 6,
    surface: 'white',
    spacing: 'normal',
  },
  render: ({ headingPrefix, headingHighlight, subtitle, maxItems, surface, spacing, puck }) => {
    const visibleProjects = projects.slice(0, Math.max(1, Math.min(12, Number(maxItems) || 6)));
    const banners = [
      'bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] text-white',
      'bg-[#CEFB3D] text-[#000000]',
      'bg-[#075985] text-white',
    ];

    return (
      <section className={cn(SECTION_SURFACE_CLASSES[surface], SECTION_SPACING_CLASSES[spacing])}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-9">
            <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading mb-2 leading-[0.9]">
              {headingPrefix}{' '}
              <span className="font-kage lowercase italic text-[#0284C7]">{headingHighlight}</span>
            </h2>
            <p className="text-sm sm:text-base text-body font-medium">{subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {visibleProjects.map((project, idx) => (
              <div
                key={project.id}
                className="group bg-white rounded-3xl border border-sky-100 overflow-hidden shadow-sm bento-tile flex flex-col"
              >
                <div className={cn('p-5', banners[idx % banners.length])}>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold opacity-90 mb-3">
                    <span className="uppercase tracking-wider">{project.industry}</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {project.duration}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                    <p className="text-sm sm:text-base font-extrabold leading-snug">{project.result}</p>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="font-krisha text-xl sm:text-2xl tracking-wide text-heading mb-2 leading-tight">
                    {project.title}
                  </h3>
                  <p className="text-sm text-body leading-relaxed mb-4 line-clamp-3">
                    {project.solutionIntro}
                  </p>
                  <div className="text-xs font-semibold text-primary mb-5">
                    {project.serviceTags.join(' • ')}
                  </div>
                  <SmartLink
                    href={`/case-study/${project.id}`}
                    isEditing={puck.isEditing}
                    className="mt-auto inline-flex items-center justify-center gap-2 w-full py-2.5 px-6 rounded-full text-xs sm:text-sm font-extrabold bg-sky-50 group-hover:bg-[#0284C7] group-hover:text-white text-heading transition-all min-h-[42px]"
                  >
                    <span>View Case Study</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </SmartLink>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  },
};

export interface ProjectShowcaseProps {
  industry: string;
  duration: string;
  resultHeadline: string;
  title: string;
  summary: string;
  stack: string;
  imageUrl: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

export const ProjectShowcaseConfig: ComponentConfig<ProjectShowcaseProps> = {
  label: 'Project Showcase Card',
  fields: {
    industry: { type: 'text', label: 'Industry Tag', contentEditable: true },
    duration: { type: 'text', label: 'Delivery Timeline', contentEditable: true },
    resultHeadline: { type: 'text', label: 'Outcome Metric', contentEditable: true },
    title: { type: 'text', label: 'Project Title', contentEditable: true },
    summary: { type: 'textarea', label: 'Solution Summary', contentEditable: true },
    stack: { type: 'text', label: 'Tech Stack', contentEditable: true },
    imageUrl: { type: 'custom', label: 'Optional Project Screenshot', render: MediaPickerFieldRender },
    imageAlt: { type: 'text', label: 'Screenshot Alt Text' },
    ctaLabel: { type: 'text', label: 'Button Label', contentEditable: true },
    ctaHref: { type: 'text', label: 'Case Study Link' },
  },
  defaultProps: {
    industry: 'Healthcare & Clinics',
    duration: '10 Days',
    resultHeadline: '80% of patient inquiries booked automatically in 1.2 seconds',
    title: 'Omnichannel Patient Concierge & Booking System',
    summary: 'Unified WhatsApp, Instagram, and web booking synced with calendar availability and automated reminders.',
    stack: 'React • AI Agent • WhatsApp Cloud API • CRM Sync',
    imageUrl: '',
    imageAlt: 'Case study dashboard preview',
    ctaLabel: 'Book Similar Build',
    ctaHref: '/book',
  },
  render: (props) => {
    const safeImage = sanitizeUrl(props.imageUrl, '');
    return (
      <div className="bento-tile bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-sm flex flex-col h-full">
        {safeImage && (
          <img
            src={safeImage}
            alt={props.imageAlt || props.title}
            className="w-full h-48 object-cover border-b border-slate-200"
          />
        )}
        <div className="p-5 bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] text-white">
          <div className="flex items-center justify-between text-xs font-bold opacity-90 mb-2">
            <span className="uppercase tracking-wider">{props.industry}</span>
            <span>{props.duration}</span>
          </div>
          <p className="text-sm font-extrabold leading-snug">{props.resultHeadline}</p>
        </div>
        <div className="p-6 flex-1 flex flex-col">
          <h3 className="font-krisha text-2xl text-heading mb-2">{props.title}</h3>
          <p className="text-sm text-body leading-relaxed mb-4 flex-1">{props.summary}</p>
          <p className="text-xs font-semibold text-primary mb-4">{props.stack}</p>
          <SmartLink
            href={props.ctaHref}
            isEditing={props.puck.isEditing}
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-5 rounded-full text-sm font-extrabold bg-[#CEFB3D] hover:bg-[#BEF264] text-heading"
          >
            <span>{props.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </SmartLink>
        </div>
      </div>
    );
  },
};

/* 6. Testimonials Grid */
export interface TestimonialCardItem {
  name: string;
  company: string;
  industry: string;
  quote: string;
  tone: 'mist' | 'lime' | 'white';
}

export interface TestimonialsProps {
  headingPrefix: string;
  headingHighlight: string;
  subtitle: string;
  surface: SectionSurfaceToken;
  spacing: SectionSpacingToken;
  items: TestimonialCardItem[];
}

export const TestimonialsConfig: ComponentConfig<TestimonialsProps> = {
  label: 'Testimonials Section',
  fields: {
    headingPrefix: { type: 'text', label: 'Heading Start', contentEditable: true },
    headingHighlight: { type: 'text', label: 'Heading Highlight', contentEditable: true },
    subtitle: { type: 'textarea', label: 'Subtitle', contentEditable: true },
    surface: surfaceField,
    spacing: spacingField,
    items: {
      type: 'array',
      label: 'Client Testimonials',
      max: 9,
      getItemSummary: (item) => `${item.name} (${item.company})`,
      arrayFields: {
        name: { type: 'text', label: 'Client Name' },
        company: { type: 'text', label: 'Company' },
        industry: { type: 'text', label: 'Industry' },
        quote: { type: 'textarea', label: 'Testimonial Quote' },
        tone: {
          type: 'select',
          label: 'Card Style',
          options: [
            { label: 'Ice Sky', value: 'mist' },
            { label: 'Acid Lime', value: 'lime' },
            { label: 'Pure White', value: 'white' },
          ],
        },
      },
    },
  },
  defaultProps: {
    headingPrefix: 'Trusted by Growing',
    headingHighlight: 'teams',
    subtitle: 'Verified outcomes from service businesses that replaced manual follow-ups with Floraxen Labs systems.',
    surface: 'mist',
    spacing: 'normal',
    items: [
      {
        name: 'Sarah Jenkins',
        company: 'Apex Clinics',
        industry: 'Healthcare',
        quote:
          'Floraxen Labs completely transformed how we handle patient bookings. The AI agent handles 80% of our inquiries, saving our front desk hours every day.',
        tone: 'mist',
      },
      {
        name: 'Michael Chen',
        company: 'Elevate Real Estate',
        industry: 'Real Estate',
        quote:
          'We used to miss leads after hours. Now, the AI instantly qualifies them and books showings straight into our calendar. It paid for itself in week one.',
        tone: 'lime',
      },
      {
        name: 'David Rossi',
        company: 'Rossi Legal Group',
        industry: 'Law Firm',
        quote:
          'The workflow automation they built for our client intake is flawless. What used to take 3 days of back-and-forth now happens in 10 minutes.',
        tone: 'white',
      },
    ],
  },
  render: ({ headingPrefix, headingHighlight, subtitle, surface, spacing, items }) => (
    <section
      className={cn(
        'border-y border-slate-200/80',
        SECTION_SURFACE_CLASSES[surface],
        SECTION_SPACING_CLASSES[spacing]
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="font-sugo text-4xl sm:text-6xl font-black uppercase text-heading leading-[0.9] mb-2">
            {headingPrefix}{' '}
            <span className="font-kage lowercase italic text-[#0284C7]">{headingHighlight}</span>
          </h2>
          <p className="text-sm sm:text-base text-body font-medium">{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {(items || []).map((test, idx) => {
            const bg =
              test.tone === 'lime'
                ? 'bg-[#CEFB3D] border-lime-400'
                : test.tone === 'mist'
                  ? 'bg-[#E0F2FE] border-sky-200'
                  : 'bg-white border-slate-200/90';

            const badge =
              test.tone === 'lime'
                ? 'bg-[#075985] text-[#CEFB3D]'
                : test.tone === 'mist'
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-[#075985] text-white';

            return (
              <div key={`${test.name}-${idx}`} className={cn('bento-tile p-6 flex flex-col justify-between border', bg)}>
                <div>
                  <div className="flex items-center gap-1 mb-3.5 text-amber-600" aria-label="5 out of 5 stars">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} aria-hidden="true" className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm sm:text-base text-heading font-semibold leading-relaxed mb-5">
                    &ldquo;{test.quote}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-heading/10">
                  <div className={cn('w-10 h-10 rounded-full font-sugo font-black text-base flex items-center justify-center shrink-0', badge)}>
                    {(test.name || 'FL')
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="font-krisha text-xl text-heading tracking-wide leading-none">{test.name}</h3>
                    <p className="text-xs text-body font-semibold mt-0.5">
                      {test.company} · {test.industry}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  ),
};
