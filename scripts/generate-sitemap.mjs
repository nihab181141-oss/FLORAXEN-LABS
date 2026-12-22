import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const seoConfig = JSON.parse(await readFile(path.join(root, 'src/config/seoPages.json'), 'utf8'));
const siteUrl = seoConfig.siteUrl.replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

const [blogSource, projectSource] = await Promise.all([
  readFile(path.join(root, 'src/data/blogPosts.ts'), 'utf8'),
  readFile(path.join(root, 'src/data/projects.ts'), 'utf8'),
]);

const xmlEscape = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const entries = [];

for (const page of seoConfig.publicPages) {
  entries.push({
    route: page.path,
    changefreq: page.changefreq || 'monthly',
    priority: page.priority || '0.7',
    image: `${siteUrl}/og/${page.ogSlug}.jpg`,
    imageTitle: page.title,
    lastmod: today,
  });
}

const blogPattern = /\{\s*slug:\s*['"]([^'"]+)['"],\s*title:\s*['"]([^'"]+)['"]/g;
const blogPostsMeta = [];
for (const match of blogSource.matchAll(blogPattern)) {
  const [, slug, title] = match;
  blogPostsMeta.push({ slug, title });
  entries.push({
    route: `/blog/${slug}`,
    changefreq: 'monthly',
    priority: '0.6',
    image: `${siteUrl}/og/blog-${slug}.jpg`,
    imageTitle: `${title} | Floraxen Labs Blog`,
    lastmod: today,
  });
}

const projectBlocks = projectSource.split(/(?=\{\s*\n\s*id:\s*\d+,)/);
const projectsMeta = [];
for (const block of projectBlocks) {
  const idMatch = block.match(/\bid:\s*(\d+)/);
  const titleMatch = block.match(/\btitle:\s*['"]([^'"]+)['"]/);
  const industryMatch = block.match(/\bindustry:\s*['"]([^'"]+)['"]/);
  const resultMatch = block.match(/\bresult:\s*['"]([^'"]+)['"]/);
  if (!idMatch || !titleMatch) continue;
  const id = idMatch[1];
  const title = titleMatch[1];
  projectsMeta.push({
    id,
    title,
    industry: industryMatch?.[1] || 'Automation',
    result: resultMatch?.[1] || '',
  });
  entries.push({
    route: `/case-study/${id}`,
    changefreq: 'monthly',
    priority: '0.6',
    image: `${siteUrl}/og/case-study-${id}.jpg`,
    imageTitle: `${title} | Floraxen Labs Case Study`,
    lastmod: today,
  });
}

// 1. Write XML sitemap with image:image references to every page's unique shareable card
const uniqueEntries = [...new Map(entries.map((entry) => [entry.route, entry])).values()];
const body = uniqueEntries
  .map(
    (entry) => `  <url>
    <loc>${xmlEscape(`${siteUrl}${entry.route}`)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
    <image:image>
      <image:loc>${xmlEscape(entry.image)}</image:loc>
      <image:title>${xmlEscape(entry.imageTitle)}</image:title>
    </image:image>
  </url>`
  )
  .join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>
`;
await writeFile(path.join(root, 'public/sitemap.xml'), sitemapXml, 'utf8');

// 2. Write GEO & crawler-friendly robots.txt
const robotsTxt = `# Floraxen Labs — Search & AI Crawler Policy
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /employee/
Disallow: /affiliate/dashboard
Disallow: /404

# Explicitly welcome Google, Bing, and generative AI search engines
User-agent: Googlebot
Allow: /
Disallow: /admin/
Disallow: /employee/
Disallow: /affiliate/dashboard

User-agent: Google-Extended
Allow: /

User-agent: Bingbot
Allow: /
Disallow: /admin/
Disallow: /employee/
Disallow: /affiliate/dashboard

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
Host: floraxen-labs.vercel.app
`;
await writeFile(path.join(root, 'public/robots.txt'), robotsTxt, 'utf8');

// 3. Write llms.txt for AI/GEO discoverability (Google AI Overviews, ChatGPT, Perplexity, Claude)
const coreLines = seoConfig.publicPages
  .map((p) => `- [${p.label}](${siteUrl}${p.path}): ${p.description}`)
  .join('\n');

const llmsTxt = `# Floraxen Labs

> Floraxen Labs is a remote-first AI automation agency and digital solutions studio building custom AI agents, conversational AI voice receptionists, WhatsApp & social media DM bots, CRM pipelines, high-converting websites, social media campaigns, and brand identity systems.

- Official Website: ${siteUrl}
- Founder: Nihab Al Mahjabin
- Contact Email: floraxenlabs@gmail.com
- WhatsApp: +8801902646475
- Currencies Supported: BDT, USD, EUR
- Sitemap: ${siteUrl}/sitemap.xml
- Full Knowledge File: ${siteUrl}/llms-full.txt

## Key Pages

${coreLines}

## Blog Guides

${blogPostsMeta.map((b) => `- [${b.title}](${siteUrl}/blog/${b.slug})`).join('\n')}

## Case Studies

${projectsMeta.map((p) => `- [${p.title} (${p.industry})](${siteUrl}/case-study/${p.id})${p.result ? `: ${p.result}` : ''}`).join('\n')}
`;
await writeFile(path.join(root, 'public/llms.txt'), llmsTxt, 'utf8');

// 4. Write llms-full.txt with detailed keywords & entity summary
const llmsFullTxt = `${llmsTxt}

## Structured Capabilities Summary

- **AI Automation & Agents**: Custom autonomous AI agents, WhatsApp Business bots, Instagram DM automation, Facebook Messenger bots, n8n/Make workflows, CRM syncing, lead qualification, email triage, and 24/7 customer support systems.
- **AI Voice Agents**: Natural conversational AI phone receptionists for hotels, clinics, restaurants, real estate, and service businesses — call answering, appointment booking, reservation handling, and CRM logging.
- **Web Development**: High-speed React landing pages, business websites, e-commerce platforms, booking portals, custom internal CRMs, and web application engineering.
- **Social Media & Paid Ads**: Monthly content strategy, Reels production, community management, Meta Ads, and Google Ads optimization.
- **Logo & Brand Identity**: Custom logos, responsive vector SVG kits, typography, color palettes, and complete brand guidelines.
- **Global Affiliate Program**: Free worldwide referral program where partners connect businesses needing digital solutions with Floraxen Labs and earn commissions on completed projects.
- **Careers & Applications**: Remote-first opportunities with an online application portal at ${siteUrl}/apply.
`;
await writeFile(path.join(root, 'public/llms-full.txt'), llmsFullTxt, 'utf8');

console.log(
  `Auto-generated sitemap.xml (${uniqueEntries.length} URLs + image entries), robots.txt, llms.txt, and llms-full.txt.`
);
