import { execFileSync } from 'node:child_process';
import { projects } from '#lib/domain/project.ts';
import { siteUrl } from '#lib/meta.ts';
import { getSite } from '#lib/server/site.ts';
import { response } from 'super-sitemap/sveltekit';

const git = (...args: ReadonlyArray<string>) =>
	execFileSync('git', args, { encoding: 'utf8' }).trim();

/** Whether git can date a file. Cloudflare clones only the last commit, so this fetches the rest. */
const hasHistory = () => {
	try {
		if (git('rev-parse', '--is-shallow-repository') === 'true') git('fetch', '--unshallow');
		return true;
	} catch {
		return false;
	}
};

export const GET = async () => {
	const dated = hasHistory();
	return response({
		origin: siteUrl.origin,
		excludeRoutePatterns: [/^\/404$/u],
		paramValues: {
			'/projects/[slug]': projects(await getSite()).map(({ slug }) => {
				// A page changes when its entry's file does. The dates in the file are from upstream.
				const lastmod = dated
					? git('log', '-1', '--format=%cI', '--', `data/entries/${slug}.toml`)
					: '';
				return lastmod ? { values: [slug], lastmod } : { values: [slug] };
			})
		}
	});
};

export const prerender = true;
