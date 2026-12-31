import { CONTACT_INFO } from '@/config/contact';

export type PaletteId = 'sky-cobalt' | 'obsidian-lime' | 'emerald-mint' | 'ocean-slate';
export type FontPairingId = 'studio-antonio' | 'modern-syne' | 'editorial-oswald' | 'clean-jakarta';
export type ContainerWidthId = '1120px' | '1280px' | '1400px';
export type ButtonStyleId = 'pill' | 'rounded' | 'sharp';
export type SpacingScaleId = 'compact' | 'balanced' | 'airy';

export interface PaletteTokenOption {
  id: PaletteId;
  label: string;
  primary: string;
  primaryHover: string;
  accent: string;
  lime: string;
  surfaceSecondary: string;
  heading: string;
}

export const APPROVED_PALETTES: Record<PaletteId, PaletteTokenOption> = {
  'sky-cobalt': {
    id: 'sky-cobalt',
    label: 'Floraxen Sky & Acid Lime (Default)',
    primary: '#0284C7',
    primaryHover: '#0369A1',
    accent: '#38BDF8',
    lime: '#CEFB3D',
    surfaceSecondary: '#F4F9FD',
    heading: '#000000',
  },
  'obsidian-lime': {
    id: 'obsidian-lime',
    label: 'Obsidian Cobalt & Volt Lime',
    primary: '#0369A1',
    primaryHover: '#075985',
    accent: '#0EA5E9',
    lime: '#D9F99D',
    surfaceSecondary: '#F8FAFC',
    heading: '#09090B',
  },
  'emerald-mint': {
    id: 'emerald-mint',
    label: 'Deep Teal & Lime Accent',
    primary: '#0F766E',
    primaryHover: '#115E59',
    accent: '#14B8A6',
    lime: '#CEFB3D',
    surfaceSecondary: '#F0FDFA',
    heading: '#042F2E',
  },
  'ocean-slate': {
    id: 'ocean-slate',
    label: 'Cobalt Studio & Crisp Ice',
    primary: '#1D4ED8',
    primaryHover: '#1E40AF',
    accent: '#60A5FA',
    lime: '#CEFB3D',
    surfaceSecondary: '#EFF6FF',
    heading: '#0F172A',
  },
};

export const FONT_PAIRINGS: Record<
  FontPairingId,
  { id: FontPairingId; label: string; heading: string; sans: string }
> = {
  'studio-antonio': {
    id: 'studio-antonio',
    label: 'Antonio Display + Plus Jakarta Sans (Default)',
    heading: '"Antonio", "Barlow Condensed", "New Motor", ui-sans-serif, sans-serif',
    sans: '"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif',
  },
  'modern-syne': {
    id: 'modern-syne',
    label: 'Syne Geometric + Plus Jakarta Sans',
    heading: '"Syne", ui-sans-serif, sans-serif',
    sans: '"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif',
  },
  'editorial-oswald': {
    id: 'editorial-oswald',
    label: 'Oswald Condensed + Plus Jakarta Sans',
    heading: '"Oswald", "Bebas Neue", ui-sans-serif, sans-serif',
    sans: '"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif',
  },
  'clean-jakarta': {
    id: 'clean-jakarta',
    label: 'Plus Jakarta Sans Unified',
    heading: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    sans: '"Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif',
  },
};

export interface NavLinkItem {
  name: string;
  href: string;
}

export interface FooterColumnItem {
  title: string;
  links: NavLinkItem[];
}

export interface GlobalSiteSettings {
  theme: {
    paletteId: PaletteId;
    fontPairingId: FontPairingId;
    containerWidth: ContainerWidthId;
    buttonStyle: ButtonStyleId;
    spacingScale: SpacingScaleId;
    cardRadius: 'rounded-2xl' | 'rounded-3xl' | 'rounded-xl';
  };
  navigation: {
    links: NavLinkItem[];
    ctaLabel: string;
    ctaHref: string;
    footerDescription: string;
    footerColumns: FooterColumnItem[];
    copyrightText: string;
  };
  announcement: {
    enabled: boolean;
    badge: string;
    text: string;
    ctaLabel: string;
    ctaHref: string;
    variant: 'lime' | 'cobalt' | 'dark';
  };
  seoDefaults: {
    siteName: string;
    titleTemplate: string;
    defaultDescription: string;
    defaultOgImage: string;
    canonicalBase: string;
  };
  updatedBy: string;
  version: number;
  updatedAt?: unknown;
}

export const DEFAULT_GLOBAL_SETTINGS: GlobalSiteSettings = {
  theme: {
    paletteId: 'sky-cobalt',
    fontPairingId: 'studio-antonio',
    containerWidth: '1280px',
    buttonStyle: 'pill',
    spacingScale: 'balanced',
    cardRadius: 'rounded-3xl',
  },
  navigation: {
    links: [
      { name: 'AI Automation', href: '/ai-automation' },
      { name: 'Voice Agents', href: '/voice-agents' },
      { name: 'Web Development', href: '/web-development' },
      { name: 'Projects', href: '/projects' },
      { name: 'Social Media', href: '/social-media' },
      { name: 'Logo & Branding', href: '/logo-branding' },
      { name: 'Consulting', href: '/book' },
      { name: 'About', href: '/about' },
      { name: 'Contact', href: '/contact' },
    ],
    ctaLabel: 'Automate With Us',
    ctaHref: '/book',
    footerDescription:
      'Floraxen Labs is Bangladesh’s best website development, web & mobile app, and AI automation agency — engineering flagship websites, e-commerce stores, custom CRMs, 24/7 AI agents, social growth, and brand identity.',
    footerColumns: [
      {
        title: 'Services',
        links: [
          { name: 'AI Automation', href: '/ai-automation' },
          { name: 'Voice Agents', href: '/voice-agents' },
          { name: 'All AI Capabilities', href: '/services' },
          { name: 'Web Development', href: '/web-development' },
          { name: 'Social Media', href: '/social-media' },
          { name: 'Logo & Branding', href: '/logo-branding' },
          { name: 'Consulting', href: '/book' },
          { name: 'Plans & Pricing', href: '/pricing' },
        ],
      },
      {
        title: 'Company & Explore',
        links: [
          { name: 'Our Projects', href: '/projects' },
          { name: 'About', href: '/about' },
          { name: 'Meet the Founder', href: '/founder' },
          { name: 'AI Solutions', href: '/solutions' },
          { name: 'Portfolio & Case Studies', href: '/portfolio' },
          { name: 'Free AI Audit', href: '/audit' },
          { name: 'Contact', href: '/contact' },
        ],
      },
      {
        title: 'Resources & Legal',
        links: [
          { name: 'Blog & Insights', href: '/blog' },
          { name: 'HTML Sitemap', href: '/sitemap' },
          { name: 'XML Sitemap', href: '/sitemap.xml' },
          { name: 'Privacy Policy', href: '/privacy-policy' },
          { name: 'Terms of Service', href: '/terms' },
          { name: 'Cookie Policy', href: '/cookie-policy' },
        ],
      },
    ],
    copyrightText: `Floraxen Labs. All rights reserved. · ${CONTACT_INFO.email}`,
  },
  announcement: {
    enabled: false,
    badge: 'New',
    text: 'Claim a complimentary AI Workflow & Automation Audit for your business.',
    ctaLabel: 'Get Free Audit',
    ctaHref: '/audit',
    variant: 'lime',
  },
  seoDefaults: {
    siteName: 'Floraxen Labs',
    titleTemplate: '%s | Floraxen Labs',
    defaultDescription:
      'Floraxen Labs is Bangladesh’s best website development, web & mobile app, and AI automation agency — building custom websites, e-commerce, CRMs, SaaS platforms, and 24/7 AI workflows.',
    defaultOgImage: `${CONTACT_INFO.websiteUrl}/og-image.jpg`,
    canonicalBase: CONTACT_INFO.websiteUrl,
  },
  updatedBy: CONTACT_INFO.email,
  version: 4,
};

export type SectionSurfaceToken = 'white' | 'mist' | 'sky-hero' | 'sky-compact' | 'cobalt' | 'dark' | 'lime-tint';
export type SectionSpacingToken = 'compact' | 'normal' | 'relaxed';

export const SECTION_SURFACE_CLASSES: Record<SectionSurfaceToken, string> = {
  white: 'bg-white text-body',
  mist: 'bg-[#F4F9FD] text-body',
  'sky-hero': 'sky-hero text-white',
  'sky-compact': 'sky-hero-compact text-white',
  cobalt: 'bg-[#0284C7] text-white',
  dark: 'bg-[#050C17] text-white',
  'lime-tint': 'bg-[#CEFB3D]/25 text-heading',
};

export const SECTION_SPACING_CLASSES: Record<SectionSpacingToken, string> = {
  compact: 'py-8 sm:py-12',
  normal: 'py-12 sm:py-16',
  relaxed: 'py-16 sm:py-24',
};
