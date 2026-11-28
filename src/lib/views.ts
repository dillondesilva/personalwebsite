import { Redis } from '@upstash/redis';

/**
 * Upstash Redis client, or null when the store isn't configured (e.g. local dev).
 * Connecting an Upstash Redis store to the Vercel project sets these variables;
 * the older KV_REST_API_* names are accepted too.
 */
export function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  return url && token ? new Redis({ url, token }) : null;
}

export const viewsKey = (slug: string) => `views:${slug}`;
