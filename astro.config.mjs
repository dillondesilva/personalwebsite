// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { SITE_URL } from './src/consts.ts';

export default defineConfig({
  site: SITE_URL,
  // Pages are prerendered; only /api/views runs as a Vercel function.
  adapter: vercel(),
  integrations: [mdx(), sitemap()],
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
