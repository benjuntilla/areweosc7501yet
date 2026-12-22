import MiniSearch from 'minisearch';
import type { SearchRecords } from '#lib/domain/search.ts';

/** Splits a name so that the odd parts are the query's words, for the dialog to mark. */
const markWords = (name: string, query: string) => {
	const longestFirst = query
		.split(/\s+/u)
		.filter((word) => word !== '')
		.toSorted((a, b) => b.length - a.length)
		.map((word) => word.replaceAll(/[\\^$.*+?()[\]{}|/]/gu, String.raw`\$&`));
	return name.split(new RegExp(`(${longestFirst.join('|')})`, 'iu'));
};

const response = await fetch('/search.json');
if (!response.ok) throw new Error(`/search.json answered ${response.status}`);
// The build writes this file from the same schema, so the browser doesn't check it again.
// oxlint-disable-next-line typescript/no-unsafe-assignment
const entries: typeof SearchRecords.Type = await response.json();
const bySlug = new Map(entries.map((e) => [e.slug, e]));

const index = new MiniSearch({
	idField: 'slug',
	fields: ['name', 'aliases', 'repo', 'inner'],
	// "inner" holds every suffix of each word, so "code" also finds opencode, KnightCode, and xcodes.
	processTerm: (term, field) => {
		const t = term.toLowerCase();
		return field === 'inner' ? Array.from({ length: t.length - 1 }, (_, i) => t.slice(i + 1)) : t;
	},
	searchOptions: {
		boost: { name: 3, aliases: 2, repo: 1, inner: 0.5 },
		prefix: true,
		fuzzy: 0.2,
		combineWith: 'AND',
		processTerm: (term) => term.toLowerCase()
	}
});
index.addAll(
	entries.map((e) => ({
		slug: e.slug,
		name: e.name,
		aliases: e.aliases.join(' '),
		repo: e.repo,
		inner: [e.name, ...e.aliases, e.repo].join(' ')
	}))
);

/** Finds a query's matches, grouped by category, best group first. */
export const find = (query: string) => {
	const matches = index
		.search(query)
		.flatMap((r) => bySlug.get(String(r.id)) ?? [])
		.map((e) => ({
			slug: e.slug,
			category: e.category,
			state: e.state,
			parts: markWords(e.name, query)
		}));
	return [...Map.groupBy(matches, (m) => m.category)];
};
