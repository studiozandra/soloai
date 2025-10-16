<script lang="ts">
	import { login_signout } from "$lib/paraglide/messages";
	import { authClient } from "$lib/auth/client";
	import { goto } from "$app/navigation";
	import { localizeUrl, getLocale } from '$lib/paraglide/runtime';

	async function handleSignOut() {
		// Get current locale before signing out
		const currentLocale = getLocale();
		await authClient.signOut();
		// Better Auth's reactive store will automatically update
		// Explicitly preserve the locale
		goto(localizeUrl('/', { locale: currentLocale }));
	}
</script>

<div>Authentication Error</div>

<button onclick={handleSignOut}>{login_signout()}</button>