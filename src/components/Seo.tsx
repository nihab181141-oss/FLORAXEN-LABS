import { Helmet } from 'react-helmet-async';

const SITE_NAME = 'Floraxen Labs';
const SITE_URL = 'https://floraxen-labs.vercel.app';
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
const DEFAULT_DESCRIPTION =
  'Floraxen Labs is an AI automation and digital solutions studio building AI agents, chatbots, custom websites, and connected business systems for growing businesses.';
const DEFAULT_KEYWORDS =
  'Floraxen Labs, AI automation agency, business automation, AI agents, AI chatbots, custom website development, web development, CRM automation, workflow automation, digital solutions';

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
  imageAlt = 'Floraxen Labs — AI automation and digital solutions',
  imageWidth = 1200,
  imageHeight = 630,
  type = 'website',
  noindex = false,
  keywords = DEFAULT_KEYWORDS,
  jsonLd,
}: SeoProps) {
  const normalizedPath = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}`;
  const url = `${SITE_URL}${normalizedPath}`;
  const resolvedImage = image.startsWith('http')
    ? image
    : `${SITE_URL}${image.startsWith('/') ? image : `/${image}`}`;
  const keywordContent = Array.isArray(keywords) ? keywords.join(', ') : keywords;
  const schemas = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [];
  const hasBreadcrumbSchema = schemas.some((schema) => schema['@type'] === 'BreadcrumbList');
  const routeSegments = normalizedPath.split('/').filter(Boolean);
  const routeLabels: Record<string, string> = {
    services: 'Services',
    solutions: 'Solutions',
    industries: 'Industries',
    pricing: 'Pricing',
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
      <meta property="og:image:width" content={String(imageWidth)} />
      <meta property="og:image:height" content={String(imageHeight)} />
      <meta property="og:image:alt" content={imageAlt} />
      <meta property="og:locale" content="en_US" />

      {/* X / Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description || DEFAULT_DESCRIPTION} />
      <meta name="twitter:image" content={resolvedImage} />
      <meta name="twitter:image:alt" content={imageAlt} />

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
