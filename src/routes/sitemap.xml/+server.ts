import { siteUrl } from '#lib/meta.ts';

const pages = Object.keys(import.meta.glob('../**/+page.svelte'))
	.map((file) => file.slice('..'.length, -'/+page.svelte'.length))
	.filter((path) => path !== '/404');

export const GET = () =>
	new Response(
		[
			'<?xml version="1.0" encoding="UTF-8"?>',
			'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
			...pages.map((path) => `\t<url><loc>${new URL(path, siteUrl).href}</loc></url>`),
			'</urlset>',
			''
		].join('\n'),
		{ headers: { 'Content-Type': 'application/xml' } }
	);

export const prerender = true;
