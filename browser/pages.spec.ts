import { globSync } from 'node:fs';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = globSync('**/*.html', { cwd: 'build' }).map((file) => {
	const name = file.replace(/\.html$/u, '');
	return { name, path: name === 'index' ? '/' : `/${name}` };
});

for (const { name, path } of pages) {
	for (const colorScheme of ['light', 'dark'] as const) {
		test(`${name} in ${colorScheme}`, async ({ page }) => {
			// Reduced motion stops the logo and the drum from turning, so the screenshots are stable.
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			const response = await page.goto(path);
			expect(response?.ok()).toBe(true);
			// The drum's faded rows are decoration, which WCAG exempts from contrast, so only the contrast
			// rule skips the drum. This test checks contrast everywhere else, so Lighthouse skips its own
			// contrast audit.
			const contrast = await new AxeBuilder({ page })
				.withRules('color-contrast')
				.exclude('.drum')
				.analyze();
			const rest = await new AxeBuilder({ page }).disableRules('color-contrast').analyze();
			expect([...contrast.violations, ...rest.violations]).toEqual([]);
			await expect(page).toHaveScreenshot(`${name}-${colorScheme}.png`, { fullPage: true });
		});
	}
}

// The browser's font size setting. The default is 16px, and WCAG asks for text up to 200%.
for (const [percent, standard] of [
	[125, 20],
	[200, 32]
] as const) {
	for (const { name, path } of pages.filter((p) => ['index', 'changes'].includes(p.name))) {
		test(`${name} with ${percent}% text`, async ({ page }) => {
			const session = await page.context().newCDPSession(page);
			await session.send('Page.setFontSizes', { fontSizes: { standard } });
			await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
			await page.goto(path);
			const sideways = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			);
			expect(sideways).toBe(0);
			await expect(page).toHaveScreenshot(`${name}-text-${percent}.png`, { fullPage: true });
		});
	}
}

test('share image', async ({ request }, { project }) => {
	test.skip(project.name !== 'desktop', 'The image is the same on every device.');
	const response = await request.get('/og.png');
	expect(await response.body()).toMatchSnapshot('og.png');
});
