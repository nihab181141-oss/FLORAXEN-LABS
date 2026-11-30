# Floraxen Labs Website

Production website source for Floraxen Labs, built with React, TypeScript, Vite, Tailwind CSS, and React Router.

## Requirements

- Node.js 20 or newer
- npm 10 or newer (or a compatible package manager)

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:3000`).

## Production build and preview

```bash
npm run build
npm run preview
```

The production build is generated in `dist/`. The `prebuild` step regenerates `public/sitemap.xml` from the public route list and the current blog/project data before every production build.

## SEO files

- `index.html`: default metadata, social preview metadata, and Organization/WebSite structured data.
- `src/components/Seo.tsx`: page-level titles, descriptions, canonical URLs, robots directives, social cards, and WebPage structured data.
- `public/robots.txt`: crawler guidance and sitemap location.
- `public/sitemap.xml`: generated list of public, indexable routes.
- `scripts/generate-sitemap.mjs`: keeps blog and case-study URLs in the sitemap in sync with the source data.
- `vercel.json`: SPA route rewrites and `X-Robots-Tag` protection for admin routes.

## Deploy to Vercel

Import the project repository into Vercel and use the default Vite settings:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

No redesign or runtime API key is required for the SEO configuration. Existing application environment variables, if used by your Firebase setup, should be added to the Vercel project settings separately and must not be committed to source control.

## Static SEO route generation

After Vite finishes the production bundle, `postbuild` creates a route-specific `index.html` for each public page, blog post, case study, and noindex utility page. This gives crawlers page-specific titles, descriptions, canonical URLs, social metadata, and structured data in the initial HTML response rather than relying only on client-side metadata updates.

## After deployment

See [`SEO-DEPLOYMENT-GUIDE.md`](./SEO-DEPLOYMENT-GUIDE.md) for the Google Search Console verification and sitemap submission checklist.
