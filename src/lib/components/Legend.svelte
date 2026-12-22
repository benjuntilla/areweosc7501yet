<script lang="ts">
	import type { State } from '#lib/domain/schema.ts';
	import StateGlyph from './StateGlyph.svelte';

	const legend: ReadonlyArray<readonly [State, string]> = [
		['done', 'shipped in a stable release'],
		['working', 'merged & waiting for release, or PR open'],
		['blocked', 'attempt stopped, may resume'],
		['idle', 'nothing yet'],
		['error', 'declined by maintainer']
	];
</script>

<div class="legend">
	<dl class="type-small">
		{#each legend as [state, meaning] (state)}
			<div>
				<dt><StateGlyph {state} />{state}</dt>
				<dd>{meaning}</dd>
			</div>
		{/each}
	</dl>
	<p class="type-small">
		Learn more about each state <a href="/methodology">
			here<span class="visually-hidden">: Methodology</span>
		</a>.
	</p>
</div>

<style>
	.legend {
		display: flex;
		flex-direction: column;
		gap: var(--legend-learn-gap);
	}

	dl {
		display: flex;
		flex-wrap: wrap;
		gap: var(--legend-item-gap) var(--legend-gap);
	}

	/* A meaning that doesn't fit beside its state goes below it, in line with the state's name. */
	dl div {
		--indent: calc(var(--icon-size-sm) + var(--legend-item-gap));

		display: flex;
		flex-wrap: wrap;
		column-gap: var(--legend-item-gap);
		align-items: center;
		padding-inline-start: var(--indent);
	}

	dt {
		display: flex;
		gap: var(--legend-item-gap);
		align-items: center;
		margin-inline-start: calc(var(--indent) * -1);
		color: var(--legend-state-name);
	}

	dd,
	p {
		color: var(--legend-description);
	}

	a {
		color: var(--content-text-strong);
	}
</style>
