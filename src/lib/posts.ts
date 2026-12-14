import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Listed posts, newest first. Drafts are included only in dev; unlisted posts only on request. */
export async function getPosts({ includeUnlisted = false } = {}): Promise<Post[]> {
  const posts = await getCollection(
    'blog',
    ({ data }) => (import.meta.env.DEV || !data.draft) && (includeUnlisted || !data.unlisted),
  );
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Posts hosted on this site (not external links), including unlisted ones. */
export async function getLocalPosts(): Promise<Post[]> {
  return (await getPosts({ includeUnlisted: true })).filter((p) => !p.data.external);
}

export const postHref = (p: Post) => p.data.external ?? `/blog/${p.id}/`;

export function formatDate(d: Date, style: 'short' | 'long' = 'short') {
  return d.toLocaleDateString('en-AU', {
    day: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function readingTime(body = '') {
  const words = body.replace(/```[\s\S]*?```/g, '').split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 230))} min read`;
}

/** All tags in use, most used first. */
export async function getTags(): Promise<{ tag: string; count: number }[]> {
  const counts = new Map<string, number>();
  for (const p of await getPosts()) for (const t of p.data.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export const tagHref = (tag: string) => `/blog/tags/${encodeURIComponent(tag)}/`;
