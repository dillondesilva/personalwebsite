import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    /** Drafts render in `npm run dev` but are excluded from production builds, RSS and the sitemap. */
    draft: z.boolean().default(false),
    /** Set for posts published elsewhere. The listing links straight out instead of to a local page. */
    external: z.url().optional(),
    /** Where an external post lives, e.g. "Substack". Shown next to the link. */
    source: z.string().optional(),
    /** Lowercase topic labels, e.g. ["technical"] or ["opinion"]. Each gets a page at /blog/tags/<tag>/. */
    tags: z.array(z.string().toLowerCase()).default([]),
    /**
     * 2-3 sentence summary used in the new-post email (via /newsletter.xml).
     * Falls back to `description`.
     */
    summary: z.string().optional(),
    /**
     * Live at its URL and in /newsletter.xml, but left out of post lists, tag pages,
     * /rss.xml and the sitemap, and marked noindex. Handy for test posts.
     */
    unlisted: z.boolean().default(false),
    /** Show a "Cite this article" BibTeX block at the end of the post. */
    cite: z.boolean().default(false),
    /** Optional BibTeX key; defaults to e.g. desilva2026system. */
    citationKey: z.string().optional(),
  }),
});

export const collections = { blog };
