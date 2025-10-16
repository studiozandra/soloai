<script lang="ts">
  import { page } from "$app/state"
  import { onMount } from "svelte";
	import { authClient } from "$lib/auth/client";
	import Logo from "$lib/components/Logo.svelte";
	import LanguageSwitcher from "$lib/components/LanguageSwitcher.svelte";
	import { enhance } from "$app/forms";
	import type { ActionResult } from "@sveltejs/kit";
	import { getAuthErrorMessage } from "$lib/oauth-errors";
	import { tenant } from '$lib/tenant';
	import { login_educatorsignin, newsletter_email, login_name, login_password, login_forgotpassword, login_loginbutton_label, topbar_signup, login_donthaveaccount, login_alreadyhaveaccount, login_signinwith } from "$lib/paraglide/messages";
	import { goto } from "$app/navigation";
	import { getLocale, localizeUrl } from "$lib/paraglide/runtime";
	import SeoTags from "$lib/components/SeoTags.svelte";
  import type { seoTags } from '$lib/datatypes';

  let signingUp = $state(false);
  let formElement: HTMLFormElement | null = $state(null);
  let errorMessage = $state({code: "", message: () => {}});
  let loading = $state(false);

  let redirectTo = $state('/app/tools');

  // Reactive SEO values for sign-in (exclude query params; always use current pathname)
  let seo: Partial<seoTags> = $state({
		slug: page.url.pathname,
		canonical: page.url.pathname,
    robots: 'noindex, nofollow'
	});

  onMount(() => {
    const preferredTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    document.cookie = `preferredTimezone=${preferredTimezone}; path=/;`;
  })

  $effect(() => {
    redirectTo = page.url.searchParams.get('redirectTo') || '/app/tools';
    const error = page.url.searchParams.get('error');
      if (error) {
        errorMessage = {code: error, message: getAuthErrorMessage(error)};
      }
      if (formElement) {
        if (signingUp) {
          (formElement?.elements?.namedItem("name") as HTMLElement).setAttribute("required", "");
        } else {
          (formElement?.elements?.namedItem("name") as HTMLElement).removeAttribute("required");
        }
      }
    });
    
  let signUp = $state({
    email: "",
    name: "",
    password: "",
  })

  const handleEnhance = ({ action, cancel }: { action: URL, cancel: () => void}) => {
    // Reset error message
    loading = true;
    errorMessage = {code: "", message: () => {}};
    cancel(); // Always cancel the default form submission
    
    if (action.search === "?/signIn") {
      // Use Better Auth signIn
      authClient.signIn.email({
        email: signUp.email.toLowerCase().trim(),
        password: signUp.password,
      }).then(async (response) => {
        if (response.error) {
          loading = false;
          errorMessage = {code: response.error.code || "CredentialsSignin", message: () => response.error.message || "Invalid credentials"};
        } else {
          // Successful sign in - check if user has a saved locale preference
          let targetUrl = page.url.searchParams.get('redirectTo') || '/app/tools';
          
          if (response.data?.user) {
            // Fetch full user data to get locale
            try {
              const userResponse = await fetch('/api/user/profile');
              if (userResponse.ok) {
                const userData = await userResponse.json();
                if (userData.locale && userData.locale !== getLocale()) {
                  // User has a different locale preference, redirect to that locale
                  const localizedUrl = localizeUrl(targetUrl, { locale: userData.locale });
                  goto(localizedUrl.pathname);
                  return;
                }
              }
            } catch (e) {
              // If fetching user data fails, continue with current locale
            }
          }
          // Redirect with current locale preserved
          // Better Auth's reactive store will automatically update
          goto(localizeUrl(targetUrl));
        }
      }).catch((error) => {
        loading = false;
        errorMessage = {code: "CredentialsSignin", message: () => "An error occurred during sign in"};
      });
    } else if (action.search === "?/signUp") {
      // Use Better Auth signUp with locale and timezone
      const currentLocale = getLocale();
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      
      authClient.signUp.email({
        email: signUp.email.toLowerCase().trim(),
        password: signUp.password,
        name: signUp.name.split(" ").filter(n => n).join(" ").trim(),
        timezone: timezone,
        locale: currentLocale,
      }).then((response) => {
        if (response.error) {
          loading = false;
          errorMessage = {code: response.error.code || "SignupError", message: () => response.error.message || "Signup failed"};
        } else {
          // Successful signup - redirect to app with locale preserved
          // Better Auth's reactive store will automatically update
          goto(localizeUrl(page.url.searchParams.get('redirectTo') || '/app/tools'));
        }
      }).catch((error) => {
        loading = false;
        errorMessage = {code: "SignupError", message: () => "An error occurred during signup"};
      });
    }
    
    return async ({ result }: { result: ActionResult }) => {
      // This won't be called since we're canceling the form submission
      loading = false;
    };
  };
</script>

<SeoTags {seo}/>
<div class="flex flex-col h-screen">
	<div class="bg-base-300">
    <div class="container">
      <div class="flex flex-col w-full items-center pt-6 pb-4">
        <Logo classes="flex" size="large" href="/"/>
        {#if tenant.isTenant('lupinlearn')}
          <div class="flex flex-row w-full gap-4 items-center justify-center">
            <h1 class="ll-home-h3">{login_educatorsignin()}</h1>
            <div class="flex-shrink"><LanguageSwitcher size="5" alignment="dropdown-end"/></div>
          </div>
        {/if}
      </div>
    </div>
	</div>
	<div id="loginoptions" class="overflow-y-auto z-5">
    <div class="flex flex-col items-center flex-wrap py-4">
      {#if errorMessage.code}
        <div class="w-72 lg:w-96 pb-4">
          <p class="text-red-600 font-medium text-sm">{errorMessage.message()}</p>
        </div>
      {/if}
      <form
        class="w-72 lg:w-96"
        method="POST"
        bind:this={formElement}
        use:enhance={handleEnhance}
      >
        <div class="flex flex-col items-center flex-wrap gap-4">
          <div class="form-control flex-row justify-between w-full">
            <input
              autocomplete="email"
              bind:value={signUp.email}
              id="credentials-email"
              name="email"
              class="input join-item text-secondary w-full"
              placeholder="{newsletter_email()}"
              type="email"
              required />
          </div>
          <div class="form-control flex-row justify-between w-full {!signingUp ? 'hidden' : ''}">
            <input
              autocomplete="name"
              bind:value={signUp.name}
              id="credentials-name"
              name="name"
              class="input join-item text-secondary w-full"
              placeholder="{login_name()}"
              type="text"
            />
          </div>
          <div class="form-control flex-row w-full">
            <input
              autocomplete="current-password"
              bind:value={signUp.password}
              id="credentials-password"
              name="password"
              placeholder="{login_password()}"
              class="input join-item text-secondary w-full"
              type="password"
              minlength="8"
              required />
          </div>
          {#if errorMessage.code === "CredentialsSignin"}
            <a href="/auth/reset-password/request" class="text-green-600 font-medium text-sm text-start w-full link">{login_forgotpassword()}</a>
          {/if}
          {#if loading}
            <div class="loading loading-ring loading-md btn btn-ghost"></div>
          {:else}
            {#if !signingUp}
              <button formaction="?/signIn" class="btn btn-secondary btn-block mt-auto">
                  {login_loginbutton_label()}
                </button>
              {:else}
                <button formaction="?/signUp" class="btn btn-secondary btn-block mt-auto">
                  {topbar_signup()}
                </button>
            {/if}
          {/if}
        </div>
      </form>
      <div class="p-4 flex flex-row items-center gap-2 text-sm">
        {#if !signingUp}
          <p>{login_donthaveaccount()} </p>
          <button class="link link-primary" onclick={() => {signingUp = !signingUp}}>{topbar_signup()}</button> 
        {:else}
          <p>{login_alreadyhaveaccount()} </p>
          <button class="link link-primary" onclick={() => {signingUp = !signingUp}}>{login_loginbutton_label()}</button> 
        {/if}
      </div>
      <div class="flex flex-row items-center">
        <div class="divider w-72 lg:w-96">OR</div>
      </div>
    </div>
    <div class="flex flex-col w-full gap-4 items-center justify-center">
      {#each page.data.providerMap as provider}
        {#if provider.id !== "credentials"}
        <div>
          <button
            onclick={async () => {
              loading = true;
              try {
                // Store current locale and timezone in cookies before OAuth redirect
                document.cookie = `preferredTimezone=${Intl.DateTimeFormat().resolvedOptions().timeZone}; path=/;`;
                
                await authClient.signIn.social({
                  provider: provider.id as "google",
                  callbackURL: page.url.searchParams.get('redirectTo') || '/app/tools',
                });
              } catch (error) {
                loading = false;
                errorMessage = {code: "OAuthSignin", message: () => "Failed to sign in with " + provider.name};
              }
            }}
            class="btn btn-outline mt-auto w-72 lg:w-96 flex flex-row justify-center {provider.name === 'Apple' ? 'invert-image' : ''}"
          >
            <div class="avatar">
              <div class="w-5">
                <img src={provider.logoUrl} alt="{login_signinwith()} {provider.name}"/>
              </div>
            </div>
            <div>
              {login_signinwith()} {provider.name}
            </div>
          </button>
        </div>
        {/if}
      {/each}
      <div class="w-72 lg:w-96 pt-2 pb-36 lg:pb-8">
        <p class="text-sm">By continuing, you consent to the <a href="/privacy-policy" class="link link-primary" target="_blank">privacy policy</a> and <a href="/terms-of-service" class="link link-primary" target="_blank">terms of service</a>.</p>
      </div>
    </div>
  </div>
</div>

<style lang="postcss">
  .invert-image {
    @media (prefers-color-scheme: dark) {
      img {
        filter: invert(100%);
      }
    }
    &:hover {
      @media (prefers-color-scheme: dark) {
        img {
          filter: invert(0%)!important;
        }
      }
      img {
        filter: invert(100%);
      }
    }
  }
</style>