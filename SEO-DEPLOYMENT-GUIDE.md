# Floraxen Labs — SEO Deployment Checklist

## 1. Deploy the updated project

Import or push this project to the Vercel project connected to the official production domain:

`https://floraxen-labs.vercel.app/`

Use the normal Vite settings:

- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `dist`

`vercel.json` is configured with:
- `"cleanUrls": true` and `"trailingSlash": false` so clean routes return HTTP 200 without trailing-slash redirects.
- A permanent `301` redirect from `floraxenlabs.vercel.app` (if attached to this Vercel project) to `https://floraxen-labs.vercel.app/`.

The build runs these steps automatically:

1. Regenerates `public/sitemap.xml` from the public route list and current blog/project data.
2. Runs the Vite production build.
3. Generates route-specific static HTML and SEO metadata (`dist/<route>.html`) for public routes.

## 2. Check the published SEO files

After the deployment is successful, open these URLs:

- `https://floraxen-labs.vercel.app/robots.txt`
- `https://floraxen-labs.vercel.app/sitemap.xml`

The sitemap contains the 14 indexable core pages, 4 current blog posts, and 6 current case studies (24 URLs total). It intentionally excludes `/admin` and pages marked `noindex`.

## 3. Connect Google Search Console

1. Open <https://search.google.com/search-console>.
2. Add a **URL prefix** property: `https://floraxen-labs.vercel.app/`.
3. Complete ownership verification using your Google Search Console verification tag (the existing tag in `index.html` is preserved).
4. Open **Sitemaps** and submit: `sitemap.xml`.
5. Use **URL Inspection** for the homepage and important service pages, run **Test Live URL**, and choose **Request Indexing** when available.

## 4. Priority URLs to inspect

- `https://floraxen-labs.vercel.app/`
- `https://floraxen-labs.vercel.app/services`
- `https://floraxen-labs.vercel.app/solutions`
- `https://floraxen-labs.vercel.app/pricing`
- `https://floraxen-labs.vercel.app/portfolio`
- `https://floraxen-labs.vercel.app/about`
- `https://floraxen-labs.vercel.app/contact`
- `https://floraxen-labs.vercel.app/blog`

## 5. Ongoing brand SEO

- Keep the exact brand name **Floraxen Labs** and canonical domain `https://floraxen-labs.vercel.app` consistent across the website and official social profiles.
- Publish original, helpful project write-ups and articles; do not create thin pages just to add more URLs.
- Keep project/blog entries accurate and update the source data; the build regenerates the sitemap and static SEO pages.
- Do not add fabricated addresses, ratings, testimonials, or business details to structured data.

## Important

This setup makes the website easier for search engines to crawl and understand. Search Console submission is not a guarantee of indexing, a particular ranking, or a first-place result. Google makes those decisions based on its own crawling, quality, relevance, and trust systems.
