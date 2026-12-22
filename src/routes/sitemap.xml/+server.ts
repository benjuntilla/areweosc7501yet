import { siteUrl } from '#lib/meta.ts';
import { response } from 'super-sitemap/sveltekit';

export const GET = () => response({ origin: siteUrl.origin, excludeRoutePatterns: [/^\/404$/u] });

export const prerender = true;
