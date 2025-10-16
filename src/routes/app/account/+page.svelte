<script lang="ts">
	import { cost, credits, dashboard_aitool_account_delete_account, dashboard_aitool_account_signout, dashboard_aitool_account_actions_h1, dashboard_aitool_account_delete, dashboard_aitool_account_h1, dashboard_aitool_account_transactions_h1, date, description, login_name, login_signout, newsletter_email, passwordrecovery_confirmpassword, passwordrecovery_currentpassword, passwordrecovery_enternewpassword, passwordrecovery_newpassword, passwordrecovery_passwordreset, passwordrecovery_passwordsdonotmatch, dashboard_loading } from "$lib/paraglide/messages";
	import type { PageData } from "./$types";
	import { enhance } from "$app/forms";
	import type { ActionResult } from "@sveltejs/kit";
	import { authClient } from "$lib/auth/client";
	import { goto } from "$app/navigation";
	import { localizeUrl, getLocale } from '$lib/paraglide/runtime';
	
  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();
  
  // Use Better Auth's reactive session store
  const session = authClient.useSession();
  let loggedUser = $state({
    email: $session.data?.user?.email || '',
    name: $session.data?.user?.name || ''
  });
  
  // Update loggedUser when session changes
  $effect(() => {
    if ($session.data?.user) {
      loggedUser = {
        email: $session.data.user.email || '',
        name: $session.data.user.name || ''
      };
    }
  });
  let loading = $state(false);
  let passwordsDoNotMatch = $state(false);
  let newPassword = $state({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const handlePasswordReset = ({ formData, cancel }: { formData: FormData, action: URL, cancel: () => void} ) => {
    loading = true;
    const newPassword = formData.get('newPassword') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    if (newPassword !== confirmPassword) {
      passwordsDoNotMatch = true;
      cancel();
      return;
    }
    return async ({ result }: { result: ActionResult }) => {
      if (result.type === 'success' && result?.data?.email) {
        loading = false;
      }
    };
  };

  const handleSignOut = async () => {
    // Get current locale before signing out
    const currentLocale = getLocale();
    await authClient.signOut();
    // Navigate to homepage with locale preserved
    goto(localizeUrl('/', { locale: currentLocale }));
  };
</script>
 
<section class="bg-base-300 flex flex-col h-screen overflow-auto pb-32 lg:pb-4">
  <div class="m-4 rounded-md bg-base-100 flex flex-col items-start justify-start">
    <div class="p-4">
      <h1 class="ll-app-h1">{dashboard_aitool_account_h1()}</h1>
    </div>
    <hr class="bg-secondary w-full">
    <div class="p-4">
      {#if loggedUser}
        <form
          method="POST"
          action="?/save"
          use:enhance={() => {
            loading = true;
            return async ({ update }) => {
              await update();
              loading = false;
            };
          }}
        >
          <div class="flex flex-row items-center flex-wrap gap-4">
            <label class="form-control">
              <div class="label">
                <span class="label-text">{newsletter_email()}</span>
              </div>
              <label class="input flex items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  class="h-4 w-4 opacity-70">
                  <path
                    d="M2.5 3A1.5 1.5 0 0 0 1 4.5v.793c.026.009.051.02.076.032L7.674 8.51c.206.1.446.1.652 0l6.598-3.185A.755.755 0 0 1 15 5.293V4.5A1.5 1.5 0 0 0 13.5 3h-11Z" />
                  <path
                    d="M15 6.954 8.978 9.86a2.25 2.25 0 0 1-1.956 0L1 6.954V11.5A1.5 1.5 0 0 0 2.5 13h11a1.5 1.5 0 0 0 1.5-1.5V6.954Z" />
                </svg>
                <input
                  autocomplete="email"
                  bind:value={loggedUser.email}
                  id="credentials-email"
                  name="email"
                  class="input join-item text-secondary w-full"
                  placeholder="{newsletter_email()}"
                  type="email"
                  required />
              </label>
            </label>
            <label class="form-control">
              <div class="label">
                <span class="label-text">{login_name()}</span>
              </div>
              <input
                autocomplete="name"
                bind:value={loggedUser.name}
                id="credentials-name"
                name="name"
                class="input join-item text-secondary w-full"
                placeholder="{login_name()}"
                type="text"
              />
            </label>
          </div>
          <div class="py-2 flex flex-row gap-2">
            <button class="btn btn-sm btn-outline btn-success">{loading ? "Loading..." : "Save"}</button>
          </div>
        </form>
        {#if data.hasPassword && $session.data}
          <div class="label">
            <span class="label-text">{passwordrecovery_enternewpassword()}</span>
          </div>
          <form 
            class="w-72 lg:w-96"
            method="POST"
            action="?/updatepassword"
            use:enhance={handlePasswordReset}
            >
            <div class="flex flex-col items-start flex-wrap gap-4">
              <div class="form-control flex-row justify-between w-full">
                <input
                  autocomplete="current-password"
                  bind:value={newPassword.currentPassword}
                  id="credentials-oldpassword"
                  name="currentPassword"
                  class="input join-item text-secondary w-full"
                  placeholder="{passwordrecovery_currentpassword()}"
                  minlength="8"
                  type="password"
                  required />
              </div>
              <div class="form-control flex-row justify-between w-full">
                <input
                  autocomplete="new-password"
                  bind:value={newPassword.newPassword}
                  id="credentials-password"
                  name="newPassword"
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
              <button class="btn btn-sm btn-outline btn-success">{passwordrecovery_passwordreset()}</button>
              {/if}
            </div>
          </form>
        {/if}
      {/if}
    </div>
  </div>
  <div class="m-4 rounded-md bg-base-100 flex flex-col items-start justify-start">
    <div class="p-4">
      <h2 class="ll-app-h1">{dashboard_aitool_account_transactions_h1()}</h2>
    </div>
    <hr class="bg-secondary w-full">
    <div class="p-4">
      {#if loggedUser}
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>{date()}</th>
                <th>{credits()}</th>
                <th>{cost()}</th>
                <th>{description()}</th>
              </tr>
            </thead>
            <tbody>
              {#await data.transactions}
                <tr>
                  <td>{dashboard_loading()}... <span class="loading loading-spinner loading-xs"></span></td>
                </tr>
              {:then transactions} 
                {#each transactions as transaction}
                  <tr>
                    <td>{transaction.createdAt.toLocaleDateString()}</td>
                    <td>{transaction.credits.toLocaleString()} / {Math.round(transaction.creditsLeft).toLocaleString()}</td>
                    <td>{new Intl.NumberFormat('en-US', {style: 'currency', currency: transaction.currency, maximumSignificantDigits: 2}).format(transaction.amount)}</td>
                    <td>{transaction.description}</td>
                  </tr>
                {/each}
              {/await}
            </tbody>
          </table>
        </div>
      {/if}
    </div>
  </div>
  <div class="m-4 rounded-md bg-base-100 flex flex-col items-start justify-start">
    <div class="p-4">
      <h2 class="ll-app-h1">{dashboard_aitool_account_actions_h1()}</h2>
    </div>
    <hr class="bg-secondary w-full">
    <div class="p-4">
      {#if loggedUser}
        <div class="flex flex-col gap-6">
          <div class="flex flex-col">
            <div class="form-control">
              <div class="label">
                <span class="label-text">{dashboard_aitool_account_signout()}</span>
              </div>
            </div>
            <button onclick={handleSignOut} class="btn btn-sm btn-outline btn-secondary">
              {login_signout()}
            </button>
          </div>
          <div class="flex flex-col">
            <div class="form-control">
              <div class="label">
                <span class="label-text">{dashboard_aitool_account_delete_account()}</span>
              </div>
            </div>
            <div>
              <button class="btn btn-sm btn-outline btn-error">{dashboard_aitool_account_delete()}</button>
            </div>
          </div>          
        </div>
      {/if}
    </div>
  </div>
</section>