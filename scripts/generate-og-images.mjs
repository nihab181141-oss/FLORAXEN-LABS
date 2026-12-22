import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const seoConfig = JSON.parse(await readFile(path.join(root, 'src/config/seoPages.json'), 'utf8'));
const backdropsDir = path.join(root, 'scripts/og-backdrops');
const outDir = path.join(root, 'public/og');
const logoPath = path.join(root, 'public/brand/floraxen-mark.png');
const force = process.argv.includes('--force');

await mkdir(outDir, { recursive: true });

function safeText(text) {
  return String(text || '')
    .replaceAll('\r', '')
    .replaceAll('\\', '\\\\')
    .replaceAll('"', '\\"')
    .replaceAll("'", "'")
    .trim();
}

function wrapHeadline(raw, maxChars = 19) {
  const lines = [];
  for (const part of String(raw || '').split('\n')) {
    const words = part.trim().split(/\s+/).filter(Boolean);
    let current = '';
    for (const w of words) {
      if (!current) current = w;
      else if (`${current} ${w}`.length <= maxChars) current = `${current} ${w}`;
      else {
        lines.push(current);
        current = w;
      }
    }
    if (current) lines.push(current);
  }
  return lines.slice(0, 2).join('\n');
}

async function renderCard({ ogSlug, ogKicker, ogHeadline, ogSubline, backdrop = 'sky', urlPath }) {
  const outPath = path.join(outDir, `${ogSlug}.jpg`);
  if (!force && existsSync(outPath)) {
    return false;
  }

  const backdropFile = path.join(backdropsDir, `${backdrop}.jpg`);
  const fallbackBackdrop = path.join(backdropsDir, 'sky.jpg');
  const chosenBackdrop = existsSync(backdropFile) ? backdropFile : fallbackBackdrop;

  const displayUrl = urlPath === '/'
    ? 'floraxen-labs.vercel.app'
    : `floraxen-labs.vercel.app${urlPath}`;

  const headline = wrapHeadline(ogHeadline, 18);
  const headlineLines = headline.split('\n').length;
  const headlineSize = headlineLines > 1 ? 68 : 74;

  const args = [
    chosenBackdrop,
    '-resize', '1200x630^',
    '-gravity', 'center',
    '-extent', '1200x630',
    // Subtle dark-left readability scrim so white typography always pops with high contrast
    '(',
      '-size', '1200x630',
      'xc:none',
      '-fill', 'rgba(3,30,48,0.62)',
      '-draw', 'rectangle 0,0 780,630',
      '-blur', '0x90',
    ')',
    '-compose', 'Over', '-composite',
    // Crisp top acid-lime accent stripe
    '-fill', '#CEFB3D',
    '-draw', 'rectangle 0,0 1200,8',
    // Subtle dark footer strip so bottom-right email stays high contrast over bright backdrops
    '-fill', 'rgba(3,28,46,0.52)',
    '-draw', 'rectangle 0,534 1200,630',
    // Subtle bottom domain bar divider
    '-fill', 'rgba(255,255,255,0.16)',
    '-draw', 'rectangle 72,534 1128,535',
    // Official Floraxen mark rendered transparently (no white card) with a soft luminous cyan glow
    '(',
      '-size', '100x100', 'xc:none',
      '(',
        logoPath,
        '-resize', '64x64',
        '-alpha', 'set',
        '-channel', 'A', '-level', '10%,96%', '+channel',
        '-modulate', '124,130,100',
      ')',
      '-gravity', 'center', '-compose', 'Over', '-composite',
      '-write', 'mpr:mark',
      '-channel', 'RGB', '-fill', '#38BDF8', '-colorize', '100', '+channel',
      '-blur', '0x9',
      '-channel', 'A', '-evaluate', 'multiply', '0.62', '+channel',
      'mpr:mark',
      '-gravity', 'center', '-compose', 'Over', '-composite',
    ')',
    '-gravity', 'NorthWest', '-geometry', '+54+35', '-compose', 'Over', '-composite',
    // Refined two-line brand lockup matching Logo.tsx (FLORAXEN / LABS)
    '-font', 'Liberation-Sans-Bold',
    '-pointsize', '26',
    '-kerning', '2.2',
    '-fill', '#FFFFFF',
    '-gravity', 'NorthWest',
    '-annotate', '+152+64', 'FLORAXEN',
    '-font', 'JetBrains-Mono-Bold',
    '-pointsize', '12',
    '-kerning', '5.2',
    '-fill', '#BAE6FD',
    '-annotate', '+264+95', 'LABS',
    '-kerning', '0',
    // Kicker label in acid lime
    '-font', 'JetBrains-Mono-Bold',
    '-pointsize', '17',
    '-kerning', '1.4',
    '-fill', '#CEFB3D',
    '-annotate', '+72+182', safeText(ogKicker || 'FLORAXEN LABS').toUpperCase(),
    '-kerning', '0',
    // Main display headline
    '-font', 'Liberation-Sans-Bold',
    '-pointsize', String(headlineSize),
    '-interline-spacing', '-4',
    '-fill', '#FFFFFF',
    '-annotate', '+72+228', safeText(headline),
    // Subline summary
    '-font', 'Liberation-Sans',
    '-pointsize', '23',
    '-fill', 'rgba(240,249,255,0.92)',
    '-annotate', '+72+430', safeText(ogSubline || 'AI Automation, Voice Agents, Web & Brand Systems'),
    // Clean bottom metadata row
    '-font', 'JetBrains-Mono-Bold',
    '-pointsize', '17',
    '-fill', '#CEFB3D',
    '-annotate', '+72+562', safeText(displayUrl),
    '-gravity', 'NorthEast',
    '-font', 'Liberation-Sans-Bold',
    '-pointsize', '16',
    '-fill', 'rgba(240,249,255,0.92)',
    '-annotate', '+72+563', 'floraxenlabs@gmail.com',
    // Output optimized JPEG
    '-strip',
    '-sampling-factor', '4:2:0',
    '-quality', '88',
    '-interlace', 'Plane',
    outPath,
  ];

  await execFileAsync('convert', args);
  return true;
}

let generated = 0;

// 1. All public pages from single source of truth
for (const page of seoConfig.publicPages) {
  const didGen = await renderCard({
    ogSlug: page.ogSlug,
    ogKicker: page.ogKicker,
    ogHeadline: page.ogHeadline,
    ogSubline: page.ogSubline,
    backdrop: page.backdrop,
    urlPath: page.path,
  });
  if (didGen) generated += 1;
}

// 2. Also generate tailored cards for blog posts (no SVG issues on WhatsApp/FB!)
const blogSource = await readFile(path.join(root, 'src/data/blogPosts.ts'), 'utf8');
const blogPattern = /\{\s*slug:\s*['"]([^'"]+)['"],\s*title:\s*['"]([^'"]+)['"],\s*excerpt:\s*['"]([^'"]+)['"],\s*category:\s*['"]([^'"]+)['"]/g;
for (const match of blogSource.matchAll(blogPattern)) {
  const [, slug, title, , category] = match;
  const didGen = await renderCard({
    ogSlug: `blog-${slug}`,
    ogKicker: `FLORAXEN BLOG • ${category}`,
    ogHeadline: title.length > 36 ? `${title.slice(0, 34).trim()}…` : title,
    ogSubline: 'Read the full practical guide on Floraxen Labs',
    backdrop: 'prism',
    urlPath: `/blog/${slug}`,
  });
  if (didGen) generated += 1;
}

// 3. Also generate tailored cards for static case studies
const projectsSource = await readFile(path.join(root, 'src/data/projects.ts'), 'utf8');
const projectBlocks = projectsSource.split(/(?=\{\s*\n\s*id:\s*\d+,)/);
for (const block of projectBlocks) {
  const idMatch = block.match(/\bid:\s*(\d+)/);
  const titleMatch = block.match(/\btitle:\s*['"]([^'"]+)['"]/);
  const industryMatch = block.match(/\bindustry:\s*['"]([^'"]+)['"]/);
  const resultMatch = block.match(/\bresult:\s*['"]([^'"]+)['"]/);
  if (!idMatch || !titleMatch || !industryMatch || !resultMatch) continue;
  const didGen = await renderCard({
    ogSlug: `case-study-${idMatch[1]}`,
    ogKicker: `CASE STUDY • ${industryMatch[1]}`,
    ogHeadline: titleMatch[1].length > 36 ? `${titleMatch[1].slice(0, 34).trim()}…` : titleMatch[1],
    ogSubline: `Outcome: ${resultMatch[1]}`,
    backdrop: 'indigo',
    urlPath: `/case-study/${idMatch[1]}`,
  });
  if (didGen) generated += 1;
}

// 4. Refresh root fallback /og-image.jpg with the new flagship home card
const homeCard = path.join(outDir, 'home.jpg');
if (existsSync(homeCard)) {
  await copyFile(homeCard, path.join(root, 'public/og-image.jpg'));
}

console.log(`OG image generator finished (${generated} generated/updated in public/og/).`);
