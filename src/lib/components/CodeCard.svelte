<script lang="ts">
	import { onMount } from 'svelte';
	import Icon from './Icon.svelte';

	interface Props {
		/** What the snippet is: a file path or the shell it runs in. */
		label: string;
		code: string;
		/** The snippet highlighted at build, from highlight.ts. */
		html: string;
	}

	let { label, code, html }: Props = $props();

	// The button needs the clipboard API, so it shows only once the page has scripts.
	let scripted = $state(false);
	let result: 'copied' | 'failed' | undefined = $state();
	onMount(() => {
		scripted = true;
	});

	// Only the latest click sets and clears the feedback.
	let clicks = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;
	const copy = async () => {
		clicks += 1;
		const click = clicks;
		clearTimeout(timer);
		// The status empties first, so screen readers announce a repeated result again.
		result = undefined;
		const copied = await navigator.clipboard?.writeText(code).then(
			() => true,
			() => false
		);
		if (click !== clicks) return;
		result = copied ? 'copied' : 'failed';
		timer = setTimeout(() => (result = undefined), 1500);
	};
</script>

<figure class="card">
	<figcaption class="head">
		<span class="label">{label}</span>
		<button class="copy" type="button" hidden={!scripted} aria-label="Copy code" onclick={copy}>
			<Icon name={result === 'copied' ? 'check' : result === 'failed' ? 'close' : 'copy'} />
		</button>
	</figcaption>
	{@html html}
	<span class="visually-hidden" role="status">
		{result === 'copied' ? 'Copied' : result === 'failed' ? 'Copy failed' : ''}
	</span>
</figure>

<style>
	.card {
		overflow: hidden;
		background: var(--card-background);
		border-radius: var(--card-radius);
		box-shadow: var(--card-shadow);
	}

	.head {
		display: flex;
		gap: var(--code-block-head-gap);
		align-items: center;
		padding-block: var(--code-block-head-padding-y);
		padding-inline: var(--code-block-padding-x) var(--code-block-head-padding-right);
		border-block-end: var(--content-divider-width) solid var(--content-divider);
	}

	.label,
	.card :global(pre) {
		font-family: var(--type-family-mono), ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
		font-size: var(--type-code-size);
		line-height: var(--type-code-line-height);
		letter-spacing: var(--type-code-tracking);
	}

	.label {
		flex: 1;
		min-inline-size: 0;
		color: var(--content-text-muted);
	}

	.copy {
		display: grid;
		place-items: center;
		padding: var(--code-block-button-padding);
		margin: calc(var(--code-block-button-padding) * -1);
		color: var(--content-icon);
		border-radius: var(--code-block-button-radius);
		transition: color var(--motion-state-duration) var(--motion-ease-state);
	}

	.copy[hidden] {
		display: none;
	}

	.copy:hover {
		color: var(--content-icon-strong);
	}

	/* Code never wraps: long lines scroll sideways inside the card. */
	.card :global(pre) {
		padding-block: var(--code-block-padding-top) var(--code-block-padding-bottom);
		padding-inline: var(--code-block-padding-x);
		margin: 0;
		overflow-x: auto;
		white-space: pre;
	}
</style>
