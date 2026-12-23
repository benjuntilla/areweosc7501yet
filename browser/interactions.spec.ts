import { expect, test } from '@playwright/test';

// SvelteKit hydrates the page after the load event, so a test that needs the page's scripts waits
// for the network to go quiet first.

for (const key of ['Meta+K', 'Control+K', '/']) {
	test(`${key} opens search`, async ({ page }) => {
		await page.goto('/methodology', { waitUntil: 'networkidle' });
		await page.keyboard.press(key);
		await expect(page.getByRole('combobox', { name: 'Find a program' })).toBeFocused();
	});
}

test('choosing a search result opens its popover on the overview', async ({ page }) => {
	await page.goto('/methodology', { waitUntil: 'networkidle' });
	await page.keyboard.press('/');
	await page.getByRole('combobox', { name: 'Find a program' }).fill('kitty');
	await page.getByRole('option', { name: /^kitty/u }).click();
	await expect(page).toHaveURL('/#kitty');
	await expect(page.getByRole('dialog', { name: 'Search' })).toBeHidden();
	await expect(page.getByRole('dialog', { name: 'kitty' })).toBeVisible();
});

test('a deep link unfolds the tail and opens the chip’s popover', async ({ page }) => {
	await page.goto('/#cherry');
	await expect(page.getByRole('button', { name: /^cherry,/u })).toBeInViewport();
	await expect(page.getByRole('dialog', { name: 'cherry' })).toBeVisible();
});

test('a deep link on a project page opens the chip’s popover', async ({ page }) => {
	await page.goto('/projects/kitty#ghostty');
	await expect(page.getByRole('button', { name: /^Ghostty,/u })).toBeInViewport();
	await expect(page.getByRole('dialog', { name: 'Ghostty' })).toBeVisible();
});

test('closing a popover clears its hash, so a link to it opens it again', async ({ page }) => {
	await page.goto('/#kitty', { waitUntil: 'networkidle' });
	const kitty = page.getByRole('dialog', { name: 'kitty' });
	await expect(kitty).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(kitty).toBeHidden();
	await expect(page).toHaveURL('/');
	await page.getByRole('button', { name: /^Ghostty,/u }).click();
	const ghostty = page.getByRole('dialog', { name: 'Ghostty' });
	await ghostty.getByRole('link', { name: 'kitty' }).click();
	await expect(kitty).toBeVisible();
});

test('a chip’s popover opens on keyboard focus and on hover, and Esc closes it', async ({
	page,
	isMobile
}) => {
	test.skip(isMobile, 'Phones open popovers with a tap.');
	await page.goto('/', { waitUntil: 'networkidle' });
	const chip = page.getByRole('button', { name: /^kitty,/u });
	const popover = page.getByRole('dialog', { name: 'kitty' });
	await page.getByRole('button', { name: /^Alacritty,/u }).focus();
	await page.keyboard.press('Shift+Tab');
	await expect(chip).toBeFocused();
	await expect(popover).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(popover).toBeHidden();
	await chip.hover();
	await expect(popover).toBeVisible();
});

test('a click on a chip puts it in the address and keeps its popover open', async ({
	page,
	isMobile
}) => {
	test.skip(isMobile, 'Phones have no pointer to move away.');
	await page.goto('/', { waitUntil: 'networkidle' });
	const kitty = page.getByRole('dialog', { name: 'kitty' });
	await page.getByRole('button', { name: /^kitty,/u }).click();
	await expect(page).toHaveURL('/#kitty');
	await page.getByRole('button', { name: /^Ghostty,/u }).hover();
	// Longer than a hover takes to open or close a popover.
	await page.waitForTimeout(600);
	await expect(kitty).toBeVisible();
	await expect(page.getByRole('dialog', { name: 'Ghostty' })).toBeHidden();
	await page.keyboard.press('Escape');
	await expect(kitty).toBeHidden();
	await expect(page).toHaveURL('/');
});

test('a tap opens a chip’s popover, and a second tap closes it', async ({ page, isMobile }) => {
	test.skip(!isMobile, 'Desktop opens popovers on hover.');
	await page.goto('/', { waitUntil: 'networkidle' });
	const chip = page.getByRole('button', { name: /^kitty,/u });
	const popover = page.getByRole('dialog', { name: 'kitty' });
	await chip.tap();
	await expect(popover).toBeVisible();
	await expect(page).toHaveURL('/#kitty');
	await chip.tap();
	await expect(popover).toBeHidden();
	await expect(page).toHaveURL('/');
});

test('the rail links to each side’s list, from the overview and from another page', async ({
	page,
	isMobile
}) => {
	test.skip(isMobile, 'Phones show meters instead of the rail.');
	await page.goto('/');
	await page.getByRole('link', { name: /^Terminals:/u }).click();
	await expect(page).toHaveURL('/#terminals');
	await expect(page.locator('#terminals')).toBeInViewport();
	await page.goto('/methodology');
	await page.getByRole('link', { name: /^Programs:/u }).click();
	await expect(page).toHaveURL('/#programs');
	await expect(page.locator('#programs')).toBeInViewport();
});

test('a chosen theme applies on the next load before the page’s scripts run', async ({
	page,
	isMobile
}) => {
	test.skip(isMobile, 'The phone menu holds the same toggle.');
	await page.goto('/', { waitUntil: 'networkidle' });
	await page.getByRole('radio', { name: 'Dark' }).click();
	// With the page's scripts blocked, only the inline script in the head can set the theme, and it
	// runs before anything paints.
	await page.route('**/_app/**', (route) => route.abort());
	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
