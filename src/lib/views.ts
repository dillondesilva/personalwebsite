import { Redis } from '@upstash/redis';

/**
 * Finds the Upstash REST credentials in the environment.
 *
 * Connecting an Upstash Redis store to a Vercel project sets <PREFIX>_REST_API_URL /
 * <PREFIX>_REST_API_TOKEN (KV_ by default, or a custom prefix chosen when connecting),
 * while Upstash's own setup uses UPSTASH_REDIS_REST_URL / _TOKEN. Any of these work.
 */
function findCredentials(): { url: string; token: string } | null {
  const env = process.env;
  const known: [string, string][] = [
    ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
    ['KV_REST_API_URL', 'KV_REST_API_TOKEN'],
  ];
  // Any custom prefix, e.g. STORAGE_REST_API_URL or STORAGE_KV_REST_API_URL.
  for (const key of Object.keys(env).sort()) {
    if (key.endsWith('REST_API_URL')) known.push([key, key.replace(/REST_API_URL$/, 'REST_API_TOKEN')]);
    if (key.endsWith('REDIS_REST_URL')) known.push([key, key.replace(/REDIS_REST_URL$/, 'REDIS_REST_TOKEN')]);
  }
  for (const [u, t] of known) {
    const url = env[u];
    const token = env[t];
    if (url && token) return { url, token };
  }
  return null;
}

/** Upstash Redis client, or null when the store isn't configured (e.g. local dev). */
export function getRedis(): Redis | null {
  const creds = findCredentials();
  return creds ? new Redis(creds) : null;
}

export const viewsKey = (slug: string) => `views:${slug}`;
