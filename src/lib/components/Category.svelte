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

	let toggle: HTMLElement | undefined = $state();
	let tail: HTMLDivElement | undefined = $state();
	let folded = $state(false);
	let closing = $state(false);
	let clicks = 0;
	let foldShift = $state(0);

	// The URL can be shared. Unfolding from the keyboard moves focus to the first revealed chip,
	// which comes before the toggle in tab order. Otherwise the toggle keeps focus and stays in view.
	const onclick = async (event: MouseEvent) => {
		event.preventDefault();
		const click = ++clicks;
		const tailTop = tail?.offsetTop ?? 0;
		expanded = !expanded;
		folded = closing = !expanded;
		const url = new URL(location.href);
		url.hash = expanded ? `${category.id}-all` : '';
		replaceState(url, {});
		await tick();
		// When "+ N more" wraps onto a row of its own, it pushes the folding rows down by that row.
		// Shift them back, so they fade out where they were.
		if (!expanded && tail) foldShift = tailTop - tail.offsetTop;
		if (expanded && toggle?.matches(':focus-visible')) tail?.querySelector('button')?.focus();
		else toggle?.scrollIntoView({ block: 'nearest' });
		// Closing hides the rows at once in Safari, so stay open until they have folded.
		const running = tail?.parentElement?.getAnimations({ subtree: true }) ?? [];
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
	const ontoggle = (event: Event & { currentTarget: HTMLDetailsElement }) => {
		if (!event.currentTarget.open || expanded) return;
		expanded = true;
		tail?.scrollIntoView();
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
				class:folded={folded && !expanded}
				open={expanded || closing}
				{ontoggle}
				style:--fold-shift="{foldShift}px"
			>
				<summary bind:this={toggle} class="more-chip type-small" {onclick}>
					<span class="when-folded">+ {category.more.length} more</span>
					<span class="when-open">Show fewer</span>
				</summary>
				<div bind:this={tail} class="tail">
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

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--chip-list-row-gap) var(--chip-list-gap);
		align-items: center;
		transition: margin-block-end var(--motion-toc-unfold-duration) var(--motion-ease-fold);
	}

	/* The folded rows still start a flex line of their own, so take back the row gap above it. */
	.chips:has(> details:is(:not([open]), .folded)) {
		margin-block-end: calc(var(--chip-list-row-gap) * -1);
	}

	.list {
		display: contents;
	}

	/* The toggle and the rows lay out among the chips. */
	details {
		display: contents;
	}

	details::details-content {
		display: grid;
		flex-basis: 100%;
		grid-template-rows: 0fr;
		order: 2;
		translate: 0 var(--fold-shift);
		transition: grid-template-rows var(--motion-toc-unfold-duration) var(--motion-ease-fold);
	}

	details[open]:not(.folded)::details-content {
		grid-template-rows: 1fr;
		translate: 0 0;
		transition-timing-function: var(--motion-ease-unfold);
	}

	/* Safari's find skips text in a clipped box with no height, so the clip goes once it's folded. */
	.tail {
		display: flex;
		flex-wrap: wrap;
		gap: var(--chip-list-row-gap) var(--chip-list-gap);
		align-items: center;
		min-block-size: 0;
		padding: var(--focus-ring-stroke-width);
		margin: calc(var(--focus-ring-stroke-width) * -1);
		overflow: visible;
	}

	[open] .tail {
		overflow: clip;
	}

	.tail > * {
		opacity: 0;
		translate: 0 var(--motion-rail-label-distance);
		transition: var(--transition-lift-out);
	}

	[open]:not(.folded) .tail > * {
		opacity: 1;
		translate: 0 0;
		transition: var(--transition-lift-in);
	}

	.more-label {
		flex-basis: 100%;
		padding-block-start: var(--chip-list-label-gap);
		color: var(--content-text-muted);
	}

	.more-chip {
		display: block;
		order: 1;
		padding-block: var(--more-chip-padding-y);
		padding-inline: var(--more-chip-padding-x);
		color: var(--chip-label-muted);
		cursor: pointer;
		background: var(--chip-background);
		border-radius: var(--more-chip-radius);
		transition: background-color var(--motion-state-duration) var(--motion-ease-state);
	}

	:where([open]:not(.folded)) > .more-chip {
		order: 3;
	}

	[open]:not(.folded) .when-folded,
	details:is(:not([open]), .folded) .when-open {
		display: none;
	}

	/* After "Show fewer", "+ N more" fades back in while the rows fade out. */
	.folded > .more-chip {
		animation: fade-in var(--motion-state-duration) var(--motion-ease-state)
			var(--motion-state-duration) backwards;
	}

	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}

	.more-chip:hover {
		background: var(--more-chip-background-hover);
	}

	.more-chip:active {
		background: var(--more-chip-background-pressed);
	}

	@media (prefers-reduced-motion: reduce) {
		.chips,
		.tail,
		details::details-content {
			translate: 0 0;
			transition: none;
		}

		.tail > *,
		[open]:not(.folded) .tail > * {
			translate: 0 0;
			transition: opacity var(--motion-state-duration) ease-out;
		}

		.folded > .more-chip {
			animation: none;
		}
	}
</style>
