<script lang="ts">
	import type { State } from '#lib/domain/schema.ts';
	import { stateShapes, workingDots } from '#lib/glyphs.ts';

	interface Props {
		state: State;
		size?: number;
		spin?: boolean;
		class?: string;
	}

	let { state, size = 14, spin = true, class: className = '' }: Props = $props();
</script>

<svg
	class={['state-glyph', className, { spin }]}
	style:--glyph-color="var(--status-{state})"
	width={size}
	height={size}
	viewBox="0 0 14 14"
	fill="none"
	aria-hidden="true"
	focusable="false"
>
	{#if state === 'working'}
		{#each workingDots as dot (dot.step)}
			<path
				class={['dot', { lit: dot.lit }]}
				style:--i={dot.step}
				d={dot.path}
				fill="currentColor"
			/>
		{/each}
	{:else}
		{@const shape = stateShapes[state]}
		{#each shape.paths as path (path)}
			{#if 'strokeWidth' in shape}
				<path
					d={path}
					stroke="currentColor"
					stroke-width={shape.strokeWidth}
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			{:else}
				<path d={path} fill="currentColor" />
			{/if}
		{/each}
	{/if}
</svg>

<style>
	.state-glyph {
		color: var(--glyph-color);
	}

	.dot {
		opacity: calc(var(--state-glyph-icon-opacity) / 100);
	}

	.dot.lit {
		opacity: 1;
	}

	@media (prefers-reduced-motion: no-preference) {
		.spin .dot {
			animation: spin var(--motion-working-spin-duration) ease-in-out infinite;
			animation-delay: calc(
				var(--i) * var(--motion-working-spin-stagger) - var(--motion-working-spin-duration)
			);
		}
	}

	/* Each dot brightens for half the loop and dims for the other half, so about three dots are lit. */
	@keyframes spin {
		0%,
		100% {
			opacity: calc(var(--state-glyph-icon-opacity) / 100);
		}

		50% {
			opacity: 1;
		}
	}
</style>
