import { defineConfig } from '@terrazzo/cli';
import css from '@terrazzo/plugin-css';
import { Option, Schema } from 'effect';
import { Oklch } from '../src/styles/oklch.ts';

// The tokens that each mode overrides. An override outside these groups wouldn't reach tokens.css.
const dark = ['color.**', 'effect.**', 'field.**'];
const tablet = ['layout.**'];
const phone = ['layout.**', 'type.h1.**'];

const block = (selector: string, media?: string) => (decls: string) =>
	media === undefined
		? `${selector} {\n${decls}\n}`
		: `${media} {\n\t${selector} {\n${decls}\n\t}\n}`;

const fmt = (n: number) => String(Number(n.toFixed(4)));

const oklch = ({ components: [l, c, h], alpha }: typeof Oklch.Type) =>
	`oklch(${fmt(l * 100)}% ${fmt(c)} ${fmt(h)}${alpha === undefined || alpha === 1 ? '' : ` / ${fmt(alpha)}`})`;

export default defineConfig({
	tokens: ['./tokens/resolver.json'],
	outDir: './src/styles/',
	plugins: [
		css({
			filename: 'tokens.css',
			// Primitives print as plain oklch(), with no wide-gamut copies.
			transform: (token) =>
				token.$type === 'color' && token.aliasOf === undefined
					? Option.getOrNull(Option.map(Schema.decodeUnknownOption(Oklch)(token.$value), oklch))
					: null,
			permutations: [
				{ input: { theme: 'light', size: 'desktop' }, prepare: block(':root') },
				{
					input: { theme: 'dark', size: 'desktop' },
					include: dark,
					prepare: block(':root:not([data-theme="light"])', '@media (prefers-color-scheme: dark)')
				},
				{
					input: { theme: 'dark', size: 'desktop' },
					include: dark,
					prepare: block(':root[data-theme="dark"]')
				},
				{
					input: { theme: 'light', size: 'tablet' },
					include: tablet,
					prepare: block(':root', '@media (768px <= width < 1100px)')
				},
				{
					input: { theme: 'light', size: 'phone' },
					include: phone,
					prepare: block(':root', '@media (width < 768px)')
				}
			]
		})
	]
});
