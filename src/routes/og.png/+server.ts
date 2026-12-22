import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { ImageResponse } from 'takumi-js/response';
import ShareCard from './ShareCard.svelte';
import { getSite } from '#lib/server/site.ts';

const inter = import.meta.resolve('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2');

/** The share image for the current verdicts. The build runs it once, from the project root. */
export const GET = async () => {
	const { verdicts } = await getSite();
	const { head, body } = render(ShareCard, { props: { verdicts } });
	return new ImageResponse(head + body, {
		width: 1200,
		height: 630,
		css: await readFile('src/styles/tokens.css', 'utf8'),
		fonts: [{ name: 'Inter', data: await readFile(fileURLToPath(inter)) }]
	});
};

export const prerender = true;
