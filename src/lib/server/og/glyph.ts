import { icons, stateShapes, workingDots } from '#lib/glyphs.ts';
import { fade, type Token, token } from './tokens.ts';

/** An element in the plain-object form that satori takes in place of JSX. */
export interface Node {
	type: string;
	props: Record<string, unknown>;
}

const svg = (size: number, children: ReadonlyArray<Node>): Node => ({
	type: 'svg',
	props: { width: size, height: size, viewBox: '0 0 14 14', fill: 'none', children }
});

const outline = (
	{ paths, strokeWidth }: { paths: ReadonlyArray<string>; strokeWidth: number },
	color: Token,
	size: number
): Node =>
	svg(
		size,
		paths.map((d) => ({
			type: 'path',
			props: {
				d,
				stroke: token(color),
				strokeWidth,
				strokeLinecap: 'round',
				strokeLinejoin: 'round'
			}
		}))
	);

export const doneGlyph = (size: number): Node => outline(stateShapes.done, 'status-done', size);

export const workingGlyph = (size: number): Node =>
	svg(
		size,
		workingDots.map(({ path, lit }) => ({
			type: 'path',
			props: {
				d: path,
				fill: lit ? token('status-working') : fade('status-working', 'state-glyph-icon-opacity')
			}
		}))
	);

export const roleIcon = (role: 'program' | 'terminal', size: number): Node =>
	outline(icons[role], 'content-icon', size);
