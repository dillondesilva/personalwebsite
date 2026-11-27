# Dillon's Website

A minimal personal site and blog built with [Astro](https://astro.build). Posts are Markdown files in this repo, so the writing lives on this domain first and can be cross-posted anywhere else.

You're welcome to fork it; I kindly ask that you attribute this repository if you do.

## Getting started

```bash
npm install
npm run dev      # http://localhost:4321 (drafts are visible here)
npm run build    # static output in dist/
npm run preview  # serve the production build
```

## Writing a post

Add `src/content/blog/my-post.md` (or `.mdx`). It is served at `/blog/my-post/`.

```md
---
title: My post
description: One sentence used for previews, RSS and social cards.
date: 2026-12-01
draft: true # visible in `npm run dev`, excluded from production, RSS and sitemap
---
```

To list an article hosted elsewhere, add a file with only frontmatter and an `external` URL:

```md
---
title: Some article
date: 2025-06-02
external: https://medium.com/...
source: Medium
---
```

## Where things live

| What | Where |
| --- | --- |
| Title, tagline, socials, theme (site URL comes from Vercel or `SITE_URL`) | `src/consts.ts` |
| Bio and section order | `src/pages/index.astro` |
| Work and project entries | `src/data/experience.ts` |
| Posts | `src/content/blog/` |
| Styles and theme tokens | `src/styles/global.css` |

### Themes

Set `THEME` in `src/consts.ts`:

- `minimal`: system font, neutral palette, automatic dark mode.
- `editorial`: modelled on algonauts.co. Canvas palette, Jost + Space Mono, sticky left rail (light only).

## Distribution and analytics

- **RSS** at `/rss.xml`, **sitemap** at `/sitemap-index.xml`.
- Every page sets a **canonical URL** and Open Graph tags. When cross-posting to Medium or Substack, point their canonical link back to the post here so search engines credit this site.
- **Views:** Vercel Web Analytics is included (`@vercel/analytics`). Enable Analytics on the Vercel project and per-page views appear under each `/blog/<slug>/` path in the dashboard.
