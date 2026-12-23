import { marked } from 'marked';
import { Array, Option, Order } from 'effect';
import { categoriesByRole, type Category, type Role, roles, states, type State } from './schema.ts';
import type { Site } from './site.ts';

export const roleNames: Record<Role, string> = { program: 'Programs', terminal: 'Terminals' };
export const roleIds: Record<Role, string> = { program: 'programs', terminal: 'terminals' };

export const categoryNames: Record<Category, string> = {
	'coding-agents': 'Coding agents',
	clis: 'CLIs & build tools',
	libraries: 'Libraries',
	emulators: 'Terminal emulators',
	multiplexers: 'Multiplexers & agent inboxes',
	engines: 'Engines'
};

/** The nav has less room, so one category name is shorter there. */
export const categoryNavNames: Record<Category, string> = {
	...categoryNames,
	multiplexers: 'Multiplexers & inboxes'
};

export interface Chip {
	readonly slug: string;
	readonly name: string;
	readonly url: string;
	readonly urlLabel: string;
	/** Its own page. Only featured entries have one. */
	readonly page: string | undefined;
	readonly state: State;
	readonly sentence: string;
	readonly note: string;
	readonly source: string | undefined;
}

export interface CategoryView {
	readonly id: Category;
	readonly name: string;
	readonly featured: ReadonlyArray<Chip>;
	readonly more: ReadonlyArray<Chip>;
}

export interface RoleView {
	readonly role: Role;
	readonly id: string;
	readonly name: string;
	readonly categories: ReadonlyArray<CategoryView>;
}

type SiteEntry = Site['entries'][number];

const chipOrder = Order.combine(
	Order.mapInput(Order.Number, (c: Chip) => states.indexOf(c.state)),
	Order.mapInput(Order.String, (c: Chip) => c.name.toLowerCase())
);

const toChip = (e: SiteEntry): Chip => ({
	slug: e.slug,
	name: e.name,
	url: e.url,
	urlLabel: new URL(e.url).host === 'github.com' ? 'GitHub' : 'Website',
	page: e.featured ? `/projects/${e.slug}` : undefined,
	state: e.state,
	sentence: e.sentence,
	note: marked.parseInline(e.note ?? '', { async: false }),
	source: Option.getOrUndefined(Option.map(Array.last(e.history), (b) => b.source))
});

export const overview = (site: Site): ReadonlyArray<RoleView> =>
	Array.map(roles, (role) => ({
		role,
		id: roleIds[role],
		name: roleNames[role],
		categories: Array.map(categoriesByRole[role], (id): CategoryView => {
			const inCategory = Array.filter(site.entries, (e) => e.category === id);
			const chips = (featured: boolean) =>
				Array.sort(
					Array.map(
						Array.filter(inCategory, (e) => e.featured === featured),
						toChip
					),
					chipOrder
				);
			return { id, name: categoryNames[id], featured: chips(true), more: chips(false) };
		})
	}));

export interface Side {
	readonly role: Role;
	readonly id: string;
	readonly name: string;
	readonly verdict: string;
	readonly done: number;
	readonly working: number;
	readonly featured: number;
	readonly categories: ReadonlyArray<{ readonly id: Category; readonly name: string }>;
}
