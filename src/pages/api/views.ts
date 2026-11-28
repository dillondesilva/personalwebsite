import type { APIRoute } from 'astro';
import { getLocalPosts } from '../../lib/posts';
import { getRedis, viewsKey } from '../../lib/views';

// Runs on demand as a Vercel function; the rest of the site stays static.
export const prerender = false;

const BOT_UA = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|pingdom|monitor/i;
const MAX_SLUGS = 100;

const json = (body: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': cache },
  });

async function knownSlugs() {
  return new Set((await getLocalPosts()).map((p) => p.id));
}

async function sha256(input: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** GET /api/views?slug=a&slug=b  ->  { "a": 12, "b": 3 } */
export const GET: APIRoute = async ({ url }) => {
  const redis = getRedis();
  if (!redis) return json({ error: 'View counts are not configured' }, 503);

  const known = await knownSlugs();
  const slugs = [...new Set(url.searchParams.getAll('slug'))].filter((s) => known.has(s)).slice(0, MAX_SLUGS);
  if (slugs.length === 0) return json({});

  const values = await redis.mget<(number | null)[]>(...slugs.map(viewsKey));
  const counts = Object.fromEntries(slugs.map((s, i) => [s, Number(values[i] ?? 0)]));
  return json(counts, 200, 'public, s-maxage=60, stale-while-revalidate=300');
};

/**
 * POST /api/views  { "slug": "my-post" }  ->  { "slug": "my-post", "views": 13 }
 * Counts each visitor at most once per post per day. Visitors are identified by
 * a salted hash of IP + user agent + date, which expires after 24 hours; raw IPs
 * are never stored.
 */
export const POST: APIRoute = async ({ request, clientAddress }) => {
  const redis = getRedis();
  if (!redis) return json({ error: 'View counts are not configured' }, 503);

  let slug: unknown;
  try {
    ({ slug } = await request.json());
  } catch {
    return json({ error: 'Invalid body' }, 400);
  }
  if (typeof slug !== 'string' || !(await knownSlugs()).has(slug)) return json({ error: 'Unknown post' }, 404);

  const key = viewsKey(slug);
  const ua = request.headers.get('user-agent') ?? '';
  if (!ua || BOT_UA.test(ua)) return json({ slug, views: Number((await redis.get(key)) ?? 0) });

  let ip = '';
  try {
    ip = clientAddress;
  } catch {
    ip = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '';
  }
  const day = new Date().toISOString().slice(0, 10);
  const visitor = await sha256([process.env.VIEWS_SALT ?? 'views', ip, ua, slug, day].join('|'));

  const firstVisitToday = await redis.set(`seen:${slug}:${visitor}`, 1, { nx: true, ex: 60 * 60 * 24 });
  const views = firstVisitToday ? await redis.incr(key) : Number((await redis.get(key)) ?? 0);
  return json({ slug, views });
};
