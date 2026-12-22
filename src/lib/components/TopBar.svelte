<script lang="ts">
	import Menu from '@lucide/svelte/icons/menu';
	import Search from '@lucide/svelte/icons/search';
	import X from '@lucide/svelte/icons/x';
	import { cover } from '#lib/client/cover.svelte.ts';
	import { loadSearch, searchKeys } from '#lib/client/search.ts';
	import type { Side } from '#lib/domain/overview.ts';
	import Logo from './Logo.svelte';
	import Nav from './Nav.svelte';
	import ThemeToggle from './ThemeToggle.svelte';

	interface Props {
		sides: ReadonlyArray<Side>;
		current?: string | undefined;
		onsearch: (trigger: HTMLElement) => void;
	}

	let { sides, current, onsearch }: Props = $props();

	let sheet: HTMLDialogElement | undefined = $state();
	let menuOpen = $state(false);

	// Invoker commands open and close the menu without JavaScript. These handlers do the same in
	// browsers without them (Safari before 26.2); the command then finds the menu already in that state.
	const openMenu = () => sheet?.showModal();
	const closeMenu = () => sheet?.close();

	let bar: HTMLElement;
	// At the top of the page, the bar is in its own place. Once out of sight, it waits above the
	// window. Scrolling up slides it in, and scrolling down slides it out.
	let place: 'own' | 'waiting' | 'in' | 'out' = $state('own');
	let lastY = 0;
	let lastPageHeight = 0;

	// In its own place, the bar has scrolled off the window or the overview's content covers it.
	const outOfSight = () => {
		const { bottom } = bar.getBoundingClientRect();
		return bottom <= 0 || bottom > cover.edge;
	};

	const onscroll = () => {
		// iOS bounces past the end of the page, and the bounce back is not a scroll up. The end can be
		// up to a pixel short of this, as scrollHeight is a whole number.
		const pageHeight = document.documentElement.scrollHeight;
		const end = pageHeight - innerHeight - 1;
		const y = Math.min(scrollY, end);
		// When the page grows or shrinks, the browser moves it by itself, and the bar holds still.
		const moved = pageHeight === lastPageHeight ? y - lastY : 0;
		// From 1,100 px the bar does not show at all.
		if (y <= 0 || bar.offsetHeight === 0) place = 'own';
		else if (place === 'own' && outOfSight()) place = 'waiting';
		// A taller window also pulls the page up when it is at its end.
		if (place !== 'own' && moved < 0 && y < end) place = 'in';
		else if (place === 'in' && moved > 0) place = 'out';
		lastY = y;
		lastPageHeight = pageHeight;
	};
</script>

<svelte:window {onscroll} />

<header
	id="top-bar"
	class={['place-' + place, { stays: cover.stays !== undefined }]}
	style:--fade={cover.fade}
	bind:this={bar}
>
	<div class="top-bar">
		<Logo size={36} />
		<span class="spacer"></span>
		<button
			class="button search-button"
			type="button"
			aria-label="Search"
			aria-haspopup="dialog"
			aria-keyshortcuts={searchKeys}
			onpointerenter={loadSearch}
			onfocus={loadSearch}
			onclick={(event) => onsearch(event.currentTarget)}
		>
			<Search />
		</button>
		<button
			class="button menu-button"
			type="button"
			aria-label="Menu"
			aria-expanded={menuOpen}
			aria-haspopup="dialog"
			commandfor="menu"
			command="show-modal"
			onclick={openMenu}
		>
			<Menu />
		</button>
	</div>
</header>

<dialog
	id="menu"
	class="sheet"
	bind:this={sheet}
	aria-label="Menu"
	ontoggle={(event) => (menuOpen = event.newState === 'open')}
>
	<div class="top-bar">
		<Logo size={36} onnavigate={closeMenu} />
		<span class="spacer"></span>
		<button
			class="button"
			type="button"
			aria-label="Close menu"
			commandfor="menu"
			command="close"
			onclick={closeMenu}
		>
			<X />
		</button>
	</div>
	<Nav {sides} {current} autofocus onnavigate={closeMenu} />
	<ThemeToggle />
</dialog>

<style>
	.top-bar {
		display: flex;
		gap: var(--top-bar-gap);
		align-items: center;
	}

	@media (width >= 68.75em) {
		header {
			display: none;
		}
	}

	/* A link or focus that scrolls up brings the bar back, so what it scrolls to lands below it. */
	@media (width < 68.75em) {
		:global(:root) {
			scroll-padding-block-start: calc(var(--layout-page-padding-top) * 2 + var(--top-bar-height));
		}
	}

	/* On the overview, the bar stays put and fades with the top. */
	.stays {
		position: sticky;
		inset-block-start: var(--layout-page-padding-top);
		opacity: var(--fade);
	}

	/* Out of its own place, or holding keyboard focus, the bar is fixed to the top of the window above
	   the content, on a strip of the page's paper. Its place in the page stays empty. */
	header:is(:not(.place-own), :has(:global(:focus-visible))) {
		position: static;
		block-size: var(--top-bar-height);
		opacity: 1;
	}

	header:is(:not(.place-own), :has(:global(:focus-visible))) > .top-bar {
		position: fixed;
		inset-block: 0 auto;
		inset-inline: 0;
		z-index: 1;
		padding-block: var(--layout-page-padding-top);
		padding-inline: var(--layout-page-padding-x);
		background: var(--page-background);
	}

	header:is(.place-waiting, .place-out):not(:has(:global(:focus-visible))) > .top-bar {
		translate: 0 -100%;
	}

	@media (prefers-reduced-motion: no-preference) {
		header:is(.place-in, .place-out) > .top-bar {
			transition: translate var(--motion-top-bar-slide-duration) var(--motion-ease-unfold);
		}
	}

	.spacer {
		flex: 1;
	}

	:global(html:not(.js)) .search-button {
		display: none;
	}

	/* A 36 px circle with a 44 px hit area. */
	.button {
		position: relative;
		display: grid;
		place-items: center;
		padding: var(--top-bar-button-padding);
		color: var(--top-bar-icon-strong);
		background: var(--top-bar-button-background);
		border-radius: var(--top-bar-button-radius);
		box-shadow: var(--top-bar-button-shadow);
	}

	.button::before {
		position: absolute;
		inset: calc(var(--top-bar-button-hit-outset) * -1);
		content: '';
	}

	.sheet {
		inline-size: 100%;
		max-inline-size: none;
		block-size: 100%;
		max-block-size: none;
		padding-block: var(--layout-page-padding-top) var(--menu-padding-bottom);
		padding-inline: var(--layout-page-padding-x);
		margin: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		color: inherit;
		background: var(--page-background);
		border: 0;
	}

	.sheet[open] {
		display: flex;
		flex-direction: column;
		gap: var(--menu-gap);
	}

	.sheet :global(.item) {
		padding-block: var(--menu-item-padding-y);
		padding-inline: var(--menu-item-padding-x);
		font-size: var(--type-body-size);
		line-height: var(--type-body-line-height);
		border-radius: var(--menu-item-radius);
	}

	.sheet :global(.nav),
	.sheet :global(.nav > ul > li),
	.sheet :global(.item) {
		inline-size: 100%;
	}

	.sheet :global(.item[aria-current='page']) {
		background: var(--chip-background);
	}

	.sheet :global(.group) {
		padding-block: var(--menu-group-padding-top) var(--menu-group-padding-bottom);
		padding-inline: var(--menu-item-padding-x) 0;
	}
</style>
