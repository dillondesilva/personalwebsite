import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_TITLE } from '../consts';
import { getLocalPosts, postHref } from '../lib/posts';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Feed for Buttondown's RSS-to-email automation. Each new item becomes one email:
 * the post title as the subject, a short summary, and a link to the full article.
 *
 * Only posts hosted on this site are included (no Medium/Substack links). The guid is
 * the post URL, so editing a post never triggers a second email; changing its file
 * or folder name (its URL) would.
 */
export async function GET(context: APIContext) {
  const posts = await getLocalPosts();
  return rss({
    title: `${SITE_TITLE}: new posts`,
    description: `New writing from ${SITE_TITLE}.`,
    site: context.site!,
    items: posts.map((p) => {
      const url = new URL(postHref(p), context.site).href;
      const summary = p.data.summary ?? p.data.description ?? '';
      return {
        title: p.data.title,
        link: url,
        pubDate: p.data.date,
        description:
          (summary ? `<p>${escape(summary)}</p>` : '') +
          `<p><a href="${url}">Read the full article →</a></p>`,
      };
    }),
  });
}
