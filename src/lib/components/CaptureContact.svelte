<script lang="ts">
  import { applyAction, enhance } from '$app/forms';
  import { goto } from '$app/navigation';
  import { type ActionResult } from '@sveltejs/kit';
	import { identifyUser } from './LogRocket/LogRocket';
  import { getContext, onMount } from 'svelte';
	import type { TimerContext } from '$lib/datatypes';
	import { capturecontact_popup_button, newsletter_firstname, newsletter_lastname, newsletter_email, newsletter_password, newsletter_successfull } from '$lib/paraglide/messages';
	import { localizeUrl } from '$lib/paraglide/runtime';

  let formElement: HTMLFormElement | undefined = $state();
  let loading = $state(false);
  let formResult: ActionResult | null | undefined = $state();
  
  // Initialize timezone consistently for both server and client
  let prefferedTimezone = $state('UTC');
  
  // Update timezone only after hydration is complete
  onMount(() => {
    // Small delay to ensure hydration is complete
    setTimeout(() => {
      prefferedTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    }, 0);
  });
  
  interface Props {
    buttonLabel?: any;
    signupType?: string;
  }

  let { buttonLabel = capturecontact_popup_button(), signupType = 'newsletter' }: Props = $props();

  function clearTimer() {
    // Only run on client side to avoid hydration issues
    if (typeof window !== 'undefined') {
      try {
        const { getTimer, setTimer } = getContext<TimerContext>('timer');
        const currentTimer = getTimer();
        if (currentTimer) {
          clearTimeout(currentTimer);
          setTimer(0 as unknown as NodeJS.Timeout);
          console.log('Timer cleared');
        }
      } catch (e) {
        // Context might not be available, ignore
      }
    }
  }

  const handleEnhance = () => {
    loading = true;
    return async ({ result }: { result: ActionResult }) => {
      if (result.type === 'redirect') {
        loading = false;
        goto(result.location);
      } else {
        await applyAction(result);
        formResult = result;
        loading = false;
        if (result.type === 'success' && result?.data?.success === true) {
          const resultData = result?.data?.data;
          const data = {
            email: resultData.email, 
            name: resultData.firstname + ' ' + resultData.lastname,
            timezone: resultData.timezone,
            locale: resultData.locale,
          }
          identifyUser(result.data.data.id, data);
          // Reset the form fields after 3 seconds
          setTimeout(() => {
            if (formElement) {
              formElement.reset();
              // No need to manually set timezone value as it's bound to the reactive state
              if (formResult) formResult = null;
            }
          }, 3000);
        } else if (result.type === 'success' && result?.data?.success === false) {
          console.error(result);
        }
      }
    };
  };
</script>

<form 
  method="POST"
  action="{localizeUrl('/')}?/subscribe"
  bind:this={formElement}
  use:enhance={handleEnhance}
  >
  <div class="mt-4 space-y-2">
    <div class="flex flex-row flex-wrap gap-4">
      <div class="form-control w-full lg:w-56">
        <label class="label" for="firstName">
          <span class="label-text font-bold">{newsletter_firstname()}</span>
        </label>
        <input
          autocomplete="given-name"
          id="firstName"
          name="firstName"
          class="input text-secondary w-full lg:max-w-xs"
          placeholder={newsletter_firstname()}
          type="text"
          minlength="2"
          onfocus={clearTimer}
          required />
      </div>
      <div class="form-control w-full lg:w-56">
        <label class="label" for="lastName">
          <span class="label-text font-bold">{newsletter_lastname()}</span>
        </label>
        <input
          autocomplete="family-name"
          id="lastName"
          name="lastName"
          class="input text-secondary w-full lg:max-w-xs"
          placeholder={newsletter_lastname()}
          type="text"
          minlength="2"
          onfocus={clearTimer}
          required />
      </div>
      <div class="form-control w-full lg:w-56">
        <label class="label" for="email">
          <span class="label-text font-bold">{newsletter_email()}</span>
        </label>
        <input
          autocomplete="email"
          id="email"
          name="email"
          class="input join-item text-secondary w-full lg:max-w-xs"
          placeholder="name@site.com"
          type="email"
          onfocus={clearTimer}
          required />
      </div>
      {#if signupType === 'account'}
        <div class="form-control w-full lg:w-56">
          <label class="label" for="password">
            <span class="label-text font-bold">{newsletter_password()}</span>
          </label>
          <input
            autocomplete="new-password"
            id="password"
            name="password"
            class="input join-item text-secondary w-full lg:max-w-xs"
            placeholder="password"
            type="password"
            onfocus={clearTimer}
            required />
        </div>
      {/if}
    </div>
    <div class="hidden">
      <input
        id="timezone"
        name="timezone"
        type="hidden"
        bind:value={prefferedTimezone} />
      <input
        id="signup_type"
        name="signup_type"
        type="hidden"
        value={signupType} />        
  </div>

  </div>

  <div class="mt-6 flex items-center gap-2">
    <div class="flex flex-row items-start gap-2 h-10">
      <div>
        {#if loading}
          <div class="loading loading-ring loading-md btn btn-ghost"></div>
        {:else if !formResult}
          <button class="btn btn-outline btn-primary">{buttonLabel}</button>
        {/if}
      </div>
      <div>
        {#if formResult?.type === "success"}
          <!-- this message is ephemeral; it exists because the page was rendered in
              response to a form submission. it will vanish if the user reloads -->
          <p>{newsletter_successfull()}</p>
        {:else if formResult?.type === "error"}
          <!-- this message is ephemeral; it exists because the page was rendered in
              response to a form submission. it will vanish if the user reloads -->
          <p>{formResult?.error?.message}!</p>
        {/if}
      </div>
    </div>
  </div>
</form>