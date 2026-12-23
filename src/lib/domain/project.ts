import { Array, DateTime, Match } from 'effect';
import { shortSourceLabel } from './changes.ts';
import { unscoredCategories, utcDay } from './derive.ts';
import { type Chip, overview } from './overview.ts';
import type { Role, State } from './schema.ts';
import type { Site } from './site.ts';

export interface HistoryRow {
	readonly day: string;
	readonly date: string;
	readonly state: State;
	readonly source: string;
	readonly sourceLabel: string;
}

export interface Project extends Chip {
	readonly role: Role;
	/** Libraries and engines are parts of other projects, so nobody uses them directly. */
	readonly direct: boolean;
	readonly answer: string;
	/** The rest of the popover's sentence, after the answer. */
	readonly detail: string;
	readonly history: ReadonlyArray<HistoryRow>;
	readonly category: { readonly id: string; readonly name: string };
	/** The other featured projects in its category. */
	readonly others: ReadonlyArray<Chip>;
}

const answerOf = (state: State): string =>
	Match.value(state).pipe(
		Match.when('done', () => 'Yes.'),
		Match.when('error', () => 'No.'),
		Match.when('idle', () => 'No code yet.'),
		Match.orElse(() => 'Not yet.')
	);

/** The projects with a page of their own: the featured ones. */
export const projects = (site: Site): ReadonlyArray<Project> => {
	const histories = new Map(Array.map(site.entries, (e) => [e.slug, e.history]));
	const roles = overview(site);
	const slugs = roles.flatMap((r) => r.categories.flatMap((c) => c.featured.map((f) => f.slug)));
	// On these pages, a note's link to a project with a page goes there, not to its popover on the overview.
	const linkPages = (chip: Chip): Chip => ({
		...chip,
		note: slugs.reduce(
			(note, slug) => note.replaceAll(`href="/#${slug}"`, `href="/projects/${slug}"`),
			chip.note
		)
	});
	return Array.flatMap(roles, ({ role, categories }) =>
		Array.flatMap(categories, ({ id, name, featured }) => {
			const chips = Array.map(featured, linkPages);
			return Array.map(chips, (chip) => ({
				...chip,
				role,
				direct: !Array.contains(unscoredCategories, id),
				answer: answerOf(chip.state),
				detail: chip.sentence.replace(answerOf(chip.state), '').trim(),
				history: Array.map(Array.reverse(histories.get(chip.slug) ?? []), (b) => ({
					day: utcDay(b.date),
					date: DateTime.formatUtc(b.date, { locale: 'en-US', dateStyle: 'medium' }),
					state: b.state,
					source: b.source,
					sourceLabel: shortSourceLabel({
						name: chip.name,
						to: b.state,
						source: b.source,
						version: b.version
					})
				})),
				category: { id, name },
				others: Array.filter(chips, (c) => c.slug !== chip.slug)
			}));
		})
	);
};
