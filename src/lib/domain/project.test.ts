import { describe, expect, it } from '@effect/vitest';
import { Effect } from 'effect';
import { checkerToml, kittyToml, specToml } from './fixtures.ts';
import { loadData } from './load.ts';
import { projects } from './project.ts';
import { buildSite } from './site.ts';

describe('projects', () => {
	it.effect('gives each featured entry a page, with its history newest first', () =>
		Effect.gen(function* () {
			const files = {
				'/data/entries/kitty.toml': kittyToml(),
				'/data/entries/other.toml': kittyToml().replace('"kitty"', '"other"'),
				'/data/entries/small.toml': kittyToml().replace('popular = true', 'popular = false')
			};
			const all = projects(buildSite(yield* loadData(files, specToml, checkerToml)));
			expect(all.map((p) => p.slug)).toEqual(['kitty', 'other']);
			const [kitty] = all;
			expect(kitty?.others.map((o) => o.slug)).toEqual(['other']);
			const days = kitty?.history.map((h) => h.day) ?? [];
			expect(days.length).toBeGreaterThan(1);
			expect(days).toEqual(days.toSorted().toReversed());
		})
	);
});
