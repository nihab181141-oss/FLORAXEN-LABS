import type { Data } from '@puckeditor/core';
import { CONTACT_INFO } from '@/config/contact';

const SITE_URL = CONTACT_INFO.websiteUrl;

export interface PageSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  ogImage: string;
  robots: 'index, follow' | 'noindex, nofollow';
}

export interface SystemPageSeed {
  id: string;
  slug: string;
  title: string;
  isSystemPage: boolean;
  seo: PageSeoMeta;
  data: Data;
}

export function createBlankPageData(title: string): Data {
  return {
    root: { props: {} },
    content: [
      {
        type: 'HeroBanner',
        props: {
          id: `hero-${Date.now().toString(36)}`,
          mode: 'custom-visual',
          eyebrow: 'Floraxen Labs Studio',
          headlinePrefix: title,
          headlineHighlight: 'by floraxen',
          subtitle: 'Edit any heading, card, spacing, or button visually and click Publish when ready.',
          primaryCtaLabel: 'Book Consultation',
          primaryCtaHref: '/book',
          secondaryCtaLabel: 'Claim Free Audit',
          secondaryCtaHref: '/audit',
          ratingText: 'Rated 4.9/5 across 50+ delivered client systems',
          heroImageUrl: '',
          heroImageAlt: `${title} visual`,
          surface: 'sky-compact',
        },
      },
      {
        type: 'TextSection',
        props: {
          id: `text-${Date.now().toString(36)}`,
          eyebrow: 'Overview',
          headingPrefix: 'Built around',
          headingHighlight: 'measurable outcomes',
          body: 'Click directly on any paragraph or drag new cards and grids from the left component panel.',
          ctaLabel: 'Contact Floraxen Labs',
          ctaHref: '/contact',
          align: 'center',
          surface: 'white',
          spacing: 'normal',
        },
      },
      {
        type: 'CTABanner',
        props: {
          id: `cta-${Date.now().toString(36)}`,
          eyebrow: 'Early Client Program · First 50 Qualified Clients',
          headingPrefix: 'Ready to Automate',
          headingHighlight: 'your operations?',
          description:
            'Stop losing hours and qualified leads to manual follow-ups. Book a free consultation or request a custom AI audit.',
          primaryLabel: 'Book Free Consultation',
          primaryHref: '/book',
          secondaryLabel: 'Claim Free AI Audit',
          secondaryHref: '/audit',
          surface: 'white',
        },
      },
    ],
  };
}

export const SYSTEM_PAGE_SEEDS: SystemPageSeed[] = [
  {
    id: 'home',
    slug: '/',
    title: 'Home',
    isSystemPage: true,
    seo: {
      title: 'Floraxen Labs | AI Automation Agency — Automate Anything',
      description:
        'Floraxen Labs is an AI automation agency built to automate anything your business runs — custom AI agents, WhatsApp & social bots, CRM pipelines, and end-to-end workflows, plus web, social & branding.',
      canonicalUrl: `${SITE_URL}/`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: {
      root: { props: {} },
      content: [
        {
          type: 'HeroBanner',
          props: {
            id: 'home-hero',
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
            heroImageAlt: 'Floraxen Labs AI automation system showcase',
            surface: 'sky-hero',
          },
        },
        {
          type: 'StatsBento',
          props: {
            id: 'home-stats',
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
            quoteText:
              'Their automation system completely reshaped how we qualify leads and book appointments 24/7.',
            stat3Label: 'Workflows Built',
            stat3Value: 200,
            stat3Suffix: '+',
            stat3Desc: 'Automating sales, customer support, WhatsApp, CRM pipelines, and internal ops daily.',
            stat4Label: 'Hours Reclaimed',
            stat4Sublabel: 'For client operations',
            stat4Value: 10,
            stat4Suffix: 'k+',
          },
        },
        {
          type: 'ServicesGrid',
          props: {
            id: 'home-services',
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
        },
        {
          type: 'WorkflowDemo',
          props: { id: 'home-demo', sectionId: 'demo' },
        },
        {
          type: 'WhyAutomation',
          props: { id: 'home-why', spacing: 'normal' },
        },
        {
          type: 'IndustriesGrid',
          props: { id: 'home-industries', spacing: 'normal' },
        },
        {
          type: 'PricingGrid',
          props: {
            id: 'home-pricing',
            eyebrow: 'AI Automation Plans · First 50 Qualified Clients',
            headingPrefix: 'AI Automation',
            headingHighlight: 'pricing',
            showCurrencySwitcher: true,
            ctaLabel: 'Start Your Project',
            ctaHref: '/book',
            surface: 'white',
            spacing: 'normal',
          },
        },
        {
          type: 'Testimonials',
          props: {
            id: 'home-testimonials',
            headingPrefix: 'Trusted by Growing',
            headingHighlight: 'teams',
            subtitle:
              'Verified outcomes from service businesses that replaced manual follow-ups with Floraxen Labs systems.',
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
        },
        {
          type: 'FAQSection',
          props: {
            id: 'home-faq',
            headingPrefix: 'Frequently Asked',
            headingHighlight: 'questions',
            surface: 'white',
            spacing: 'normal',
            items: [
              {
                question: 'What is AI Automation, and how does it help my business?',
                answer:
                  'AI Automation uses dependable software workflows and trained assistants to reply to inquiries in seconds, qualify leads, update your CRM, and book calls.',
              },
              {
                question: 'How long does setup take?',
                answer:
                  'Most custom websites, AI chatbots, and omnichannel automation workflows launch within 7 to 14 days cleanly around your existing tools.',
              },
              {
                question: 'Can you integrate WhatsApp, Instagram, and Facebook together?',
                answer:
                  'Yes. We unify WhatsApp, Instagram DMs, Facebook Messenger, Email, and your CRM into one reliable omnichannel system.',
              },
            ],
          },
        },
        {
          type: 'CTABanner',
          props: {
            id: 'home-cta',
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
        },
      ],
    },
  },
  {
    id: 'services',
    slug: '/services',
    title: 'Services',
    isSystemPage: true,
    seo: {
      title: 'AI Automation Services | Floraxen Labs',
      description:
        'Explore custom AI agents, omnichannel WhatsApp & social DM automation, CRM sync, and custom workflow automation from Floraxen Labs — plus web development, social media, and branding.',
      canonicalUrl: `${SITE_URL}/services`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: {
      root: { props: {} },
      content: [
        {
          type: 'HeroBanner',
          props: {
            id: 'services-hero',
            mode: 'custom-visual',
            eyebrow: 'AI Automation Agency',
            headlinePrefix: 'AI Automation Built To',
            headlineHighlight: 'automate anything',
            subtitle:
              'We automate anything repetitive in your business — AI agents, WhatsApp & social DMs, CRM pipelines, and bespoke workflows — alongside custom websites, social growth, and branding.',
            primaryCtaLabel: 'Book Strategy Call',
            primaryCtaHref: '/book',
            secondaryCtaLabel: 'View Pricing',
            secondaryCtaHref: '/pricing',
            ratingText: '7–14 Day Typical Live Launch',
            heroImageUrl: '',
            heroImageAlt: 'Floraxen Labs services showcase',
            surface: 'sky-compact',
          },
        },
        {
          type: 'ServicesGrid',
          props: {
            id: 'services-grid',
            headingPrefix: 'Everything We Build',
            headingHighlight: 'for growth',
            subtitle: 'Select and customize any capability below directly inside the visual editor.',
            ctaLabel: 'Request Custom Quote',
            ctaHref: '/contact',
            surface: 'mist',
            spacing: 'normal',
            items: [
              {
                num: '01',
                icon: 'bot',
                title: 'AI Chatbots & Concierges',
                description:
                  '24/7 website chat assistants trained on your exact knowledge base and consultation booking rules.',
                tone: 'cobalt',
                spanCols: '6',
                href: '/book',
              },
              {
                num: '02',
                icon: 'message',
                title: 'WhatsApp & Social DMs',
                description:
                  'Unified AI triage across WhatsApp Cloud API, Instagram DMs, and Facebook Messenger.',
                tone: 'lime',
                spanCols: '6',
                href: '/book',
              },
              {
                num: '03',
                icon: 'users',
                title: 'CRM & Pipeline Sync',
                description: 'Automated lead scoring, instant alerts, and tidy pipeline records.',
                tone: 'white',
                spanCols: '4',
                href: '/book',
              },
              {
                num: '04',
                icon: 'workflow',
                title: 'Workflow Automation',
                description: 'Connect forms, spreadsheets, calendars, and webhooks seamlessly.',
                tone: 'mist',
                spanCols: '4',
                href: '/book',
              },
              {
                num: '05',
                icon: 'calendar',
                title: 'Custom Web & Booking',
                description: 'High-converting sites built for speed, SEO, and instant booking.',
                tone: 'slate',
                spanCols: '4',
                href: '/pricing',
              },
            ],
          },
        },
        {
          type: 'CTABanner',
          props: {
            id: 'services-cta',
            eyebrow: 'Free Roadmap Session',
            headingPrefix: 'Want a custom',
            headingHighlight: 'automation plan?',
            description: 'Share your current bottlenecks and receive a tailored system architecture within 24 hours.',
            primaryLabel: 'Book Free Consultation',
            primaryHref: '/book',
            secondaryLabel: 'Free AI Audit',
            secondaryHref: '/audit',
            surface: 'white',
          },
        },
      ],
    },
  },
  {
    id: 'solutions',
    slug: '/solutions',
    title: 'Solutions',
    isSystemPage: true,
    seo: {
      title: 'Business AI Solutions | Floraxen Labs',
      description:
        'Connect lead capture, omnichannel messaging, CRM pipelines, and automated booking with Floraxen Labs.',
      canonicalUrl: `${SITE_URL}/solutions`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: {
      root: { props: {} },
      content: [
        {
          type: 'HeroBanner',
          props: {
            id: 'solutions-hero',
            mode: 'custom-visual',
            eyebrow: 'Connected Architecture',
            headlinePrefix: 'Turn Every Inquiry Into',
            headlineHighlight: 'booked revenue',
            subtitle: 'End-to-end AI qualification, CRM tracking, and automated follow-ups working seamlessly together.',
            primaryCtaLabel: 'Book Consultation',
            primaryCtaHref: '/book',
            secondaryCtaLabel: 'Claim Free Audit',
            secondaryCtaHref: '/audit',
            ratingText: 'Zero Manual Follow-Up Gaps',
            heroImageUrl: '',
            heroImageAlt: 'Floraxen Labs solutions',
            surface: 'sky-compact',
          },
        },
        {
          type: 'WorkflowDemo',
          props: { id: 'solutions-demo', sectionId: 'demo' },
        },
        {
          type: 'BentoGrid',
          props: {
            id: 'solutions-bento',
            headingPrefix: 'Designed for',
            headingHighlight: 'operational scale',
            surface: 'mist',
            spacing: 'normal',
            tiles: [
              {
                tag: 'Speed',
                icon: 'bot',
                title: 'Under 2s First Response',
                description: 'Never lose high-intent prospects to slow response delays across WhatsApp or web chat.',
                tone: 'cobalt',
              },
              {
                tag: 'Clarity',
                icon: 'users',
                title: 'Unified Lead Memory',
                description: 'Every inquiry is summarized, tagged by intent, and routed straight to your team.',
                tone: 'white',
              },
              {
                tag: 'Growth',
                icon: 'trending',
                title: 'Consistent Follow-Up',
                description: 'Automated reminders keep prospects engaged until they book on your calendar.',
                tone: 'lime',
              },
            ],
          },
        },
        {
          type: 'CTABanner',
          props: {
            id: 'solutions-cta',
            eyebrow: 'Early Client Program',
            headingPrefix: 'Ready to upgrade',
            headingHighlight: 'your pipeline?',
            description: 'Let us design and deploy a custom AI solution tailored to your exact sales process.',
            primaryLabel: 'Book Consultation',
            primaryHref: '/book',
            secondaryLabel: 'See Pricing',
            secondaryHref: '/pricing',
            surface: 'white',
          },
        },
      ],
    },
  },
  {
    id: 'industries',
    slug: '/industries',
    title: 'Industries',
    isSystemPage: true,
    seo: {
      title: 'Industries We Serve | Floraxen Labs',
      description: 'AI automation and custom web systems for clinics, real estate, e-commerce, agencies, and legal practices.',
      canonicalUrl: `${SITE_URL}/industries`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: {
      root: { props: {} },
      content: [
        {
          type: 'HeroBanner',
          props: {
            id: 'industries-hero',
            mode: 'custom-visual',
            eyebrow: 'Vertical Expertise',
            headlinePrefix: 'Tailored AI Workflows Across',
            headlineHighlight: 'industries',
            subtitle: 'Clinics, real estate brokerages, agencies, e-commerce brands, and professional firms.',
            primaryCtaLabel: 'Start Your Project',
            primaryCtaHref: '/book',
            secondaryCtaLabel: 'Explore Case Studies',
            secondaryCtaHref: '/portfolio',
            ratingText: 'Built Around Industry Compliance & Conversion Patterns',
            heroImageUrl: '',
            heroImageAlt: 'Industries served by Floraxen Labs',
            surface: 'sky-compact',
          },
        },
        {
          type: 'IndustriesGrid',
          props: { id: 'industries-grid', spacing: 'normal' },
        },
        {
          type: 'CTABanner',
          props: {
            id: 'industries-cta',
            eyebrow: 'Custom Architecture',
            headingPrefix: 'Looking for your',
            headingHighlight: 'industry blueprint?',
            description: 'Request a complimentary workflow audit for your business model.',
            primaryLabel: 'Request Free Audit',
            primaryHref: '/audit',
            secondaryLabel: 'Contact Us',
            secondaryHref: '/contact',
            surface: 'white',
          },
        },
      ],
    },
  },
  {
    id: 'pricing',
    slug: '/pricing',
    title: 'Pricing',
    isSystemPage: true,
    seo: {
      title: 'Transparent Plans & Pricing | Floraxen Labs',
      description: 'Compare Floraxen Labs website and omnichannel AI automation packages in BDT, USD, and EUR.',
      canonicalUrl: `${SITE_URL}/pricing`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: {
      root: { props: {} },
      content: [
        {
          type: 'HeroBanner',
          props: {
            id: 'pricing-hero',
            mode: 'custom-visual',
            eyebrow: 'Transparent Investment',
            headlinePrefix: 'High-ROI Systems at',
            headlineHighlight: 'clear pricing',
            subtitle: 'Switch seamlessly between BDT, USD, and EUR across our AI automation and web packages.',
            primaryCtaLabel: 'Book Consultation',
            primaryCtaHref: '/book',
            secondaryCtaLabel: 'Claim Free Audit',
            secondaryCtaHref: '/audit',
            ratingText: 'Special Early Client Program Active',
            heroImageUrl: '',
            heroImageAlt: 'Floraxen Labs pricing overview',
            surface: 'sky-compact',
          },
        },
        {
          type: 'PricingGrid',
          props: {
            id: 'pricing-grid',
            eyebrow: 'Special Launch Pricing · First 50 Qualified Clients',
            headingPrefix: 'Simple, Transparent',
            headingHighlight: 'pricing',
            showCurrencySwitcher: true,
            ctaLabel: 'Start Your Project',
            ctaHref: '/book',
            surface: 'white',
            spacing: 'normal',
          },
        },
        {
          type: 'FAQSection',
          props: {
            id: 'pricing-faq',
            headingPrefix: 'Pricing',
            headingHighlight: 'questions',
            surface: 'mist',
            spacing: 'normal',
            items: [
              {
                question: 'Are setup and monthly retainers flexible?',
                answer: 'Yes. Packages scale cleanly with your active channels, automation complexity, and monthly conversation volume.',
              },
              {
                question: 'Can we start with one channel and expand later?',
                answer: 'Absolutely — many clients start with website + WhatsApp automation and add Instagram, CRM, and email nurturing in phase two.',
              },
            ],
          },
        },
      ],
    },
  },
  {
    id: 'portfolio',
    slug: '/portfolio',
    title: 'Portfolio',
    isSystemPage: true,
    seo: {
      title: 'Projects & Case Studies | Floraxen Labs',
      description: 'Explore Floraxen Labs project examples and case studies across AI chatbots, lead qualification, customer support, reservations, and workflow automation.',
      canonicalUrl: `${SITE_URL}/portfolio`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: {
      root: { props: {} },
      content: [
        {
          type: 'HeroBanner',
          props: {
            id: 'portfolio-hero',
            mode: 'custom-visual',
            eyebrow: 'Delivered Outcomes',
            headlinePrefix: 'Case Studies & Live',
            headlineHighlight: 'deployments',
            subtitle: 'Explore verified AI concierges, booking flows, and automation architectures shipped for real teams.',
            primaryCtaLabel: 'Start Your Project',
            primaryCtaHref: '/book',
            secondaryCtaLabel: 'See Pricing',
            secondaryCtaHref: '/pricing',
            ratingText: '50+ Systems Shipped Worldwide',
            heroImageUrl: '',
            heroImageAlt: 'Floraxen Labs portfolio',
            surface: 'sky-compact',
          },
        },
        {
          type: 'PortfolioGrid',
          props: {
            id: 'portfolio-grid',
            headingPrefix: 'Featured Case',
            headingHighlight: 'studies',
            subtitle: 'Real architectures connecting chat, bookings, and back-office CRM workflows.',
            maxItems: 9,
            surface: 'white',
            spacing: 'normal',
          },
        },
        {
          type: 'CTABanner',
          props: {
            id: 'portfolio-cta',
            eyebrow: 'Build With Floraxen Labs',
            headingPrefix: 'Ready to launch your',
            headingHighlight: 'next project?',
            description: 'Book a quick discovery call and see how we can ship your system within 7 to 14 days.',
            primaryLabel: 'Book Consultation',
            primaryHref: '/book',
            secondaryLabel: 'Claim Free Audit',
            secondaryHref: '/audit',
            surface: 'white',
          },
        },
      ],
    },
  },
  {
    id: 'about',
    slug: '/about',
    title: 'About',
    isSystemPage: true,
    seo: {
      title: 'About Floraxen Labs | AI Automation Agency',
      description: 'Learn about Floraxen Labs, an AI automation agency built to automate anything your business runs — supported by custom websites, social media, and branding.',
      canonicalUrl: `${SITE_URL}/about`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: {
      root: { props: {} },
      content: [
        {
          type: 'HeroBanner',
          props: {
            id: 'about-hero',
            mode: 'custom-visual',
            eyebrow: 'About Floraxen Labs',
            headlinePrefix: 'An AI Automation Agency Built To',
            headlineHighlight: 'automate anything',
            subtitle: 'We pair custom AI agents and reliable workflow automation with high-converting web, social, and brand systems.',
            primaryCtaLabel: 'Meet the Founder',
            primaryCtaHref: '/founder',
            secondaryCtaLabel: 'Book Strategy Call',
            secondaryCtaHref: '/book',
            ratingText: 'Remote-First AI Agency · Global Delivery',
            heroImageUrl: '',
            heroImageAlt: 'About Floraxen Labs',
            surface: 'sky-compact',
          },
        },
        {
          type: 'StatsBento',
          props: {
            id: 'about-stats',
            showTechMarquee: false,
            headingPrefix: 'Our Studio in',
            headingHighlight: 'numbers',
            headingSuffix: '& Client Impact',
            stat1Value: 50,
            stat1Suffix: '+',
            stat1Desc: 'Production AI systems & websites shipped globally.',
            stat2Value: 99,
            stat2Suffix: '%',
            stat2Label: 'Client Satisfaction',
            quoteText: 'Fast delivery, clean engineering, and responsive post-launch support.',
            stat3Label: 'Workflows Built',
            stat3Value: 200,
            stat3Suffix: '+',
            stat3Desc: 'Automated touchpoints running reliably every single day.',
            stat4Label: 'Hours Saved',
            stat4Sublabel: 'Every single quarter',
            stat4Value: 10,
            stat4Suffix: 'k+',
          },
        },
        {
          type: 'CTABanner',
          props: {
            id: 'about-cta',
            eyebrow: 'Work With Us',
            headingPrefix: 'Let us build your',
            headingHighlight: 'growth engine',
            description: 'Book a 1-on-1 strategy session directly with Floraxen Labs.',
            primaryLabel: 'Book Consultation',
            primaryHref: '/book',
            secondaryLabel: 'Contact Studio',
            secondaryHref: '/contact',
            surface: 'white',
          },
        },
      ],
    },
  },
  {
    id: 'founder',
    slug: '/founder',
    title: 'Meet the Founder',
    isSystemPage: true,
    seo: {
      title: 'Meet the Founder | Floraxen Labs',
      description: 'Meet Nihab Al Mahjabin, founder of Floraxen Labs, building modern websites, AI systems, and automation for businesses.',
      canonicalUrl: `${SITE_URL}/founder`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: {
      root: { props: {} },
      content: [
        {
          type: 'HeroBanner',
          props: {
            id: 'founder-hero',
            mode: 'custom-visual',
            eyebrow: 'Founder Profile',
            headlinePrefix: 'Nihab Al',
            headlineHighlight: 'Mahjabin',
            subtitle: 'Founder & Systems Architect at Floraxen Labs — helping service and growth businesses eliminate manual bottlenecks with AI and high-converting web engineering.',
            primaryCtaLabel: 'Book With Founder',
            primaryCtaHref: '/book',
            secondaryCtaLabel: 'See Case Studies',
            secondaryCtaHref: '/portfolio',
            ratingText: 'Direct Strategy & Architecture Oversight',
            heroImageUrl: '',
            heroImageAlt: 'Nihab Al Mahjabin - Founder of Floraxen Labs',
            surface: 'sky-compact',
          },
        },
        {
          type: 'TextSection',
          props: {
            id: 'founder-story',
            eyebrow: 'Studio Philosophy',
            headingPrefix: 'Technology should buy back',
            headingHighlight: 'your time',
            body: 'Businesses should not lose high-intent inquiries because someone could not reply on WhatsApp at 11 PM or update a spreadsheet manually.\n\nAt Floraxen Labs, every system starts from business economics: faster response speed, clearer trust online, and reliable workflows your team actually loves using.',
            ctaLabel: 'Schedule a Strategy Call',
            ctaHref: '/book',
            align: 'center',
            surface: 'white',
            spacing: 'normal',
          },
        },
      ],
    },
  },
  {
    id: 'contact',
    slug: '/contact',
    title: 'Contact',
    isSystemPage: true,
    seo: {
      title: 'Contact Floraxen Labs | Get in Touch',
      description: 'Reach Floraxen Labs via email (floraxenlabs@gmail.com) or WhatsApp (+8801902646475) for AI automation and custom web projects.',
      canonicalUrl: `${SITE_URL}/contact`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: createBlankPageData('Contact Floraxen Labs'),
  },
  {
    id: 'book',
    slug: '/book',
    title: 'Book Consultation',
    isSystemPage: true,
    seo: {
      title: 'Book a Free AI Strategy Consultation | Floraxen Labs',
      description: 'Schedule your 1-on-1 strategy session with Floraxen Labs to design your AI chatbot, workflow automation, or custom website.',
      canonicalUrl: `${SITE_URL}/book`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: createBlankPageData('Book Strategy Consultation'),
  },
  {
    id: 'audit',
    slug: '/audit',
    title: 'Free AI Audit',
    isSystemPage: true,
    seo: {
      title: 'Claim Free AI & Website Conversion Audit | Floraxen Labs',
      description: 'Get a personalized AI automation and website conversion audit from Floraxen Labs.',
      canonicalUrl: `${SITE_URL}/audit`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: createBlankPageData('Free AI & Conversion Audit'),
  },
  {
    id: 'logo-branding',
    slug: '/logo-branding',
    title: 'Logo & Branding',
    isSystemPage: true,
    seo: {
      title: 'Logo Design & Brand Identity | Floraxen Labs',
      description: 'Custom logo design and full brand identity systems by Floraxen Labs in BDT, USD, and EUR.',
      canonicalUrl: `${SITE_URL}/logo-branding`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: createBlankPageData('Logo Design & Brand Identity'),
  },
  {
    id: 'social-media',
    slug: '/social-media',
    title: 'Social Media',
    isSystemPage: true,
    seo: {
      title: 'Social Media Management & Marketing | Floraxen Labs',
      description: 'Consistent social media management, Reels & creative production, and Meta/Google Ads management.',
      canonicalUrl: `${SITE_URL}/social-media`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: createBlankPageData('Social Media Management & Marketing'),
  },
  {
    id: 'ai-automation',
    slug: '/ai-automation',
    title: 'AI Automation',
    isSystemPage: true,
    seo: {
      title: 'AI Automation & AI Agents | Floraxen Labs',
      description: '24/7 WhatsApp, Instagram, Facebook, Email, and CRM workflow automation by Floraxen Labs.',
      canonicalUrl: `${SITE_URL}/ai-automation`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: createBlankPageData('AI Automation & Workflows'),
  },
  {
    id: 'web-development',
    slug: '/web-development',
    title: 'Web Development',
    isSystemPage: true,
    seo: {
      title: 'Web Development & Digital Platforms | Floraxen Labs',
      description: 'Landing pages, business websites, e-commerce, hotel booking portals, custom CRMs, and web apps.',
      canonicalUrl: `${SITE_URL}/web-development`,
      ogImage: `${SITE_URL}/og-image.jpg`,
      robots: 'index, follow',
    },
    data: createBlankPageData('Web Development & Digital Platforms'),
  },
];
