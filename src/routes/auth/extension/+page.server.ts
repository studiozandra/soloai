import type { PageServerLoad } from './$types';

export const load = (async ({ cookies }) => {
	const unsecureToken = {name: "better-auth.session_token", value: cookies.get("better-auth.session_token")};
	const secureToken = {name: "__Secure-better-auth.session_token", value: cookies.get("__Secure-better-auth.session_token")};
	return { token: secureToken.value ? secureToken : unsecureToken };
}) satisfies PageServerLoad;