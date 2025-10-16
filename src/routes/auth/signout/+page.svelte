<script lang="ts">
	import { login_signout } from "$lib/paraglide/messages";
	import { authClient } from "$lib/auth/client";
	import { goto } from "$app/navigation";
	import { localizeUrl, getLocale } from '$lib/paraglide/runtime';
	
	// Use Better Auth's reactive session store - must be in component context
	const session = authClient.useSession();

	async function handleSignOut() {
		// Get current locale before signing out
		const currentLocale = getLocale();
		await authClient.signOut();
		// Better Auth's reactive store will automatically update
		// Explicitly preserve the locale
		goto(localizeUrl('/', { locale: currentLocale }));
	}
</script>
 
<div>
  <div>
    <h2>
      <span>Lupin Learn</span>
    </h2>
    <div>
      {#if $session.data}
        {#if $session.data.user?.image}
          <img
            src={$session.data.user.image}
            class="avatar"
            alt="User Avatar"
          />
        {/if}
        <span class="signedInText">
          <small>Signed in as</small><br />
          <strong>{$session.data.user?.name ?? "User"}</strong>
        </span>
        <button onclick={handleSignOut} class="buttonPrimary">
          {login_signout()}
        </button>
      {/if}
    </div>
  </div>
</div>