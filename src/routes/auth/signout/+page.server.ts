import type { Actions, PageServerLoad } from './$types';
// import { signOut } from "../../../auth";

export const load = (async ({ locals, depends }) => {
	depends("paraglide:lang");
	return { session: locals.session };
}) satisfies PageServerLoad;

export const actions = {
	// default: signOut,
} satisfies Actions;