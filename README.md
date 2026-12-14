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
tags: [technical] # or [opinion], etc. Each tag gets a page at /blog/tags/<tag>/
draft: true # visible in `npm run dev`, excluded from production, RSS and sitemap
cite: true # optional: adds a "Cite this article" BibTeX block at the end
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

- **Email:** Subscribe buttons open a dialog that signs people up to the Buttondown newsletter set in `src/consts.ts` (`NEWSLETTER_USERNAME`; hide them with `NEWSLETTER_ENABLED = false`). Buttondown handles confirmation and unsubscribes.
- **Sending a new-post email:** run `npm run email` (latest post) or `npm run email <post-name>`. It prints a subject and a Markdown body (the post's `summary`, or `description`, plus a "Read the full article" link) to paste into a new Buttondown email. Set `PRODUCTION_URL` in `src/consts.ts` so the link uses your domain.
- **Summary:** add `summary: "..."` (2-3 sentences) to a post's frontmatter for the email.
- **Unlisted posts:** `unlisted: true` publishes a post at its URL only (no lists, RSS, sitemap; noindex). Useful for testing.
- **RSS** at `/rss.xml`, **sitemap** at `/sitemap-index.xml`.
- Every page sets a **canonical URL** and Open Graph tags. When cross-posting to Medium or Substack, point their canonical link back to the post here so search engines credit this site.
- **Private analytics:** Vercel Web Analytics is included (`@vercel/analytics`). Enable Analytics on the Vercel project and per-page views appear under each `/blog/<slug>/` path in the dashboard.
- **Public view counts:** posts hosted on this site show a view count, stored in Upstash Redis and served by `src/pages/api/views.ts` (the only server-rendered route). Each visitor is counted at most once per post per day, and known bots are ignored. Counts are keyed by the post's file name, so editing a post keeps its count; renaming the file starts a new one.

### Setting up view counts on Vercel

1. In the Vercel project, open **Storage**, create an **Upstash Redis** database and connect it to the project. This sets `KV_REST_API_URL` / `KV_REST_API_TOKEN` (or the same names under a custom prefix, or the `UPSTASH_REDIS_*` equivalents); any of these are picked up. Redeploy after connecting.
2. Optionally add a `VIEWS_SALT` environment variable with any random string. It salts the hashed visitor IDs.
3. Redeploy. Until the store is connected, counts stay hidden and the rest of the site works normally.
