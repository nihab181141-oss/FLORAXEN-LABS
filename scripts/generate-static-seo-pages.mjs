import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const seoConfig = JSON.parse(await readFile(path.join(root, 'src/config/seoPages.json'), 'utf8'));
const siteUrl = seoConfig.siteUrl.replace(/\/+$/, '');
const siteName = seoConfig.siteName;
const defaultImage = `${siteUrl}${seoConfig.defaultOgImage}`;
const defaultImageAlt = 'Floraxen Labs — AI Automation, Voice Agents, Web & Brand Systems';
const defaultKeywords =
  'Floraxen Labs, AI automation agency, business automation, AI agents, AI voice agents, AI chatbots, custom website development, CRM automation, workflow automation, digital solutions';

const [template, blogSource, projectsSource] = await Promise.all([
  readFile(path.join(dist, 'index.html'), 'utf8'),
  readFile(path.join(root, 'src/data/blogPosts.ts'), 'utf8'),
  readFile(path.join(root, 'src/data/projects.ts'), 'utf8'),
]);

const escapeHtml = (value) =>
  String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const safeJson = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');

function upsertMeta(html, attribute, key, value) {
  const tag = `<meta data-rh="true" ${attribute}="${escapeHtml(key)}" content="${escapeHtml(value)}" />`;
  const pattern = new RegExp(`<meta\\s+[^>]*${attribute}=["']${escapeRegex(key)}["'][^>]*>`, 'i');
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `  ${tag}\n  </head>`);
}

function upsertLink(html, rel, href) {
  const tag = `<link data-rh="true" rel="${escapeHtml(rel)}" href="${escapeHtml(href)}" />`;
  const pattern = new RegExp(`<link\\s+[^>]*rel=["']${escapeRegex(rel)}["'][^>]*>`, 'i');
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `  ${tag}\n  </head>`);
}

function schemaScript(value) {
  return `<script type="application/ld+json" data-rh="true">${safeJson(value)}</script>`;
}

const labelMap = Object.fromEntries(
  seoConfig.publicPages.map((p) => [p.path.replace(/^\//, ''), p.label])
);
labelMap['case-study'] = 'Portfolio';
labelMap['privacy-policy'] = 'Privacy Policy';
labelMap['terms'] = 'Terms & Conditions';
labelMap['cookie-policy'] = 'Cookie Policy';

function breadcrumbSchema(route, title, breadcrumbName = title) {
  const parts = route.split('/').filter(Boolean);
  if (!parts.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
      ...parts.map((part, index) => ({
        '@type': 'ListItem',
        position: index + 2,
        name: index === parts.length - 1 ? breadcrumbName : labelMap[part] || part.replaceAll('-', ' '),
        item: `${siteUrl}/${parts.slice(0, index + 1).join('/')}`,
      })),
    ],
  };
}

function buildExtraSchemas(page) {
  if (page.path === '/voice-agents') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Custom AI Voice Agents & Business Call Automation',
        serviceType: 'AI Voice Automation & Phone Receptionist Systems',
        description: page.description,
        url: `${siteUrl}/voice-agents`,
        provider: { '@id': `${siteUrl}/#organization` },
        areaServed: 'Worldwide',
      },
    ];
  }
  if (page.path === '/services' || page.path === '/ai-automation' || page.path === '/web-development' || page.path === '/solutions') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: page.title,
        serviceType: page.label,
        description: page.description,
        url: `${siteUrl}${page.path}`,
        provider: { '@id': `${siteUrl}/#organization` },
        areaServed: 'Worldwide',
      },
    ];
  }
  return [];
}

async function writeRoutePage(page) {
  const {
    path: route,
    title,
    description,
    keywords = defaultKeywords,
    image = defaultImage,
    imageAlt = title || defaultImageAlt,
    imageWidth = 1200,
    imageHeight = 630,
    imageType = 'image/jpeg',
    type = 'website',
    noindex = false,
    breadcrumbName = title,
    extraSchemas = [],
  } = page;

  const canonical = `${siteUrl}${route === '/' ? '/' : route}`;
  const htmlTitle = `<title data-rh="true">${escapeHtml(title)}</title>`;
  let html = template.replace(/<title[^>]*>[\s\S]*?<\/title>/i, htmlTitle);
  html = upsertMeta(html, 'name', 'description', description);
  html = upsertMeta(html, 'name', 'keywords', keywords);
  html = upsertMeta(html, 'name', 'author', siteName);
  html = upsertMeta(
    html,
    'name',
    'robots',
    noindex
      ? 'noindex, nofollow, noarchive'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );
  html = upsertMeta(html, 'property', 'og:site_name', siteName);
  html = upsertMeta(html, 'property', 'og:title', title);
  html = upsertMeta(html, 'property', 'og:description', description);
  html = upsertMeta(html, 'property', 'og:type', type);
  html = upsertMeta(html, 'property', 'og:url', canonical);
  html = upsertMeta(html, 'property', 'og:image', image);
  html = upsertMeta(html, 'property', 'og:image:secure_url', image);
  html = upsertMeta(html, 'property', 'og:image:type', imageType);
  html = upsertMeta(html, 'property', 'og:image:width', String(imageWidth));
  html = upsertMeta(html, 'property', 'og:image:height', String(imageHeight));
  html = upsertMeta(html, 'property', 'og:image:alt', imageAlt);
  html = upsertMeta(html, 'property', 'og:locale', 'en_US');
  html = upsertMeta(html, 'name', 'twitter:card', 'summary_large_image');
  html = upsertMeta(html, 'name', 'twitter:domain', 'floraxen-labs.vercel.app');
  html = upsertMeta(html, 'name', 'twitter:url', canonical);
  html = upsertMeta(html, 'name', 'twitter:title', title);
  html = upsertMeta(html, 'name', 'twitter:description', description);
  html = upsertMeta(html, 'name', 'twitter:image', image);
  html = upsertMeta(html, 'name', 'twitter:image:src', image);
  html = upsertMeta(html, 'name', 'twitter:image:alt', imageAlt);
  html = upsertMeta(html, 'itemprop', 'image', image);
  html = upsertLink(html, 'image_src', image);
  html = upsertLink(html, 'canonical', canonical);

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

  const relative = route === '/' ? 'index.html' : `${route.slice(1)}.html`;
  const target = path.join(dist, relative);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, html, 'utf8');
}

const pages = [
  ...seoConfig.publicPages.map((p) => ({
    ...p,
    image: `${siteUrl}/og/${p.ogSlug}.jpg`,
    imageAlt: `${p.label} — Floraxen Labs`,
    imageWidth: 1200,
    imageHeight: 630,
    imageType: 'image/jpeg',
    breadcrumbName: p.label,
    extraSchemas: buildExtraSchemas(p),
  })),
  ...seoConfig.legalPages.map((p) => ({
    ...p,
    image: `${siteUrl}/og/${p.ogSlug || 'home'}.jpg`,
    imageAlt: `${p.label} — Floraxen Labs`,
    noindex: true,
    breadcrumbName: p.label,
  })),
  {
    path: '/404',
    title: '404 - Page Not Found | Floraxen Labs',
    description: "The page you're looking for doesn't exist or has been moved.",
    noindex: true,
  },
];

// Blog posts use their tailored generated JPEG preview card (/og/blog-<slug>.jpg)
const blogPattern =
  /\{\s*slug:\s*['"]([^'"]+)['"],\s*title:\s*['"]([^'"]+)['"],\s*excerpt:\s*['"]([^'"]+)['"],\s*category:\s*['"]([^'"]+)['"],[\s\S]*?date:\s*['"]([^'"]+)['"]/g;
for (const match of blogSource.matchAll(blogPattern)) {
  const [, slug, title, excerpt, category, date] = match;
  const imgUrl = `${siteUrl}/og/blog-${slug}.jpg`;
  const datePublished = new Date(date);
  pages.push({
    path: `/blog/${slug}`,
    title: `${title} | Floraxen Labs Blog`,
    breadcrumbName: title,
    description: excerpt,
    image: imgUrl,
    imageAlt: title,
    imageWidth: 1200,
    imageHeight: 630,
    imageType: 'image/jpeg',
    type: 'article',
    extraSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: title,
        description: excerpt,
        image: [imgUrl],
        datePublished: Number.isNaN(datePublished.valueOf()) ? undefined : datePublished.toISOString().slice(0, 10),
        articleSection: category,
        mainEntityOfPage: `${siteUrl}/blog/${slug}`,
        author: { '@type': 'Organization', name: siteName, url: siteUrl },
        publisher: {
          '@type': 'Organization',
          name: siteName,
          logo: { '@type': 'ImageObject', url: `${siteUrl}/brand/floraxen-mark.png` },
        },
        inLanguage: 'en',
      },
    ],
  });
}

// Case studies use their tailored generated JPEG preview card (/og/case-study-<id>.jpg)
const projectBlocks = projectsSource.split(/(?=\{\s*\n\s*id:\s*\d+,)/);
for (const block of projectBlocks) {
  const idMatch = block.match(/\bid:\s*(\d+)/);
  const titleMatch = block.match(/\btitle:\s*['"]([^'"]+)['"]/);
  const industryMatch = block.match(/\bindustry:\s*['"]([^'"]+)['"]/);
  const techMatch = block.match(/\btech:\s*['"]([^'"]+)['"]/);
  const durationMatch = block.match(/\bduration:\s*['"]([^'"]+)['"]/);
  const resultMatch = block.match(/\bresult:\s*['"]([^'"]+)['"]/);
  if (!idMatch || !titleMatch || !industryMatch || !resultMatch) continue;
  const id = idMatch[1];
  const title = titleMatch[1];
  const imgUrl = `${siteUrl}/og/case-study-${id}.jpg`;
  pages.push({
    path: `/case-study/${id}`,
    title: `${title} | Floraxen Labs Case Study`,
    description: `Discover how Floraxen Labs engineered a ${industryMatch[1].toLowerCase()} automation solution using ${techMatch?.[1] || 'AI Automation'}, achieving ${resultMatch[1].toLowerCase()} in ${durationMatch?.[1] || 'weeks'}.`,
    breadcrumbName: title,
    image: imgUrl,
    imageAlt: title,
    imageWidth: 1200,
    imageHeight: 630,
    imageType: 'image/jpeg',
    type: 'article',
  });
}

for (const page of pages) await writeRoutePage(page);
console.log(`Generated static SEO HTML with unique OG share images for ${pages.length} routes in dist/.`);
