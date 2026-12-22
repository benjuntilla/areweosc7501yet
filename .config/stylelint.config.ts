import { parse } from 'postcss';
import type { Config } from 'stylelint';

// Primitives and the steps that alias them are named by value, like --neutral-57-a080 or --space-2.
const primitiveToken = /var\(\s*--(?:font-[\w-]+|[\w-]+-(?:a?\d+|full))\s*[,)]/u;
// 0s is fine, as in a delay.
const literalDuration = /\b(?!0m?s\b)[\d.]+m?s\b/u;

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
	// These define our CSS variables. Using a name that none of them defines is an error.
	referenceFiles: [
		'../src/styles/{tokens,base}.css',
		{
			files: '../src/**/*.svelte',
			// Components also define variables with style:--name, which stylelint can't read itself.
			customSyntax: {
				parse: (source) =>
					parse(
						[...source.toString().matchAll(/style:(--[\w-]+)/gu)]
							.map(([, name]) => `@property ${name};`)
							.join('')
					)
			}
		}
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
		'function-disallowed-list': [/^(rgba?|hsla?|hwb|(ok)?(lab|lch)|color|cubic-bezier)$/u],
		// Media queries can't read custom properties, so breakpoints are in em. Like the tokens, they
		// follow the reader's font size setting: 68.75em is 1100 px at the default size.
		'unit-disallowed-list': ['px', 'rem'],
		// Unlike declaration-strict-value, this also sees lengths inside calc(), min() and max().
		'declaration-property-unit-allowed-list': {
			// An em margin scales with the text it sits in.
			'/^margin/': ['%', 'em'],
			'/^padding|gap$|radius$|^letter-spacing$/': ['%'],
			// vi can cap enlarged text at the window's width.
			'font-size': ['%', 'vi']
		},
		// Weights, line heights and opacities are often unitless, so the unit rules can't see them.
		'scale-unlimited/declaration-strict-value': [
			['font-weight', 'line-height', 'opacity'],
			{
				ignoreValues: { 'font-weight': 'inherit', 'line-height': 'inherit', opacity: ['0', '1'] },
				ignoreAtRules: ['@font-face']
			}
		],
		'declaration-property-value-disallowed-list': [
			{ '/.*/': [primitiveToken, literalDuration] },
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
