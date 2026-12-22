const openDelay = 200;
const closeDelay = 150;

/**
 * Opens a moment after the pointer stops moving over the chip. Closes a moment after it leaves, so
 * it can cross the gap between chip and popover. When another popover is open, this one replaces
 * it at once, with no fade either way.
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
			const shown = document.querySelector(':popover-open');
			later(shown ? 0 : openDelay, () => {
				popover.showPopover();
				if (shown && shown !== popover)
					for (const fade of [...popover.getAnimations(), ...shown.getAnimations()]) fade.finish();
			});
		},
		leave: (event: PointerEvent) => {
			if (event.pointerType !== 'mouse') return;
			later(closeDelay, () => {
				popover.hidePopover();
			});
		}
	};
};
