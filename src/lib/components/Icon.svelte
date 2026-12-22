<script lang="ts">
	import { type IconName, icons } from '#lib/glyphs.ts';

	interface Props {
		name: IconName;
		size?: number;
		class?: string;
	}

	let { name, size = 14, class: className = '' }: Props = $props();
	const icon = $derived(icons[name]);
</script>

<svg
	class={className}
	width={size}
	height={size}
	viewBox="0 0 14 14"
	fill="none"
	stroke="currentColor"
	stroke-width={icon.strokeWidth}
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	focusable="false"
>
	{#each icon.paths as path (path)}
		<path d={path} />
	{/each}
</svg>
