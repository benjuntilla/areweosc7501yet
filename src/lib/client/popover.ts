const openDelay = 200;
const closeDelay = 150;

/** Whether the address links to this popover's chip, after a click on the chip or a link to it. */
const isPinned = (popover: Element) => popover.id === `popover-${location.hash.slice(1)}`;

/**
 * Opens a moment after the pointer stops moving over the chip. Closes a moment after it leaves, so
 * it can cross the gap between chip and popover. When another popover is open, this one replaces
 * it at once, with no fade either way. A pinned popover stays open, and no other opens over it.
 */
export const hoverIntent = (popover: HTMLElement) => {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const later = (ms: number, f: () => void) => {
		clearTimeout(timer);
		timer = setTimeout(f, ms);
	};
	return {
		enter: (event: PointerEvent) => {
			if (event.pointerType !== 'mouse') return;
			later(document.querySelector(':popover-open') ? 0 : openDelay, () => {
				const shown = document.querySelector(':popover-open');
				if (shown && shown !== popover && isPinned(shown)) return;
				popover.showPopover();
				if (shown && shown !== popover)
					for (const fade of [...popover.getAnimations(), ...shown.getAnimations()]) fade.finish();
			});
		},
		leave: (event: PointerEvent) => {
			if (event.pointerType !== 'mouse') return;
			later(closeDelay, () => {
				if (!isPinned(popover)) popover.hidePopover();
			});
		}
	};
};
