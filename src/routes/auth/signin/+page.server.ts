import type { Actions, PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { localizeUrl, getLocale } from '$lib/paraglide/runtime';
import lupin from '$lib/services/lupin';

// Temporary provider map for Better Auth migration
const providerMap = [
	{
		id: "google",
		name: "Google",
		logoUrl: "/logo/google-logo.svg"
	}
];

export const load = (async ({ url, locals, depends }) => {
	depends("paraglide:lang");
	const redirectTo = url.searchParams.get("redirectTo") ?? "";
	const session = locals.session;
	const user = locals.user;
	
	if (session && user) {
		// Get user's locale preference from database
		const lupinClient = new lupin();
		const fullUser = await lupinClient.client.user.findUnique({
			where: { id: user.id },
			select: { locale: true }
		});
		
		const targetUrl = redirectTo || "/app/tools";
		// Get locale from locals set by paraglide middleware
		const currentLocale = getLocale() || 'en';
		
		// If user has a locale preference different from current, use it
		if (fullUser?.locale && fullUser.locale !== currentLocale) {
			const localizedUrl = localizeUrl(targetUrl, { locale: fullUser.locale });
			throw redirect(303, localizedUrl.pathname);
		} else {
			// Use current locale
			const localizedUrl = localizeUrl(targetUrl, { locale: currentLocale });
			throw redirect(303, localizedUrl.pathname);
		}
	}
	return { 
		providerMap, 
		redirectTo, 
		session  };
}) satisfies PageServerLoad;