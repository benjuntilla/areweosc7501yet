<script lang="ts">
	import type { RoleView } from '#lib/domain/overview.ts';
	import Category from './Category.svelte';
	import { roleIcons } from './role-icons.ts';

	interface Props {
		role: RoleView;
		expanded: Record<string, boolean>;
		highlight: string | undefined;
	}

	let { role, expanded = $bindable(), highlight }: Props = $props();

	const RoleIcon = $derived(roleIcons[role.role]);
</script>

<section class="role" id={role.id} aria-labelledby="{role.id}-head">
	<h3 class="type-h2" id="{role.id}-head"><RoleIcon />{role.name}</h3>
	{#each role.categories as category (category.id)}
		<Category
			{category}
			bind:expanded={() => expanded[category.id] ?? false, (v) => (expanded[category.id] = v)}
			{highlight}
		/>
	{/each}
</section>

<style>
	.role {
		display: flex;
		flex-direction: column;
		gap: var(--role-gap);
	}

	h3 {
		display: flex;
		gap: var(--heading-icon-gap);
		align-items: baseline;
	}

	h3 :global(svg) {
		align-self: center;
		inline-size: var(--icon-size-md);
		block-size: var(--icon-size-md);
		color: var(--heading-icon);
	}
</style>
