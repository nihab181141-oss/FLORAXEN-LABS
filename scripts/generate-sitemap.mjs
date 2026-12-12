import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const siteUrl = 'https://floraxen-labs.vercel.app';

const staticPages = [
  ['/', 'weekly', '1.0'],
  ['/logo-branding', 'monthly', '0.9'],
  ['/social-media', 'monthly', '0.9'],
  ['/ai-automation', 'monthly', '0.9'],
  ['/web-development', 'monthly', '0.9'],
  ['/services', 'monthly', '0.9'],
  ['/solutions', 'monthly', '0.8'],
  ['/industries', 'monthly', '0.8'],
  ['/pricing', 'monthly', '0.9'],
  ['/projects', 'weekly', '0.9'],
  ['/portfolio', 'monthly', '0.8'],
  ['/book', 'monthly', '0.8'],
  ['/audit', 'monthly', '0.7'],
  ['/about', 'monthly', '0.7'],
  ['/founder', 'monthly', '0.6'],
  ['/contact', 'monthly', '0.8'],
  ['/blog', 'weekly', '0.7'],
  ['/careers', 'monthly', '0.5'],
  ['/sitemap', 'monthly', '0.5'],
];

const [blogSource, projectSource] = await Promise.all([
  readFile(path.join(root, 'src/data/blogPosts.ts'), 'utf8'),
  readFile(path.join(root, 'src/data/projects.ts'), 'utf8'),
]);

const blogSlugs = [...blogSource.matchAll(/\bslug:\s*['"]([^'"]+)['"]/g)].map((match) => match[1]);
const projectIds = [...projectSource.matchAll(/\{\s*\n?\s*id:\s*(\d+)\s*,/g)].map((match) => match[1]);

const urls = [...staticPages];
for (const slug of blogSlugs) urls.push([`/blog/${slug}`, 'monthly', '0.6']);
for (const id of projectIds) urls.push([`/case-study/${id}`, 'monthly', '0.6']);

const uniqueUrls = [...new Map(urls.map((entry) => [entry[0], entry])).values()];
const xmlEscape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const body = uniqueUrls.map(([route, changefreq, priority]) => `  <url>\n    <loc>${xmlEscape(`${siteUrl}${route}`)}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`).join('\n');
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;

await writeFile(path.join(root, 'public/sitemap.xml'), xml, 'utf8');
console.log(`Generated sitemap.xml with ${uniqueUrls.length} public, indexable URLs.`);
