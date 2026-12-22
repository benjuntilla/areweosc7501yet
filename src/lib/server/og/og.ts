import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import type { RoleSummary } from '../../domain/derive.ts';
import type { Site } from '../../domain/site.ts';
import { doneGlyph, type Node, roleIcon, workingGlyph } from './glyph.ts';
import { token } from './tokens.ts';
import { siteTitle } from '#lib/meta.ts';

// Satori resolves the card's var()s from the site's stylesheet, in light mode at the card's width.
// Vitest blanks CSS imports, so it's read from disk, from the project root.
const stylesheet = readFile('src/styles/tokens.css', 'utf8');

// The card is drawn larger than any site breakpoint, so its sizes aren't tokens.
const meterWidth = 524;

type Style = Record<string, string | number>;

const div = (style: Style, ...children: ReadonlyArray<Node | string>): Node => ({
	type: 'div',
	props: { style: { display: 'flex', ...style }, children }
});

const count = (icon: Node, text: string): Node =>
	div(
		{ alignItems: 'center', gap: 8.75 },
		icon,
		div({ fontSize: 21, lineHeight: '28px', color: token('meter-count') }, text)
	);

const verdict = (name: string, role: 'program' | 'terminal', word: string): Node =>
	div(
		{ flexDirection: 'column', gap: 5.4, height: 84 },
		div(
			{ alignItems: 'center', gap: 10.8 },
			roleIcon(role, 24.3),
			div(
				{ fontSize: 27, lineHeight: '35.1px', letterSpacing: -0.3, color: token('verdict-label') },
				`${name}:`
			)
		),
		div(
			{ fontSize: 37.8, lineHeight: '43.47px', letterSpacing: -0.56, color: token('verdict-word') },
			word
		)
	);

/** The gradient over the track, masked to solid for done, faded for working and hidden after. */
const meter = (v: RoleSummary): Node => {
	const percent = (n: number) => `${v.featured === 0 ? 0 : (n / v.featured) * 100}%`;
	const done = percent(v.done);
	const working = percent(v.done + v.working);
	const ghost = `rgb(0 0 0 / calc(${token('meter-ghost-opacity')} * 1%))`;
	return div(
		{
			width: meterWidth,
			height: 12,
			borderRadius: token('meter-radius'),
			overflow: 'hidden',
			backgroundColor: token('meter-track')
		},
		div({
			width: '100%',
			// The ramp's lime end is on the left, as on the site.
			backgroundImage: `linear-gradient(270deg, ${token('meter-field')})`,
			maskImage: `linear-gradient(90deg, black ${done}, ${ghost} ${done} ${working}, transparent ${working})`
		})
	);
};

const column = (name: string, role: 'program' | 'terminal', v: RoleSummary): Node =>
	div(
		{ flexDirection: 'column', gap: 18, width: meterWidth },
		verdict(name, role, v.verdict),
		meter(v),
		div(
			{ gap: 36.75 },
			count(doneGlyph(21), `${v.done} of ${v.featured} done`),
			count(workingGlyph(21), `${v.working} working`)
		)
	);

const card = (site: Site, css: string): Node =>
	div(
		{
			position: 'relative',
			width: '100%',
			height: '100%',
			backgroundColor: token('page-background'),
			fontFamily: 'Inter'
		},
		{ type: 'style', props: { children: css } },
		div(
			{
				position: 'absolute',
				left: 60,
				top: 142,
				fontSize: 76,
				lineHeight: 1.05,
				letterSpacing: -1.9,
				color: token('heading-text')
			},
			siteTitle
		),
		div(
			{ position: 'absolute', left: 64, top: 284, gap: 24 },
			column('Programs', 'program', site.verdicts.program),
			column('Terminals', 'terminal', site.verdicts.terminal)
		)
	);

// The site loads variable Inter as woff2, which satori can't read, so the card uses static woff.
const inter = readFile(
	fileURLToPath(import.meta.resolve('@fontsource/inter/files/inter-latin-400-normal.woff'))
);

/** The 1200×630 share card for the current verdicts, as a PNG. */
export const renderOgImage = async (site: Site): Promise<Uint8Array<ArrayBuffer>> => {
	// Satori drops the color stops of a gradient that wraps across lines.
	const css = (await stylesheet).replaceAll('\n', ' ');
	const svg = await satori(card(site, css), {
		width: 1200,
		height: 630,
		fonts: [{ name: 'Inter', data: await inter, weight: 400, style: 'normal' }]
	});
	return new Uint8Array(new Resvg(svg).render().asPng());
};
