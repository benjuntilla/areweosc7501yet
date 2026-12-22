<script lang="ts">
	import { applyTheme, choice, readTheme, type Theme, themes } from '#lib/client/theme.svelte.ts';
	import { onMount } from 'svelte';

	const labels: Record<Theme, string> = { auto: 'Auto', light: 'Light', dark: 'Dark' };
	// The sidebar and the phone menu each have a toggle, and each needs a radio group of its own.
	const name = $props.id();

	onMount(() => {
		choice.theme = readTheme();
	});

	const choose = (theme: Theme) => {
		choice.theme = theme;
		applyTheme(theme);
	};
</script>

<div class="theme-toggle type-caption" role="radiogroup" aria-label="Theme">
	{#each themes as theme (theme)}
		<label>
			<input
				type="radio"
				{name}
				value={theme}
				checked={choice.theme === theme}
				onchange={() => choose(theme)}
			/>
			{labels[theme]}
		</label>
	{/each}
</div>

<style>
	.theme-toggle {
		display: inline-flex;
		gap: var(--theme-toggle-gap);
		align-self: flex-start;
		padding: var(--theme-toggle-padding);
		background: var(--theme-toggle-track);
		border-radius: var(--theme-toggle-radius);
	}

	@media (scripting: none) {
		.theme-toggle {
			display: none;
		}
	}

	label {
		position: relative;
		padding-block: var(--theme-toggle-padding);
		padding-inline: var(--theme-toggle-option-padding-x);
		color: var(--theme-toggle-label);
		border-radius: var(--theme-toggle-option-radius);
		transition: var(--transition-state);
	}

	label:hover {
		color: var(--theme-toggle-label-active);
	}

	label:has(:checked) {
		color: var(--theme-toggle-label-active);
		background: var(--theme-toggle-thumb);
		box-shadow: var(--theme-toggle-thumb-shadow);
	}

	/* The radio covers its label unseen, and its focus ring shows around the label. */
	input {
		position: absolute;
		inset: 0;
		margin: 0;
		appearance: none;
		cursor: pointer;
		border-radius: inherit;
	}

	/* High contrast modes drop the thumb's colors and draw this border instead. */
	input:checked {
		border: var(--content-divider-width) solid transparent;
	}
</style>
