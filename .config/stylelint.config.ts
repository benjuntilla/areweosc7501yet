import { atRule, type Parser, root } from 'postcss';
import type { Config } from 'stylelint';
import { type AST, parse } from 'svelte/compiler';

const isStyleDirective = (node: unknown): node is AST.StyleDirective =>
	typeof node === 'object' && node !== null && 'type' in node && node.type === 'StyleDirective';

/** Reads a component as the custom properties it sets with style:--name, each as an @property. */
const parseStyleDirectives: Parser = (source) => {
	const properties = root();
	JSON.stringify(parse(source.toString(), { modern: true }).fragment, (_key, node: unknown) => {
		if (isStyleDirective(node)) {
			properties.append(atRule({ name: 'property', params: node.name }));
		}
		return node;
	});
	return properties;
};

export default {
	extends: [
		'stylelint-config-standard',
		'stylelint-config-html/svelte',
		'stylelint-config-recess-order'
	],
	plugins: [
		'@double-great/stylelint-a11y',
		'stylelint-declaration-strict-value',
		'stylelint-plugin-use-baseline'
	],
	ignoreFiles: ['../src/styles/tokens.css'],
	// Where no-unknown-custom-properties finds the names, besides the file it checks.
	referenceFiles: [
		'../src/styles/{tokens,base}.css',
		{ files: '../src/**/*.svelte', customSyntax: { parse: parseStyleDirectives } }
	],
	// The site is English only, so the layout rules can map physical properties and fix them.
	languageOptions: { directionality: { block: 'top-to-bottom', inline: 'left-to-right' } },
	reportDescriptionlessDisables: true,
	reportInvalidScopeDisables: true,
	reportNeedlessDisables: true,
	rules: {
		'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
		'selector-max-id': 0,
		'selector-max-specificity': '0,3,1',

		// The flow-relative overflow properties need Safari 26.
		'property-layout-mappings': ['flow-relative', { ignoreProperties: [/^overflow/u] }],
		'unit-layout-mappings': 'flow-relative',
		'value-keyword-layout-mappings': 'flow-relative',

		'a11y/no-outline-none': true,
		'plugin/use-baseline': [
			true,
			{
				available: 'newly',
				ignoreProperties: {
					'font-family': ['ui-monospace'],
					// Where it is missing, the page behind scrolls along.
					'overscroll-behavior': ['contain']
				}
			}
		],

		// A misspelled token would otherwise fail silently.
		'no-unknown-custom-properties': true,

		// Colors, lengths, durations, easings, opacities and type come from tokens.
		'color-no-hex': true,
		// A mask only reads alpha, so black there means opaque, not a color.
		'color-named': ['never', { ignoreProperties: ['/^mask/'] }],
		'function-disallowed-list': [
			'rgb',
			'rgba',
			'hsl',
			'hsla',
			'hwb',
			'lab',
			'lch',
			'oklab',
			'oklch',
			'color',
			'cubic-bezier'
		],
		// Media queries can't read custom properties, so breakpoints stay in px.
		'unit-disallowed-list': [['px', 'rem'], { ignoreMediaFeatureNames: { px: ['width'] } }],
		// Unlike declaration-strict-value, this also sees lengths inside calc(), min() and max().
		'declaration-property-unit-allowed-list': {
			// An em margin scales with the text it sits in.
			'/^margin/': ['%', 'em'],
			'/^padding|gap$|radius$|^(font-size|letter-spacing)$/': ['%']
		},
		// Weights, line heights and opacities are often unitless, so the unit rules can't see them.
		'scale-unlimited/declaration-strict-value': [
			['font-weight', 'line-height', 'opacity'],
			{
				ignoreValues: { 'font-weight': 'inherit', 'line-height': 'inherit', opacity: ['0', '1'] },
				ignoreAtRules: ['@font-face']
			}
		],
		// No primitives and no literal durations. The space, radius and stroke steps are named by value
		// and alias one size each in every mode, so they count as primitives too. A 0s delay is fine.
		'declaration-property-value-disallowed-list': [
			{
				'/.*/': [
					/var\(\s*--(?:(?:neutral|amber|gray|green|indigo|lavender|lime|mix|orange|pink|red|violet|size|font|space|radius|stroke)-|opacity-\d)/u,
					/(?<![\w.-])-?(?=[\d.]*[1-9])\d*\.?\d+m?s\b/u
				]
			},
			{ message: 'Use a semantic or component token, not a primitive one or a literal duration' }
		]
	},
	overrides: [
		{
			// The card is drawn larger than any site breakpoint, so its sizes aren't tokens.
			files: ['../src/routes/og.png/ShareCard.svelte'],
			rules: {
				'unit-disallowed-list': null,
				'declaration-property-unit-allowed-list': null,
				'scale-unlimited/declaration-strict-value': null
			}
		}
	]
} satisfies Config;
