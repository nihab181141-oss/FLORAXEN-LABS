import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const siteUrl = 'https://floraxen-labs.vercel.app';
const siteName = 'Floraxen Labs';
const defaultImage = `${siteUrl}/og-image.jpg`;
const defaultImageAlt = 'Floraxen Labs — AI Automation, Chatbots & Digital Business Systems';
const defaultKeywords = 'Floraxen Labs, AI automation agency, business automation, AI agents, AI chatbots, custom website development, web development, CRM automation, workflow automation, digital solutions';

const staticPages = [
  {
    path: '/',
    title: 'Floraxen Labs | AI Automation & Business Systems',
    description: 'Floraxen Labs is an AI automation and digital solutions studio building AI agents, chatbots, custom websites, and connected business systems for growing businesses.',
    keywords: 'Floraxen Labs, AI automation agency, AI agents, AI chatbots, business automation, custom website development, CRM automation, workflow automation',
    priority: '1.0',
  },
  {
    path: '/logo-branding',
    title: 'Logo Design & Brand Identity | Floraxen Labs',
    description: 'Custom logo design and full brand identity systems by Floraxen Labs. Packages in BDT, USD, and EUR with editable SVG, PNG, JPG, PDF, and brand guidelines.',
    keywords: 'logo design Bangladesh, custom brand identity, agency logo design, editable SVG brand kit, Floraxen Labs branding',
    priority: '0.9',
  },
  {
    path: '/social-media',
    title: 'Social Media Management & Marketing | Floraxen Labs',
    description: 'Consistent social media management, Reels & creative production, community care, and Meta/Google Ads management in BDT, USD, and EUR.',
    keywords: 'social media management agency, Facebook marketing, Instagram Reels production, Meta Ads management, Google Ads management',
    priority: '0.9',
  },
  {
    path: '/ai-automation',
    title: 'AI Automation & AI Agents | Floraxen Labs',
    description: 'Automate WhatsApp, Instagram, Facebook, email, CRM pipelines, and customer support 24/7 with Floraxen Labs. Transparent pricing in BDT, USD, and EUR.',
    keywords: 'AI automation agency, WhatsApp automation, Instagram DM bot, AI chatbot pricing, sales automation, custom AI assistant',
    priority: '0.9',
  },
  {
    path: '/voice-agents',
    title: 'Voice Agents | Custom AI Voice Automation | Floraxen Labs',
    description: 'Discover custom AI Voice Agents by Floraxen Labs. Automate business calls, customer support, appointments, reservations and voice workflows with intelligent AI solutions.',
    keywords: 'AI Voice Agents, AI Voice Automation, AI Phone Receptionist, Business Call Automation, AI Customer Support, AI Appointment Booking, Custom Voice AI Solutions, AI Receptionist for Hotels, AI Voice Agent for Businesses',
    priority: '0.9',
    extraSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Custom AI Voice Agents & Business Call Automation',
        serviceType: 'AI Voice Automation & Phone Receptionist Systems',
        description: 'Custom-built AI voice agents that answer incoming calls, conduct natural conversations, schedule appointments, manage reservations, qualify leads, and integrate with business systems.',
        url: `${siteUrl}/voice-agents`,
        provider: { '@id': `${siteUrl}/#organization` },
        areaServed: 'Worldwide',
      },
    ],
  },
  {
    path: '/web-development',
    title: 'Web Development & Digital Platforms | Floraxen Labs',
    description: 'Custom websites, landing pages, e-commerce, hotel booking portals, custom CRMs, website fixes, and web applications in BDT, USD, and EUR.',
    keywords: 'web development agency, business website Bangladesh, ecommerce development, hotel booking system, custom CRM, website redesign',
    priority: '0.9',
  },
  {
    path: '/services',
    title: 'AI Automation Services | Floraxen Labs',
    description: 'Explore Floraxen Labs services: AI agents, chatbots, WhatsApp and social automation, CRM integrations, and workflow automation for growing businesses.',
    keywords: 'AI automation services, AI chatbot development, WhatsApp automation, CRM automation, workflow automation',
    priority: '0.9',
    extraSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'AI Automation, Chatbots & Custom Web Development Services',
        serviceType: 'AI Automation & Digital Systems Engineering',
        description: 'Custom AI agents, AI chatbots, WhatsApp and social automation, CRM integrations, workflow automation, and modern website development by Floraxen Labs.',
        url: `${siteUrl}/services`,
        provider: { '@id': `${siteUrl}/#organization` },
        areaServed: 'Worldwide',
      },
    ],
  },
  {
    path: '/solutions',
    title: 'Business AI Solutions | Floraxen Labs',
    description: 'Discover practical AI solutions from Floraxen Labs, including customer support automation, lead qualification, appointment workflows, and connected business systems.',
    keywords: 'business AI solutions, AI customer support, lead qualification automation, appointment automation',
    priority: '0.8',
    extraSchemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Business AI Solutions & Workflow Systems',
        serviceType: 'Business Automation & AI Systems Integration',
        description: 'Customer support automation, AI lead qualification, appointment workflows, CRM pipelines, and connected business systems tailored for growing teams.',
        url: `${siteUrl}/solutions`,
        provider: { '@id': `${siteUrl}/#organization` },
        areaServed: 'Worldwide',
      },
    ],
  },
  { path: '/industries', title: 'AI Automation by Industry | Floraxen Labs', description: 'See how Floraxen Labs applies AI automation to healthcare, restaurants, real estate, e-commerce, education, and service businesses.', keywords: 'healthcare automation, restaurant automation, real estate AI, ecommerce automation, education chatbots', priority: '0.8' },
  { path: '/pricing', title: 'AI Automation & Website Pricing | Floraxen Labs', description: 'Explore transparent pricing for custom websites, AI automation, chatbots, and business systems from Floraxen Labs. Compare project and ongoing service options.', keywords: 'AI automation pricing, website development pricing, chatbot pricing, business automation cost', priority: '0.9' },
  { path: '/projects', title: 'Our Projects | Floraxen Labs', description: 'Explore the digital experiences, platforms, and solutions we have built at Floraxen Labs.', keywords: 'Floraxen Labs projects, AI automation showcase, live website portfolio, digital platforms', priority: '0.9' },
  { path: '/portfolio', title: 'Projects & Case Studies | Floraxen Labs', description: 'Explore Floraxen Labs project examples and case studies across AI chatbots, lead qualification, customer support, reservations, and workflow automation.', keywords: 'AI automation portfolio, chatbot case studies, workflow automation projects', priority: '0.8' },
  { path: '/book', title: 'Book a Consultation | Floraxen Labs', description: 'Book a consultation with Floraxen Labs to discuss AI automation, custom website development, chatbots, and connected business systems.', keywords: 'AI automation consultation, website development consultation, Floraxen Labs booking', priority: '0.8' },
  { path: '/audit', title: 'Free AI Automation Audit | Floraxen Labs', description: 'Request a free AI automation audit from Floraxen Labs and identify repetitive business processes that could be streamlined with automation.', keywords: 'free AI automation audit, business process automation audit, workflow assessment', priority: '0.7' },
  { path: '/about', title: 'About Floraxen Labs | AI Automation Studio', description: 'Learn about Floraxen Labs, a digital solutions studio focused on AI automation, modern websites, and connected systems that help businesses operate more effectively.', keywords: 'about Floraxen Labs, AI automation studio, digital solutions company', priority: '0.7' },
  { path: '/founder', title: 'Meet the Founder | Floraxen Labs', description: 'Meet Nihab Al Mahjabin, founder of Floraxen Labs, building modern websites, AI systems, and automation for businesses.', keywords: 'Nihab Al Mahjabin, Floraxen Labs founder', priority: '0.6' },
  { path: '/contact', title: 'Contact Floraxen Labs | AI & Web Solutions', description: 'Contact Floraxen Labs to discuss AI automation, custom website development, chatbots, CRM integrations, or a tailored digital solution for your business.', keywords: 'contact Floraxen Labs, AI automation agency contact, website development inquiry', priority: '0.8' },
  { path: '/blog', title: 'AI & Automation Insights | Floraxen Labs', description: 'Read practical articles from Floraxen Labs on AI agents, customer support automation, business workflow design, and automation tools.', keywords: 'AI automation blog, AI agents articles, business automation guides', priority: '0.7' },
  { path: '/careers', title: 'Careers at Floraxen Labs | AI & Web Roles', description: 'Explore career opportunities and ways to work with Floraxen Labs on AI automation, chatbots, modern websites, and connected business systems.', keywords: 'Floraxen Labs careers, AI automation jobs, web development careers', priority: '0.5' },
  { path: '/sitemap', title: 'HTML Sitemap | Floraxen Labs', description: 'Browse the complete directory of Floraxen Labs pages, AI automation services, industry guides, case studies, and blog insights.', keywords: 'Floraxen Labs sitemap, site directory, AI automation pages', priority: '0.5' },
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

function breadcrumbSchema(route, title, breadcrumbName = title) {
  const parts = route.split('/').filter(Boolean);
  if (!parts.length) return null;
  const labelMap = {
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
  const { path: route, title, description, keywords = defaultKeywords, image = defaultImage, imageAlt = defaultImageAlt, imageWidth = 1200, imageHeight = 630, imageType = 'image/jpeg', type = 'website', noindex = false, breadcrumbName = title, extraSchemas = [] } = page;
  const canonical = `${siteUrl}${route === '/' ? '/' : route}`;
  const htmlTitle = `<title data-rh="true">${escapeHtml(title)}</title>`;
  let html = template.replace(/<title[^>]*>[\s\S]*?<\/title>/i, htmlTitle);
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

const pages = [...staticPages, ...nonIndexablePages.map((page) => ({ ...page, noindex: true }))];

const resolveSocialImage = (img, width = 1200, height = 630) => {
  if (!img) return { url: defaultImage, type: 'image/jpeg', width: 1200, height: 630 };
  const absolute = img.startsWith('http') ? img : `${siteUrl}${img.startsWith('/') ? img : `/${img}`}`;
  if (/\.svg(\?.*)?$/i.test(absolute)) {
    return { url: defaultImage, type: 'image/jpeg', width: 1200, height: 630 };
  }
  if (/\.webp(\?.*)?$/i.test(absolute)) {
    return { url: absolute.replace(/\.webp(\?.*)?$/i, '.jpg$1'), type: 'image/jpeg', width, height };
  }
  return {
    url: absolute,
    type: /\.png(\?.*)?$/i.test(absolute) ? 'image/png' : 'image/jpeg',
    width,
    height,
  };
};

const blogPattern = /\{\s*slug:\s*['"]([^'"]+)['"],\s*title:\s*['"]([^'"]+)['"],\s*excerpt:\s*['"]([^'"]+)['"],\s*category:\s*['"]([^'"]+)['"],[\s\S]*?date:\s*['"]([^'"]+)['"],[\s\S]*?image:\s*['"]([^'"]+)['"]/g;
for (const match of blogSource.matchAll(blogPattern)) {
  const [, slug, title, excerpt, category, date, image] = match;
  const socialImg = resolveSocialImage(image, 1200, 630);
  const datePublished = new Date(date);
  const extraSchemas = [{
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: excerpt,
    image: [socialImg.url],
    datePublished: Number.isNaN(datePublished.valueOf()) ? undefined : datePublished.toISOString().slice(0, 10),
    articleSection: category,
    mainEntityOfPage: `${siteUrl}/blog/${slug}`,
    author: { '@type': 'Organization', name: siteName, url: siteUrl },
    publisher: { '@type': 'Organization', name: siteName, logo: { '@type': 'ImageObject', url: `${siteUrl}/brand/floraxen-mark.png` } },
    inLanguage: 'en',
  }];
  pages.push({ path: `/blog/${slug}`, title: `${title} | Floraxen Labs Blog`, breadcrumbName: title, description: excerpt, image: socialImg.url, imageAlt: title, imageWidth: socialImg.width, imageHeight: socialImg.height, imageType: socialImg.type, type: 'article', extraSchemas });
}

const projectBlocks = projectsSource.split(/(?=\{\s*\n\s*id:\s*\d+,)/);
for (const block of projectBlocks) {
  const idMatch = block.match(/\bid:\s*(\d+)/);
  const titleMatch = block.match(/\btitle:\s*['"]([^'"]+)['"]/);
  const industryMatch = block.match(/\bindustry:\s*['"]([^'"]+)['"]/);
  const techMatch = block.match(/\btech:\s*['"]([^'"]+)['"]/);
  const durationMatch = block.match(/\bduration:\s*['"]([^'"]+)['"]/);
  const resultMatch = block.match(/\bresult:\s*['"]([^'"]+)['"]/);
  const imageMatch = block.match(/\bimage:\s*['"]([^'"]+)['"]/);
  if (!idMatch || !titleMatch || !industryMatch || !resultMatch) continue;
  const id = idMatch[1];
  const title = titleMatch[1];
  const industry = industryMatch[1];
  const tech = techMatch?.[1] || 'AI Automation';
  const duration = durationMatch?.[1] || 'weeks';
  const result = resultMatch[1];
  const socialImg = resolveSocialImage(imageMatch?.[1] || '', 800, 600);
  pages.push({
    path: `/case-study/${id}`,
    title: `${title} | Floraxen Labs Case Study`,
    description: `Discover how Floraxen Labs engineered a ${industry.toLowerCase()} automation solution using ${tech}, achieving ${result.toLowerCase()} in ${duration}.`,
    breadcrumbName: title,
    image: socialImg.url,
    imageAlt: title,
    imageWidth: socialImg.width,
    imageHeight: socialImg.height,
    imageType: socialImg.type,
    type: 'article',
  });
}

for (const page of pages) await writeRoutePage(page);
console.log(`Generated static SEO HTML for ${pages.length} routes in dist/.`);
