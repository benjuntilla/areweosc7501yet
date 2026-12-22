<script lang="ts">
	import { replaceState } from '$app/navigation';
	import type { CategoryView } from '#lib/domain/overview.ts';
	import { tick } from 'svelte';
	import Chip from './Chip.svelte';

	interface Props {
		category: CategoryView;
		/** Unfolded by a deep link, such as /#kitty or /#coding-agents-all. */
		expanded?: boolean;
		highlight?: string | undefined;
	}

	let { category, expanded = $bindable(false), highlight }: Props = $props();

	let details: HTMLDetailsElement | undefined = $state();
	let closing = $state(false);
	let clicks = 0;

	// The URL can be shared.
	const onclick = async (event: MouseEvent) => {
		event.preventDefault();
		const click = ++clicks;
		expanded = !expanded;
		closing = !expanded;
		const url = new URL(location.href);
		url.hash = expanded ? `${category.id}-all` : '';
		replaceState(url, {});
		await tick();
		// Closing hides the rows at once in Safari, so stay open until they have folded.
		const running = details?.getAnimations({ subtree: true }) ?? [];
		const folds = running.filter((animation) => animation instanceof CSSTransition);
		await Promise.allSettled(
			folds.map(async (fold) => {
				await fold.finished;
			})
		);
		if (click === clicks) closing = false;
	};

	// The browser unfolds the rows itself when find in page has a match there. Safari doesn't scroll
	// to the match, so bring the top of the rows into view.
	const ontoggle = () => {
		if (!details?.open || expanded) return;
		expanded = true;
		details.querySelector('.tail')?.scrollIntoView();
	};

	// The reader or the browser can unfold the rows before the page's script runs. Keep them so.
	const sync = (node: HTMLDetailsElement) => {
		if (node.open) expanded = true;
		$effect(() => {
			node.open = expanded || closing;
		});
	};
</script>

<section class="category" id={category.id} aria-labelledby="{category.id}-head">
	<h4 class="type-h3" id="{category.id}-head">{category.name}</h4>
	<div class="chips">
		<ul class="list">
			{#each category.featured as chip (chip.slug)}
				<Chip {chip} highlight={highlight === chip.slug} />
			{/each}
		</ul>
		{#if category.more.length > 0}
			<details
				bind:this={details}
				class={{ closing: closing && !expanded }}
				{ontoggle}
				{@attach sync}
			>
				<summary class="more-chip type-caption" {onclick}>
					<span class="when-folded">+ {category.more.length} more</span>
					<span class="when-open">Show fewer</span>
				</summary>
				<div class="tail">
					<p class="more-label type-caption">More projects</p>
					<ul class="list">
						{#each category.more as chip (chip.slug)}
							<Chip {chip} highlight={highlight === chip.slug} />
						{/each}
					</ul>
				</div>
			</details>
		{/if}
	</div>
</section>

<style>
	.category {
		display: flex;
		flex-direction: column;
		gap: var(--heading-category-gap);
	}

	/*
	 * The chips and the toggle flow like words, so the rows can open below the toggle's line. The
	 * zero font size drops the space in the markup between them.
	 */
	.chips {
		margin-block-start: calc(var(--chip-list-row-gap) * -1);
		margin-inline-end: calc(var(--chip-list-gap) * -1);
		font-size: 0;
	}

	.chips > .list,
	details {
		display: inline;
	}

	.chips > .list > :global(li),
	.more-chip {
		display: inline-block;
		max-inline-size: 100%;
		margin-block-start: var(--chip-list-row-gap);
		margin-inline-end: var(--chip-list-gap);
		vertical-align: middle;
	}

	details::details-content {
		display: grid;
		grid-template-rows: 0fr;
		margin-inline-end: var(--chip-list-gap);
		transition: grid-template-rows var(--motion-toc-unfold-duration) var(--motion-ease-fold);
	}

	details[open]:not(.closing)::details-content {
		grid-template-rows: 1fr;
		transition-timing-function: var(--motion-ease-unfold);
	}

	/* Safari's find skips text in a clipped box with no height, so the clip goes once it's folded. */
	.tail {
		min-block-size: 0;
		padding-inline: var(--focus-ring-stroke-width);
		margin-inline: calc(var(--focus-ring-stroke-width) * -1);
		overflow: visible;
	}

	[open] > .tail {
		overflow: clip;
	}

	.tail > .list {
		display: flex;
		flex-wrap: wrap;
		gap: var(--chip-list-row-gap) var(--chip-list-gap);
		align-items: center;
		padding-block-end: var(--focus-ring-stroke-width);
		margin-block-end: calc(var(--focus-ring-stroke-width) * -1);
	}

	.tail > * {
		opacity: 0;
		translate: 0 var(--motion-rail-label-distance);
		transition: var(--transition-lift-out);
	}

	[open]:not(.closing) > .tail > * {
		opacity: 1;
		translate: 0 0;
		transition: var(--transition-lift-in);
	}

	.more-label {
		padding-block: calc(var(--chip-list-row-gap) + var(--chip-list-label-gap))
			var(--chip-list-row-gap);
		color: var(--content-text-muted);
	}

	.more-chip {
		padding-block: var(--more-chip-padding-y);
		padding-inline: var(--more-chip-padding-x);
		color: var(--chip-label-muted);
		cursor: pointer;
		background: var(--chip-background);
		border-radius: var(--more-chip-radius);
		transition: background-color var(--motion-state-duration) var(--motion-ease-state);
	}

	[open]:not(.closing) .when-folded,
	details:is(:not([open]), .closing) .when-open {
		display: none;
	}

	.more-chip:hover {
		background: var(--more-chip-background-hover);
	}

	.more-chip:active {
		background: var(--more-chip-background-pressed);
	}

	@media (prefers-reduced-motion: reduce) {
		details::details-content {
			transition: none;
		}

		.tail > *,
		[open]:not(.closing) > .tail > * {
			translate: 0 0;
			transition: opacity var(--motion-state-duration) ease-out;
		}
	}
</style>
