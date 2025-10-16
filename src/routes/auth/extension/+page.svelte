<script lang="ts">
	import { onMount } from 'svelte';
  import type { PageData } from './$types';
	import Logo from '$lib/components/Logo.svelte';
	import LanguageSwitcher from '$lib/components/LanguageSwitcher.svelte';
	import { extension_canclosepagenow, extension_login } from '$lib/paraglide/messages';
    
  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();
  onMount(() => {
    console.log('Setting auth token:', data.token);
    window.postMessage({ type: 'SET_AUTH_TOKEN', token: data.token }, '*');
  });
</script>

<div class="flex flex-col h-screen">
	<div class="bg-base-300">
    <div class="container">
      <div class="flex flex-col w-full items-center pt-6 pb-4">
        <Logo classes="flex" size="large" href="/"/>
        <div class="flex flex-row w-full gap-4 items-center justify-center">
          <h1 class="ll-home-h3">{extension_login()}</h1>
          <div class="flex-shrink"><LanguageSwitcher size="5" alignment="dropdown-end"/></div>
        </div>
      </div>
    </div>
	</div>
	<div id="loginoptions" class="overflow-y-auto z-5">
    <div class="flex flex-col items-center flex-wrap py-4">
      <div class="w-72 lg:w-96 pb-4">
        <p class="text-green-600 font-medium">{extension_canclosepagenow()}</p>
      </div>
    </div>
  </div>
</div>