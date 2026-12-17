import { Helmet } from 'react-helmet-async';

const SITE_NAME = 'Floraxen Labs';
const SITE_URL = 'https://floraxen-labs.vercel.app';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;
const DEFAULT_IMAGE_ALT = 'Floraxen Labs — AI Automation, Chatbots & Digital Business Systems';
const DEFAULT_DESCRIPTION =
  'Floraxen Labs is an AI automation and digital solutions studio building AI agents, chatbots, custom websites, and connected business systems for growing businesses.';
const DEFAULT_KEYWORDS =
  'Floraxen Labs, AI automation agency, business automation, AI agents, AI chatbots, custom website development, web development, CRM automation, workflow automation, digital solutions';

function resolveSocialImage(rawImage: string, width: number, height: number) {
  const absolute = rawImage.startsWith('http')
    ? rawImage
    : `${SITE_URL}${rawImage.startsWith('/') ? rawImage : `/${rawImage}`}`;

  // Messaging & social crawlers (WhatsApp, Telegram, Facebook, Instagram, X) drop SVGs and often reject WebP.
  if (/\.svg(\?.*)?$/i.test(absolute)) {
    return { url: DEFAULT_OG_IMAGE, type: 'image/jpeg', width: 1200, height: 630 };
  }
  if (/\.webp(\?.*)?$/i.test(absolute)) {
    return { url: absolute.replace(/\.webp(\?.*)?$/i, '.jpg$1'), type: 'image/jpeg', width, height };
  }
  const type = /\.png(\?.*)?$/i.test(absolute) ? 'image/png' : 'image/jpeg';
  return { url: absolute, type, width, height };
}

interface SeoProps {
  title: string;
  description: string;
  /** Path only, e.g. "/services" — canonical + og:url are built from this. */
  path: string;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  type?: 'website' | 'article';
  noindex?: boolean;
  keywords?: string | string[];
  /** Extra JSON-LD schema objects to inject (BreadcrumbList, BlogPosting, etc). */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export default function Seo({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt = DEFAULT_IMAGE_ALT,
  imageWidth = 1200,
  imageHeight = 630,
  type = 'website',
  noindex = false,
  keywords = DEFAULT_KEYWORDS,
  jsonLd,
}: SeoProps) {
  const normalizedPath = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}`;
  const url = `${SITE_URL}${normalizedPath}`;
  const socialImage = resolveSocialImage(image, imageWidth, imageHeight);
  const resolvedImage = socialImage.url;
  const keywordContent = Array.isArray(keywords) ? keywords.join(', ') : keywords;
  const schemas = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
  const hasBreadcrumbSchema = schemas.some((schema) => schema['@type'] === 'BreadcrumbList');
  const routeSegments = normalizedPath.split('/').filter(Boolean);
  const routeLabels: Record<string, string> = {
    'logo-branding': 'Logo & Branding',
    'social-media': 'Social Media',
    'ai-automation': 'AI Automation',
    'voice-agents': 'Voice Agents',
    'web-development': 'Web Development',
    services: 'Services',
    solutions: 'Solutions',
    industries: 'Industries',
    pricing: 'Pricing',
    projects: 'Projects',
    portfolio: 'Portfolio',
    book: 'Book a Consultation',
    audit: 'Free Audit',
    about: 'About',
    founder: 'Founder',
    contact: 'Contact',
    blog: 'Blog',
    careers: 'Careers',
    sitemap: 'Sitemap',
    'privacy-policy': 'Privacy Policy',
    terms: 'Terms & Conditions',
    'cookie-policy': 'Cookie Policy',
    'case-study': 'Portfolio',
  };
  const generatedBreadcrumb = routeSegments.length > 0 && !hasBreadcrumbSchema ? {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      ...routeSegments.map((segment, index) => ({
        '@type': 'ListItem',
        position: index + 2,
        name: index === routeSegments.length - 1 ? title : (routeLabels[segment] || segment.replaceAll('-', ' ')),
        item: `${SITE_URL}/${routeSegments.slice(0, index + 1).join('/')}`,
      })),
    ],
  } : null;
  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    name: title,
    description,
    url,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#organization` },
    inLanguage: 'en',
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: resolvedImage,
    },
  };

  return (
    <Helmet htmlAttributes={{ lang: 'en' }}>
      <title>{title}</title>
      <meta name="description" content={description || DEFAULT_DESCRIPTION} />
      <meta name="keywords" content={keywordContent} />
      <meta name="author" content={SITE_NAME} />
      <meta
        name="robots"
        content={noindex ? 'noindex, nofollow, noarchive' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}
      />
      <link rel="canonical" href={url} />

      {/* Open Graph */}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description || DEFAULT_DESCRIPTION} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={resolvedImage} />
      <meta property="og:image:secure_url" content={resolvedImage} />
      <meta property="og:image:type" content={socialImage.type} />
      <meta property="og:image:width" content={String(socialImage.width)} />
      <meta property="og:image:height" content={String(socialImage.height)} />
      <meta property="og:image:alt" content={imageAlt} />
      <meta property="og:locale" content="en_US" />

      {/* X / Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:domain" content="floraxen-labs.vercel.app" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description || DEFAULT_DESCRIPTION} />
      <meta name="twitter:image" content={resolvedImage} />
      <meta name="twitter:image:src" content={resolvedImage} />
      <meta name="twitter:image:alt" content={imageAlt} />
      <meta itemProp="image" content={resolvedImage} />
      <link rel="image_src" href={resolvedImage} />

      <script type="application/ld+json">{JSON.stringify(pageSchema)}</script>
      {generatedBreadcrumb && (
        <script type="application/ld+json">{JSON.stringify(generatedBreadcrumb)}</script>
      )}
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}

export { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE, DEFAULT_DESCRIPTION };
