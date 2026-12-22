<script lang="ts">
	import type { Side } from '#lib/domain/overview.ts';
	import { siteTitle } from '#lib/meta.ts';
	import Head from './Head.svelte';
	import { roleIcons } from './role-icons.ts';
	import Meter from './Meter.svelte';

	interface Props {
		sides: ReadonlyArray<Side>;
		element?: HTMLElement | undefined;
	}

	let { sides, element = $bindable() }: Props = $props();
</script>

<Head
	description="Look up OSC 7501 (Program Status Protocol) support in Ghostty, kitty, tmux, Claude Code, Codex CLI, and other terminals, coding agents, and CLI tools."
/>

<section class="question" aria-labelledby="title" bind:this={element}>
	<h1 class="type-h1" id="title">{siteTitle}</h1>
	<dl class="verdicts">
		{#each sides as side (side.id)}
			{@const RoleIcon = roleIcons[side.role]}
			<div class="verdict" id="verdict-{side.id}">
				<dt class="type-lead"><RoleIcon />{side.name}:</dt>
				<dd class="type-verdict">{side.verdict}</dd>
				<dd><Meter {side} /></dd>
			</div>
		{/each}
	</dl>
</section>

<style>
	.question {
		display: flex;
		flex-direction: column;
		gap: var(--layout-title-gap);
	}

	.verdicts {
		display: flex;
		flex-direction: column;
		gap: var(--verdict-list-gap);
	}

	.verdict {
		display: flex;
		flex-direction: column;
	}

	dt {
		display: flex;
		gap: var(--verdict-label-gap);
		align-items: center;
		color: var(--verdict-label);
	}

	dt :global(svg) {
		inline-size: var(--icon-size-lg);
		block-size: var(--icon-size-lg);
		color: var(--content-icon);
	}

	.type-verdict {
		margin-block: var(--verdict-gap) var(--verdict-meter-gap);
		color: var(--verdict-word);
	}
</style>
