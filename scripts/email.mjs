#!/usr/bin/env node
// Prints a ready-to-paste "new post" email for Buttondown.
//
//   npm run email                       latest post hosted on the site
//   npm run email system-one-data-filtering
//
// The body is Markdown: Buttondown's editor accepts it as-is.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

const BLOG = 'src/content/blog';

function readPost(slug) {
  for (const file of [join(BLOG, slug, 'index.md'), join(BLOG, slug, 'index.mdx'), join(BLOG, `${slug}.md`), join(BLOG, `${slug}.mdx`)]) {
    if (!existsSync(file)) continue;
    const front = readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
    return { slug, ...(front ? parse(front) : {}) };
  }
  return null;
}

const slugs = readdirSync(BLOG).map((n) => (statSync(join(BLOG, n)).isDirectory() ? n : n.replace(/\.mdx?$/, '')));
const local = slugs.map(readPost).filter((p) => p && !p.external && !p.draft);

const wanted = process.argv[2];
let post;
if (wanted) {
  post = readPost(wanted);
  if (!post) {
    console.error(`No post called "${wanted}". Posts on the site:\n  ${local.map((p) => p.slug).join('\n  ')}`);
    process.exit(1);
  }
  if (post.external) console.error(`Note: "${wanted}" links out to ${post.source ?? 'another site'}.\n`);
} else {
  post = local.filter((p) => !p.unlisted).sort((a, b) => new Date(b.date) - new Date(a.date))[0];
}

// Domain the link points at. Set PRODUCTION_URL in src/consts.ts, or SITE_URL for one run.
const consts = readFileSync('src/consts.ts', 'utf8');
const configured = consts.match(/export const PRODUCTION_URL = '([^']*)'/)?.[1];
const site = (process.env.SITE_URL || configured || 'https://YOUR-DOMAIN').replace(/\/$/, '');
const url = post.external ?? `${site}/blog/${post.slug}/`;
const summary = post.summary ?? post.description ?? '';

const line = '─'.repeat(60);
console.log(`\nSubject\n${line}\n${post.title}\n`);
console.log(`Body (Markdown)\n${line}\n${summary ? `${summary}\n\n` : ''}[Read the full article →](${url})\n${line}\n`);
if (!summary) console.error('Tip: add a 2-3 sentence `summary:` to the post for the email.');
if (site.includes('YOUR-DOMAIN')) console.error('Set PRODUCTION_URL in src/consts.ts so the link points at your site.');
