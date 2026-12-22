<!-- The share image, 1200×630. +server.ts draws it as a PNG. -->
<svelte:options css="injected" />

<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import StateGlyph from '#lib/components/StateGlyph.svelte';
	import type { Site } from '#lib/domain/site.ts';
	import { siteTitle } from '#lib/meta.ts';

	let { verdicts }: Pick<Site, 'verdicts'> = $props();

	const sides = $derived([
		{ name: 'Programs', icon: 'program', ...verdicts.program },
		{ name: 'Terminals', icon: 'terminal', ...verdicts.terminal }
	] as const);

	const percent = (count: number, total: number) => `${total === 0 ? 0 : (count / total) * 100}%`;
</script>

<div class="card">
	<div class="title">{siteTitle}</div>
	<div class="sides">
		{#each sides as side (side.name)}
			<div class="side">
				<div class="label"><Icon name={side.icon} size={24.3} />{side.name}:</div>
				<div class="word">{side.verdict}</div>
				<div class="meter">
					<div
						class="field"
						style:--done={percent(side.done, side.featured)}
						style:--working={percent(side.done + side.working, side.featured)}
					></div>
				</div>
				<div class="counts">
					<div class="count">
						<StateGlyph state="done" size={21} />{side.done} of {side.featured} done
					</div>
					<div class="count">
						<StateGlyph state="working" size={21} spin={false} />{side.working} working
					</div>
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	/* stylelint-disable declaration-property-unit-allowed-list, unit-disallowed-list, scale-unlimited/declaration-strict-value
	   -- the card is drawn larger than any site breakpoint, so its sizes aren't tokens */
	.card {
		position: relative;
		inline-size: 100%;
		block-size: 100%;
		font-family: Inter, sans-serif;
		background: var(--page-background);
	}

	.title {
		position: absolute;
		inset-block-start: 142px;
		inset-inline-start: 60px;
		font-size: 76px;
		line-height: 1.05;
		color: var(--heading-text);
		letter-spacing: -1.9px;
	}

	.sides {
		position: absolute;
		inset-block-start: 284px;
		inset-inline-start: 64px;
		display: flex;
		gap: 24px;
	}

	.side {
		display: flex;
		flex-direction: column;
		inline-size: 524px;
	}

	.label {
		display: flex;
		gap: 10.8px;
		align-items: center;
		font-size: 27px;
		line-height: 35.1px;
		color: var(--verdict-label);
		letter-spacing: -0.3px;
	}

	.label :global(svg) {
		color: var(--content-icon);
	}

	.word {
		margin-block: 5.4px 18px;
		font-size: 37.8px;
		line-height: 43.47px;
		color: var(--verdict-word);
		letter-spacing: -0.56px;
	}

	.meter {
		block-size: 12px;
		overflow: hidden;
		background: var(--meter-track);
		border-radius: var(--meter-radius);
	}

	/* Solid for done, faded for working and hidden after. The lime end is on the left. */
	.field {
		--ghost: color-mix(in srgb, currentcolor calc(var(--meter-ghost-opacity) * 1%), transparent);

		block-size: 100%;
		background-image: linear-gradient(270deg, var(--meter-field));
		mask-image: linear-gradient(
			90deg,
			currentcolor var(--done),
			var(--ghost) var(--done) var(--working),
			transparent var(--working)
		);
	}

	.counts {
		display: flex;
		gap: 36.75px;
		margin-block-start: 18px;
	}

	.count {
		display: flex;
		gap: 8.75px;
		align-items: center;
		font-size: 21px;
		line-height: 28px;
		color: var(--meter-count);
	}

	/* The image doesn't get StateGlyph's own styles. Takumi matches selectors inside an SVG on their
	   own, so the dots' rule can't start outside it. */
	:global(.state-glyph) {
		color: var(--glyph-color);
	}

	:global(.dot:nth-child(n + 4)) {
		opacity: calc(var(--state-glyph-icon-opacity) / 100);
	}
</style>
