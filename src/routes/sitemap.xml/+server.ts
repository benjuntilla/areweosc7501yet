import { execFileSync } from 'node:child_process';
import { projects } from '#lib/domain/project.ts';
import { siteUrl } from '#lib/meta.ts';
import { getSite } from '#lib/server/site.ts';
import { response } from 'super-sitemap/sveltekit';

const git = (...args: ReadonlyArray<string>) =>
	execFileSync('git', args, { encoding: 'utf8' }).trim();

export const GET = async () => {
	// Cloudflare clones only the last commit, which would date every page to it.
	if (git('rev-parse', '--is-shallow-repository') === 'true') git('fetch', '--unshallow');
	return response({
		origin: siteUrl.origin,
		excludeRoutePatterns: [/^\/404$/u],
		paramValues: {
			'/projects/[slug]': projects(await getSite()).map(({ slug }) => ({
				values: [slug],
				lastmod: git('log', '-1', '--format=%cI', '--', `data/entries/${slug}.toml`)
			}))
		}
	});
};

export const prerender = true;
