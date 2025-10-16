<script lang="ts">
	import { enhance } from '$app/forms';
	import LanguageSwitcher from '$lib/components/LanguageSwitcher.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import { localizeUrl } from '$lib/paraglide/runtime';
	import { passwordrecovery_emailsent, passwordrecovery_error, button_continue, newsletter_email, login_passwordrecovery, passwordrecovery_description } from '$lib/paraglide/messages';
  import type { ActionResult } from '@sveltejs/kit';
  let email = $state('');
  let resultMessage = $state('');
  let loading = $state(false);

  const handleEnhance = () => {
    loading = true;
    return async ({ result }: { result: ActionResult }) => {
      loading = false;
      if (result.type === 'success' && result?.data?.code === "email_sent") {
        resultMessage = passwordrecovery_emailsent();
      } else {
        resultMessage = passwordrecovery_error();
      }
    };
  };
</script>

<div class="flex flex-col h-screen">
	<div class="bg-base-300">
    <div class="container">
      <div class="flex flex-col w-full items-center pt-6 pb-4">
        <Logo classes="flex" size="large" href="/"/>
        <div class="flex flex-row w-full gap-4 items-center justify-center">
          <h1 class="ll-home-h3">{login_passwordrecovery()}</h1>
          <div class="flex-shrink"><LanguageSwitcher size="5" alignment="dropdown-end"/></div>
        </div>
      </div>
    </div>
	</div>
	<div id="loginoptions" class="overflow-y-auto z-5">
    <div class="flex flex-col items-center flex-wrap py-4">
      <div class="py-4 w-72 lg:w-96">
        <p class="text-left text-secondary">{passwordrecovery_description()}</p>
      </div>
      <form 
        class="w-72 lg:w-96"
        method="POST"
        use:enhance={handleEnhance}
      >
        <div class="form-control flex-row justify-between w-full">
          <input
            autocomplete="email"
            bind:value={email}
            id="credentials-email"
            name="email"
            class="input join-item text-secondary w-full"
            placeholder="{newsletter_email()}"
            type="email"
            required />
        </div>
        <div class="py-4 w-72 lg:w-96">
          {#if resultMessage}
            <p class="text-green-600 font-medium text-start w-full">{resultMessage}</p>
            <a href="{localizeUrl('/auth/signin').toString()}" class="text-green-600 font-medium text-start w-full link">{button_continue()}</a>
          {:else if loading}
            <div class="loading loading-ring loading-md btn btn-ghost"></div>
          {:else}
            <button class="btn btn-secondary btn-block mt-auto">
              {button_continue()}
            </button>
          {/if}
        </div>
      </form>
    </div>
  </div>
</div>