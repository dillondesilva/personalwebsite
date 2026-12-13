// Single place to configure the site.

/**
 * Canonical URL of the deployed site. Used for RSS, sitemap, canonical and OG tags.
 * On Vercel this is the project's production domain (custom domain if one is set).
 * Set SITE_URL in the environment to override it.
 */
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL =
  process.env.SITE_URL ?? (vercelDomain ? `https://${vercelDomain}` : 'http://localhost:4321');

export const SITE_TITLE = 'Dillon de Silva';
/** Author name as it appears in citations: "Last, First". */
export const AUTHOR_BIBTEX = 'de Silva, Dillon';
export const SITE_DESCRIPTION =
  'Machine learning engineer in Sydney, Australia. Writing about ML, neural engineering and building things.';
export const TAGLINE = 'Knowledge shared is knowledge multiplied.';

/**
 * Visual theme.
 *  - 'minimal'   : neutral system-font look with automatic dark mode.
 *  - 'editorial' : warm paper / ink palette with Newsreader + Inter (light only).
 */
export const THEME: 'minimal' | 'editorial' = 'minimal';

export const SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/dillondesilva' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dillon-de-silva-3646a7194/' },
  { label: 'X', href: 'https://x.com/dillondesilvaaa' },
];

/** Buttondown newsletter. New posts reach subscribers via Buttondown's RSS-to-email automation. */
/**
 * Email subscriptions are hidden on the live site until they're ready.
 * They still show in `npm run dev` so you can work on them; set to `true` to launch.
 */
export const NEWSLETTER_ENABLED = false || import.meta.env.DEV;
export const NEWSLETTER_USERNAME = 'dillondesilva';
export const NEWSLETTER_URL = `https://buttondown.com/${NEWSLETTER_USERNAME}`;
export const NEWSLETTER_SUBSCRIBE_ENDPOINT = `https://buttondown.com/api/emails/embed-subscribe/${NEWSLETTER_USERNAME}`;
