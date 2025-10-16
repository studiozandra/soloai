import type { PageServerLoad } from './$types';

export const load = (async ({depends}) => {
  depends("paraglide:lang");
}) satisfies PageServerLoad;