import { projects } from '#lib/domain/project.ts';
import { siteUrl } from '#lib/meta.ts';
import { getSite } from '#lib/server/site.ts';
import { response } from 'super-sitemap/sveltekit';

export const GET = async () =>
	response({
		origin: siteUrl.origin,
		excludeRoutePatterns: [/^\/404$/u],
		paramValues: { '/projects/[slug]': projects(await getSite()).map(({ slug }) => slug) }
	});

export const prerender = true;
