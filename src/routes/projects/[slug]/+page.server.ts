import { projects } from '#lib/domain/project.ts';
import { getSite } from '#lib/server/site.ts';
import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = async () =>
	projects(await getSite()).map(({ slug }) => ({ slug }));

export const load: PageServerLoad = async ({ params }) => {
	const project = projects(await getSite()).find(({ slug }) => slug === params.slug);
	return project ? { project } : error(404);
};
