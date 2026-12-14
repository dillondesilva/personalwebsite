// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { SITE_URL } from './src/consts.ts';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Slugs of posts marked `unlisted: true`, so the sitemap can skip them. */
function unlistedSlugs(dir = 'src/content/blog') {
  const slugs = [];
  for (const name of readdirSync(dir)) {
    const isDir = statSync(join(dir, name)).isDirectory();
    const file = isDir ? join(dir, name, 'index.md') : join(dir, name);
    if (!/\.mdx?$/.test(file)) continue;
    let src;
    try { src = readFileSync(file, 'utf8'); } catch { continue; }
    const front = src.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
    if (/^unlisted:\s*true\s*$/m.test(front)) slugs.push(name.replace(/\.mdx?$/, ''));
  }
  return slugs;
}
const UNLISTED = unlistedSlugs();

export default defineConfig({
  site: SITE_URL,
  // Pages are prerendered; only /api/views runs as a Vercel function.
  adapter: vercel(),
  integrations: [mdx(), sitemap({ filter: (page) => !UNLISTED.some((s) => page.includes(`/blog/${s}/`)) })],
  devToolbar: { enabled: false },
  markdown: {
    // ```mermaid blocks are left as plain text and drawn in the browser (src/components/Mermaid.astro).
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    // remark/rehype pipeline so $inline$ and $$display$$ LaTeX render to HTML at build time.
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});
