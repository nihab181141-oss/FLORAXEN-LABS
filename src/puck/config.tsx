import type { ReactNode } from 'react';
import type { Config } from '@puckeditor/core';
import { MemoryRouter, useInRouterContext } from 'react-router-dom';
import { CurrencyProvider } from '@/context/CurrencyContext';
import {
  AnnouncementBarConfig,
  ColumnsLayoutConfig,
  FooterBlockConfig,
  NavbarBlockConfig,
  SpacerBlockConfig,
} from '@/puck/components/LayoutBlocks';
import {
  CTABannerConfig,
  HeroBannerConfig,
  IndustriesGridBlockConfig,
  StatsBentoConfig,
  WhyAutomationBlockConfig,
  WorkflowDemoBlockConfig,
} from '@/puck/components/HeroAndStatsBlocks';
import {
  PortfolioGridConfig,
  PricingCardConfig,
  PricingGridConfig,
  ProjectShowcaseConfig,
  ServiceCardConfig,
  ServicesGridConfig,
  TestimonialsConfig,
} from '@/puck/components/OfferBlocks';
import {
  BentoGridConfig,
  FAQSectionConfig,
  ImageSectionConfig,
  TextSectionConfig,
} from '@/puck/components/ContentBlocks';

function OptionalRouter({ children }: { children: ReactNode }) {
  const inRouter = useInRouterContext();
  if (inRouter) return <>{children}</>;
  return <MemoryRouter>{children}</MemoryRouter>;
}

export const puckConfig: Config = {
  root: {
    render: ({ children }) => (
      <OptionalRouter>
        <CurrencyProvider>
          <div className="bg-bg text-body font-sans antialiased">{children}</div>
        </CurrencyProvider>
      </OptionalRouter>
    ),
  },
  categories: {
    heroes: {
      title: 'Hero & Conversion Banners',
      components: ['HeroBanner', 'CTABanner', 'StatsBento'],
    },
    floraxenSections: {
      title: 'Floraxen Studio Sections',
      components: [
        'ServicesGrid',
        'WorkflowDemo',
        'WhyAutomation',
        'IndustriesGrid',
        'PricingGrid',
        'PortfolioGrid',
        'Testimonials',
        'FAQSection',
      ],
    },
    cardsAndContent: {
      title: 'Modular Cards & Content',
      components: [
        'TextSection',
        'ImageSection',
        'BentoGrid',
        'ServiceCard',
        'PricingCard',
        'ProjectShowcase',
      ],
    },
    layoutAndChrome: {
      title: 'Layout & Navigation Chrome',
      components: ['ColumnsLayout', 'AnnouncementBar', 'NavbarBlock', 'FooterBlock', 'SpacerBlock'],
    },
  },
  components: {
    HeroBanner: HeroBannerConfig,
    StatsBento: StatsBentoConfig,
    ServicesGrid: ServicesGridConfig,
    WorkflowDemo: WorkflowDemoBlockConfig,
    WhyAutomation: WhyAutomationBlockConfig,
    IndustriesGrid: IndustriesGridBlockConfig,
    PricingGrid: PricingGridConfig,
    PortfolioGrid: PortfolioGridConfig,
    Testimonials: TestimonialsConfig,
    FAQSection: FAQSectionConfig,
    CTABanner: CTABannerConfig,
    TextSection: TextSectionConfig,
    ImageSection: ImageSectionConfig,
    BentoGrid: BentoGridConfig,
    ServiceCard: ServiceCardConfig,
    PricingCard: PricingCardConfig,
    ProjectShowcase: ProjectShowcaseConfig,
    ColumnsLayout: ColumnsLayoutConfig,
    AnnouncementBar: AnnouncementBarConfig,
    NavbarBlock: NavbarBlockConfig,
    FooterBlock: FooterBlockConfig,
    SpacerBlock: SpacerBlockConfig,
  },
};
