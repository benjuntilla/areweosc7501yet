<script lang="ts">
	let { note }: { note: string } = $props();

	// Splits "See [kitty](/#kitty)." into its text, then a label and an address per link.
	const parts = $derived(note.split(/\[([^\]]+)\]\((https:\/\/[^\s)]+|\/#[\w-]+)\)/u));
</script>

Note: {#each parts as part, i (i)}{#if i % 3 === 0}{part}{:else if i % 3 === 1}<a
			href={parts[i + 1]}
		>
			{part}
		</a>{/if}{/each}
