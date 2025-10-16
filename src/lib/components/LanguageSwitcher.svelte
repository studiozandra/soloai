<script lang="ts">
  import { getLocale, setLocale, type Locale, localizeUrl } from "$lib/paraglide/runtime.js";
	import { languages } from "$lib/shared";
	import { authClient } from '$lib/auth/client';
	import { page } from '$app/state';

	interface Props {
		alignment?: string;
		size?: string;
		buttonSize?: string;
	}

	let { alignment = 'dropdown-bottom dropdown-end', size = "4", buttonSize = "btn-md" }: Props = $props();
  const currentLanguage = languages.find((locale) => locale.languageCode === getLocale()) ?? {languageCode: 'en', englishName: 'English'};
  
  // Use Better Auth's reactive session store
  const session = authClient.useSession();
  const isAuthenticated = $derived(!!$session.data);
  
  async function handleLanguageChange(languageCode: Locale) {
    // If user is authenticated, update their locale preference in the database
    if (isAuthenticated) {
      try {
        const response = await fetch('/api/user/locale', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ locale: languageCode }),
        });

      } catch (error) {
        console.error('Error updating user locale:', error);
      }
    }
    setLocale(languageCode);
  }
  
  // Helper to get the href for a language
  function getLanguageHref(languageCode: Locale) {
    const localeUrl = localizeUrl(page.url.pathname + page.url.search, { locale: languageCode }).toString();
    // If  localeUrl ends with a slash then remove it unless it's the root "/"
    if (localeUrl.endsWith('/') && localeUrl.length > 1) {
      return localeUrl.slice(0, -1);
    }
    return localeUrl;
  }
</script>

<!-- Hidden links for SEO discovery -->
<div class="sr-only" aria-hidden="true">
  {#each languages as lang}
    <a href={getLanguageHref(lang.languageCode)} hreflang={lang.languageCode}>
      {lang.englishName}
    </a>
  {/each}
</div>

<div class="dropdown {alignment}">
  <div tabindex="0" role="button" class="btn {buttonSize} btn-circle btn-ghost m-1">
    <img class="h-{size}" src="/icons/country/{currentLanguage.languageCode}.svg" alt="{currentLanguage.englishName} version of the website"/>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <ul tabindex="0" class="dropdown-content menu rounded-box z-[1] w-52 p-2 text-md bg-base-100 dark:bg-neutral shadow-lg border border-base-300 dark:border-neutral-content/20">
			{#each languages as lang}
				<li data-name="language">
          <button 
            onclick={() => handleLanguageChange(lang.languageCode)}
            aria-current={lang.languageCode === getLocale() ? "page" : undefined}
            class="hover:bg-base-200 dark:hover:bg-neutral-focus {lang.languageCode === getLocale() ? 'bg-primary/10 dark:bg-primary/20 font-semibold' : ''}"
          >
            <img loading="lazy" class="h-{size}" src="/icons/country/{lang.languageCode}.svg" alt="Go to the {lang.englishName} version of the website"/> {lang.englishName}
          </button>
        </li>
			{/each}	
  </ul>
</div>