import { APP } from '$env/static/private';
import type { LayoutServerLoad } from './$types';

export const load = (async ({ locals }) => {
	const appName = APP;
	const session = locals.session;
	const user = locals.user;
	const isAuthenticated = !!(session && user);
	return { appName, isAuthenticated };
}) satisfies LayoutServerLoad;