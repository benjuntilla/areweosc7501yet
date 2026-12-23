<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import Chip from '#lib/components/Chip.svelte';
	import Head from '#lib/components/Head.svelte';
	import StateGlyph from '#lib/components/StateGlyph.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const project = $derived(data.project);
	const question = $derived(`Does ${project.name} support OSC 7501?`);

	// A link to /projects/kitty#ghostty opens Ghostty's popover.
	afterNavigate(() => {
		const id = `popover-${decodeURIComponent(page.url.hash.slice(1))}`;
		document.querySelector<HTMLElement>(`#${CSS.escape(id)}`)?.showPopover();
	});
</script>

<Head
	title="{project.name} OSC 7501 support"
	description="{question} {project.answer} {project.detail} See its sources and history."
/>

<article class="page">
	<div class="page-head">
		<h1 class="type-h1">{question}</h1>
		<p>
			<strong class="state-inline"><StateGlyph state={project.state} />{project.answer}</strong>
			{#if project.source && project.detail}
				<a href={project.source}>{project.detail}</a>
			{:else}
				{project.detail}
			{/if}
		</p>
		{#if project.note}
			<p>Note: {@html project.note}</p>
		{/if}
		<p>
			OSC 7501, the Program Status Protocol, lets programs tell your terminal whether they’re
			working, waiting on you, done, or failed.
			{#if project.state === 'done' && project.direct}
				{#if project.role === 'program'}
					To see reports from {project.name}, you also need
					<a href="/#terminals">a terminal that supports it</a>.
				{:else}
					To check your version, <a href="/test">test your terminal</a>.
				{/if}
			{/if}
			For more about {project.name}, see its
			<a href={project.url}>{project.urlLabel === 'GitHub' ? 'GitHub' : 'website'}</a>.
		</p>
	</div>

	{#if project.history.length > 0}
		<section aria-labelledby="history">
			<h2 class="type-h2" id="history">History</h2>
			<table class="type-small">
				<thead>
					<tr>
						<th scope="col">Date</th>
						<th scope="col">State</th>
						<th scope="col">Source</th>
					</tr>
				</thead>
				<tbody>
					{#each project.history as row, i (i)}
						<tr>
							<td class="date"><time datetime={row.day}>{row.date}</time></td>
							<td><span class="state"><StateGlyph state={row.state} />{row.state}</span></td>
							<td class="source"><a href={row.source}>{row.sourceLabel}</a></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</section>
	{/if}

	{#if project.others.length > 0}
		<section aria-labelledby="others">
			<h2 class="type-h2" id="others">
				Other <a href="/#{project.category.id}">{project.category.name}</a>
			</h2>
			<ul class="others">
				{#each project.others as chip (chip.slug)}
					<Chip {chip} />
				{/each}
			</ul>
		</section>
	{/if}
</article>

<style>
	.state {
		display: flex;
		gap: var(--table-cell-gap);
		align-items: center;
	}

	strong {
		margin-inline-start: 0;
		font-weight: var(--type-weight-medium);
		color: var(--content-text-strong);
	}

	.date {
		color: var(--content-text-muted);
		white-space: nowrap;
	}

	.source {
		overflow-wrap: anywhere;
	}

	.others {
		display: flex;
		flex-wrap: wrap;
		gap: var(--chip-list-row-gap) var(--chip-list-gap);
		align-items: center;
	}

	/* Phones with enlarged text: the source goes below its date and state. */
	@media (width < 20em) {
		tbody tr {
			display: flex;
			flex-wrap: wrap;
			gap: var(--change-row-line-gap) var(--table-cell-padding-x);
			padding-block: var(--table-cell-padding-y);
			padding-inline: var(--table-cell-padding-x);
		}

		tbody tr:first-child {
			border: 0;
		}

		td {
			padding: 0;
		}

		.source {
			flex-basis: 100%;
		}

		/* Screen readers still read the headers. Their width is limited so they can't make the page scroll sideways. */
		thead {
			position: absolute;
			inline-size: var(--visually-hidden-size);
			overflow: hidden;
			clip-path: inset(50%);
		}
	}
</style>
