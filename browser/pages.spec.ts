import { globSync } from 'node:fs';
import { join, parse } from 'node:path';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// The project pages share one layout, so kitty's stands for all of them.
const pages = globSync('{*,projects/kitty}.html', { cwd: 'build' }).map((file) => {
	const { dir, name } = parse(file);
	return {
		name: dir === '' ? name : `${dir}-${name}`,
		path: name === 'index' ? '/' : `/${join(dir, name)}`
	};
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
	for (const { name, path } of pages.filter((p) =>
		['index', 'changes', 'projects-kitty'].includes(p.name)
	)) {
		test(`${name} fits at ${percent}% text`, async ({ page }) => {
			const session = await page.context().newCDPSession(page);
			await session.send('Page.setFontSizes', { fontSizes: { standard } });
			await page.goto(path);
			const sideways = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			);
			expect(sideways).toBe(0);
		});
	}
}

test('share image', async ({ request }, { project }) => {
	test.skip(project.name !== 'desktop', 'The image is the same on every device.');
	const response = await request.get('/og.png');
	expect(await response.body()).toMatchSnapshot('og.png');
});
