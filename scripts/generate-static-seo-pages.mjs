import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const siteUrl = 'https://floraxen-labs.vercel.app';
const siteName = 'Floraxen Labs';
const defaultImage = `${siteUrl}/og-image.png`;
const defaultImageAlt = 'Floraxen Labs — AI automation and digital solutions';
const defaultKeywords = 'Floraxen Labs, AI automation agency, business automation, AI agents, AI chatbots, custom website development, web development, CRM automation, workflow automation, digital solutions';

const staticPages = [
  {
    path: '/', title: 'Floraxen Labs | AI Automation & Business Systems',
    description: 'Floraxen Labs is an AI automation and digital solutions studio building AI agents, chatbots, custom websites, and connected business systems for growing businesses.',
    keywords: 'Floraxen Labs, AI automation agency, AI agents, AI chatbots, business automation, custom website development, CRM automation, workflow automation',
    priority: '1.0',
  },
  { path: '/services', title: 'AI Automation Services | Floraxen Labs', description: 'Explore Floraxen Labs services: AI agents, chatbots, WhatsApp and social automation, CRM integrations, and workflow automation for growing businesses.', keywords: 'AI automation services, AI chatbot development, WhatsApp automation, CRM automation, workflow automation', priority: '0.9' },
  { path: '/solutions', title: 'Business AI Solutions | Floraxen Labs', description: 'Discover practical AI solutions from Floraxen Labs, including customer support automation, lead qualification, appointment workflows, and connected business systems.', keywords: 'business AI solutions, AI customer support, lead qualification automation, appointment automation', priority: '0.8' },
  { path: '/industries', title: 'AI Automation by Industry | Floraxen Labs', description: 'See how Floraxen Labs applies AI automation to healthcare, restaurants, real estate, e-commerce, education, and service businesses.', keywords: 'healthcare automation, restaurant automation, real estate AI, ecommerce automation, education chatbots', priority: '0.8' },
  { path: '/pricing', title: 'AI Automation & Website Pricing | Floraxen Labs', description: 'Explore transparent pricing for custom websites, AI automation, chatbots, and business systems from Floraxen Labs. Compare project and ongoing service options.', keywords: 'AI automation pricing, website development pricing, chatbot pricing, business automation cost', priority: '0.9' },
  { path: '/portfolio', title: 'Projects & Case Studies | Floraxen Labs', description: 'Explore Floraxen Labs project examples and case studies across AI chatbots, lead qualification, customer support, reservations, and workflow automation.', keywords: 'AI automation portfolio, chatbot case studies, workflow automation projects', priority: '0.8' },
  { path: '/book', title: 'Book a Consultation | Floraxen Labs', description: 'Book a consultation with Floraxen Labs to discuss AI automation, custom website development, chatbots, and connected business systems.', keywords: 'AI automation consultation, website development consultation, Floraxen Labs booking', priority: '0.8' },
  { path: '/audit', title: 'Free AI Automation Audit | Floraxen Labs', description: 'Request a free AI automation audit from Floraxen Labs and identify repetitive business processes that could be streamlined with automation.', keywords: 'free AI automation audit, business process automation audit, workflow assessment', priority: '0.7' },
  { path: '/about', title: 'About Floraxen Labs | AI Automation Studio', description: 'Learn about Floraxen Labs, a digital solutions studio focused on AI automation, modern websites, and connected systems that help businesses operate more effectively.', keywords: 'about Floraxen Labs, AI automation studio, digital solutions company', priority: '0.7' },
  { path: '/founder', title: 'Meet the Founder | Floraxen Labs', description: 'Meet Nihab Al Mahjabin, founder of Floraxen Labs, building modern websites, AI systems, and automation for businesses.', keywords: 'Nihab Al Mahjabin, Floraxen Labs founder', priority: '0.6' },
  { path: '/contact', title: 'Contact Floraxen Labs | AI & Web Solutions', description: 'Contact Floraxen Labs to discuss AI automation, custom website development, chatbots, CRM integrations, or a tailored digital solution for your business.', keywords: 'contact Floraxen Labs, AI automation agency contact, website development inquiry', priority: '0.8' },
  { path: '/blog', title: 'AI & Automation Insights | Floraxen Labs', description: 'Read practical articles from Floraxen Labs on AI agents, customer support automation, business workflow design, and automation tools.', keywords: 'AI automation blog, AI agents articles, business automation guides', priority: '0.7' },
  { path: '/careers', title: 'Careers at Floraxen Labs | AI & Web Roles', description: 'Explore career opportunities and ways to work with Floraxen Labs on AI automation, chatbots, modern websites, and connected business systems.', keywords: 'Floraxen Labs careers, AI automation jobs, web development careers', priority: '0.5' },
  { path: '/sitemap', title: 'HTML Sitemap | Floraxen Labs', description: 'Browse every page, case study, and AI automation guide across Floraxen Labs in a structured HTML directory.', keywords: 'Floraxen Labs sitemap, site directory, AI automation pages', priority: '0.5' },
];

const nonIndexablePages = [
  { path: '/privacy-policy', title: 'Privacy Policy | Floraxen Labs', description: 'Read the Floraxen Labs privacy policy to understand how we collect, use, and protect your data.' },
  { path: '/terms', title: 'Terms & Conditions | Floraxen Labs', description: 'Read the terms and conditions for using Floraxen Labs services and website.' },
  { path: '/cookie-policy', title: 'Cookie Policy | Floraxen Labs', description: 'Learn how Floraxen Labs uses cookies to improve your browsing experience.' },
  { path: '/404', title: '404 - Page Not Found | Floraxen Labs', description: "The page you're looking for doesn't exist or has been moved." },
];

const [template, blogSource, projectsSource] = await Promise.all([
  readFile(path.join(dist, 'index.html'), 'utf8'),
  readFile(path.join(root, 'src/data/blogPosts.ts'), 'utf8'),
  readFile(path.join(root, 'src/data/projects.ts'), 'utf8'),
]);

const escapeHtml = (value) => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const safeJson = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');

function upsertMeta(html, attribute, key, value) {
  const tag = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(value)}" />`;
  const pattern = new RegExp(`<meta\\s+[^>]*${attribute}=["']${escapeRegex(key)}["'][^>]*>`, 'i');
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `  ${tag}\n  </head>`);
}

function schemaScript(value) {
  return `<script type="application/ld+json" data-rh="true">${safeJson(value)}</script>`;
}

function breadcrumbSchema(route, title, breadcrumbName = title) {
  const parts = route.split('/').filter(Boolean);
  if (!parts.length) return null;
  const labelMap = { services: 'Services', solutions: 'Solutions', industries: 'Industries', pricing: 'Pricing', portfolio: 'Portfolio', book: 'Book a Consultation', audit: 'Free Audit', about: 'About', founder: 'Founder', contact: 'Contact', blog: 'Blog', careers: 'Careers', sitemap: 'Sitemap', 'case-study': 'Portfolio' };
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
      ...parts.map((part, index) => ({
        '@type': 'ListItem',
        position: index + 2,
        name: index === parts.length - 1 ? breadcrumbName : (labelMap[part] || part.replaceAll('-', ' ')),
        item: `${siteUrl}/${parts.slice(0, index + 1).join('/')}`,
      })),
    ],
  };
}

async function writeRoutePage(page) {
  const { path: route, title, description, keywords = defaultKeywords, image = defaultImage, imageAlt = defaultImageAlt, imageWidth = 1200, imageHeight = 630, type = 'website', noindex = false, breadcrumbName = title, extraSchemas = [] } = page;
  const canonical = `${siteUrl}${route === '/' ? '/' : route}`;
  const htmlTitle = `<title>${escapeHtml(title)}</title>`;
  let html = template.replace(/<title>[\s\S]*?<\/title>/i, htmlTitle);
  html = upsertMeta(html, 'name', 'description', description);
  html = upsertMeta(html, 'name', 'keywords', keywords);
  html = upsertMeta(html, 'name', 'author', siteName);
  html = upsertMeta(html, 'name', 'robots', noindex ? 'noindex, nofollow, noarchive' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
  html = upsertMeta(html, 'property', 'og:site_name', siteName);
  html = upsertMeta(html, 'property', 'og:title', title);
  html = upsertMeta(html, 'property', 'og:description', description);
  html = upsertMeta(html, 'property', 'og:type', type);
  html = upsertMeta(html, 'property', 'og:url', canonical);
  html = upsertMeta(html, 'property', 'og:image', image);
  html = upsertMeta(html, 'property', 'og:image:secure_url', image);
  html = upsertMeta(html, 'property', 'og:image:width', String(imageWidth));
  html = upsertMeta(html, 'property', 'og:image:height', String(imageHeight));
  html = upsertMeta(html, 'property', 'og:image:alt', imageAlt);
  html = upsertMeta(html, 'property', 'og:locale', 'en_US');
  html = upsertMeta(html, 'name', 'twitter:card', 'summary_large_image');
  html = upsertMeta(html, 'name', 'twitter:title', title);
  html = upsertMeta(html, 'name', 'twitter:description', description);
  html = upsertMeta(html, 'name', 'twitter:image', image);
  html = upsertMeta(html, 'name', 'twitter:image:alt', imageAlt);
  html = html.replace(/<link\s+[^>]*rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonical}#webpage`,
    name: title,
    description,
    url: canonical,
    isPartOf: { '@id': `${siteUrl}/#website` },
    about: { '@id': `${siteUrl}/#organization` },
    inLanguage: 'en',
    primaryImageOfPage: { '@type': 'ImageObject', url: image },
  };
  const schemas = [pageSchema, breadcrumbSchema(route, title, breadcrumbName), ...extraSchemas].filter(Boolean);
  const scriptMarkup = schemas.map(schemaScript).join('\n    ');
  html = html.replace('</head>', `    ${scriptMarkup}\n  </head>`);

  const relative = route === '/' ? 'index.html' : `${route.slice(1)}/index.html`;
  const target = path.join(dist, relative);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, html, 'utf8');
}

const pages = [...staticPages, ...nonIndexablePages.map((page) => ({ ...page, noindex: true }))];

const resolveImageUrl = (img) => (!img ? defaultImage : img.startsWith('http') ? img : `${siteUrl}${img.startsWith('/') ? img : `/${img}`}`);

const blogPattern = /\{\s*slug:\s*['"]([^'"]+)['"],\s*title:\s*['"]([^'"]+)['"],\s*excerpt:\s*['"]([^'"]+)['"],\s*category:\s*['"]([^'"]+)['"],[\s\S]*?date:\s*['"]([^'"]+)['"],[\s\S]*?image:\s*['"]([^'"]+)['"]/g;
for (const match of blogSource.matchAll(blogPattern)) {
  const [, slug, title, excerpt, category, date, image] = match;
  const resolvedImage = resolveImageUrl(image);
  const datePublished = new Date(date);
  const extraSchemas = [{
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: excerpt,
    image: [resolvedImage],
    datePublished: Number.isNaN(datePublished.valueOf()) ? undefined : datePublished.toISOString().slice(0, 10),
    articleSection: category,
    mainEntityOfPage: `${siteUrl}/blog/${slug}`,
    author: { '@type': 'Organization', name: siteName, url: siteUrl },
    publisher: { '@type': 'Organization', name: siteName, logo: { '@type': 'ImageObject', url: `${siteUrl}/brand/floraxen-mark.png` } },
    inLanguage: 'en',
  }];
  pages.push({ path: `/blog/${slug}`, title: `${title} | Floraxen Labs Blog`, breadcrumbName: title, description: excerpt, image: resolvedImage, imageAlt: title, imageWidth: 1200, imageHeight: 600, type: 'article', extraSchemas });
}

const projectPattern = /\{\s*id:\s*(\d+)\s*,\s*title:\s*['"]([^'"]+)['"],\s*industry:\s*['"]([^'"]+)['"],[\s\S]*?result:\s*['"]([^'"]+)['"],[\s\S]*?image:\s*['"]([^'"]+)['"]/g;
for (const match of projectsSource.matchAll(projectPattern)) {
  const [, id, title, industry, result, image] = match;
  const resolvedImage = resolveImageUrl(image);
  pages.push({
    path: `/case-study/${id}`,
    title: `${title} | Floraxen Labs Case Study`,
    description: `See how Floraxen Labs helped a ${industry.toLowerCase()} client achieve measurable outcomes: ${result}. Explore the implementation architecture.`,
    breadcrumbName: title,
    image: resolvedImage,
    imageAlt: title,
    imageWidth: 800,
    imageHeight: 600,
    type: 'article',
  });
}

for (const page of pages) await writeRoutePage(page);
console.log(`Generated static SEO HTML for ${pages.length} routes in dist/.`);
