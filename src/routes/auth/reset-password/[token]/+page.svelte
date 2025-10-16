<script lang="ts">
	import { enhance } from '$app/forms';
	import LanguageSwitcher from '$lib/components/LanguageSwitcher.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import type { ActionResult } from '@sveltejs/kit';
	import type { PageData } from './$types';
	import { button_continue, login_passwordrecovery, passwordrecovery_confirmpassword, passwordrecovery_enternewpassword, passwordrecovery_expiredorinvalidtoken, passwordrecovery_newpassword, passwordrecovery_passwordreset, passwordrecovery_passwordsdonotmatch } from '$lib/paraglide/messages';
	import { authClient } from '$lib/auth/client';
	import { goto } from '$app/navigation';
	import { localizeUrl } from '$lib/paraglide/runtime';

  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();
  let passwordsDoNotMatch = $state(false);
  let loading = $state(false);
  let newPassword = $state({
    password: '',
    confirmPassword: '',
    token: data.token,
  })

  const handleEnhance = ({ formData, cancel }: { formData: FormData, action: URL, cancel: () => void} ) => {
    loading = true;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    if (password !== confirmPassword) {
      passwordsDoNotMatch = true;
      cancel();
      return;
    }
    formData.append('token', data.token);
    return async ({ result }: { result: ActionResult }) => {
      if (result.type === 'success' && result?.data?.email) {
        // Sign in with Better Auth after password reset
        authClient.signIn.email({
          email: result?.data?.email.toLowerCase().trim(),
          password: newPassword.password,
        }).then((response) => {
          loading = false;
          if (!response.error) {
            // Better Auth's reactive store will automatically update
            goto(localizeUrl('/app/tools'));
          }
        })
        .catch(() => {
          loading = false;
        });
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
      {#if data.validToken}
        <div class="py-4 w-72 lg:w-96">
          <p class="text-left text-secondary">{passwordrecovery_enternewpassword()}:</p>
        </div>
        <form 
          class="w-72 lg:w-96"
          method="POST"
          use:enhance={handleEnhance}
          >
          <div class="flex flex-col items-center flex-wrap gap-4">
            <div class="form-control flex-row justify-between w-full">
              <input
                autocomplete="new-password"
                bind:value={newPassword.password}
                id="credentials-password"
                name="password"
                class="input join-item text-secondary w-full"
                placeholder="{passwordrecovery_newpassword()}"
                minlength="8"
                type="password"
                required />
            </div>
            <div class="form-control flex-row justify-between w-full">
              <input
                autocomplete="new-password"
                bind:value={newPassword.confirmPassword}
                id="credentials-confirm-password"
                name="confirmPassword"
                class="input join-item text-secondary w-full"
                placeholder="{passwordrecovery_confirmpassword()}"
                minlength="8"
                type="password"
                required />
            </div>
            {#if passwordsDoNotMatch}
              <div class="w-72 lg:w-96 pb-4">
                <p class="text-red-600 font-medium">{passwordrecovery_passwordsdonotmatch()}</p>
              </div>
            {:else if loading}
              <div class="loading loading-ring loading-md btn btn-ghost"></div>
            {:else}
              <button class="btn btn-secondary btn-block mt-auto" >{passwordrecovery_passwordreset()}</button>
            {/if}
          </div>
        </form>
      {:else if loading}
        <div class="loading loading-ring loading-md btn btn-ghost"></div>
      {:else}
        <div class="w-72 lg:w-96 pb-4">
          <p class="text-red-600 font-medium">{passwordrecovery_expiredorinvalidtoken()}</p>
          <a href="/auth/reset-password/request" class="text-green-600 font-medium text-start w-full link">{button_continue()}</a>
        </div>
      {/if}
    </div>
  </div>
</div>