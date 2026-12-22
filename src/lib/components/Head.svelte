<script lang="ts">
	import { page } from '$app/state';
	import { siteTitle, siteUrl } from '#lib/meta.ts';

	let { title, description }: { title?: string; description: string } = $props();

	const url = $derived(new URL(page.url.pathname, siteUrl).href);
	const fullTitle = $derived(title === undefined ? siteTitle : `${title} · ${siteTitle}`);
	// In search results, the home page's name alone doesn't say what is on it.
	const searchTitle = $derived(
		title === undefined ? `${siteTitle} Terminals and programs that support it` : fullTitle
	);
</script>

<svelte:head>
	<title>{searchTitle}</title>
	<link rel="canonical" href={url} />
	<meta name="description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={url} />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
</svelte:head>
