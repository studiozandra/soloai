<script lang="ts">
  import type { LayoutData } from "../../../routes/app/$types";
  import { SquareX } from "lucide-svelte";
  import Logo from "$lib/components/Logo.svelte";
  import LanguageSwitcher from "$lib/components/LanguageSwitcher.svelte";
  import { page } from "$app/state";
  import { localizeUrl } from '$lib/paraglide/runtime';
  import type { Snippet } from 'svelte';

  interface MenuItem {
    title: string;
    titleFn?: () => string;
    href: string;
    icon: string;
    active?: boolean;
  }

  interface MenuSection {
    label: string;
    items: MenuItem[];
  }

  interface Props {
    data: LayoutData;
    sections: MenuSection[];
    creditsLabel?: string;
    additionalContent?: Snippet;
  }

  let { 
    data, 
    sections,
    creditsLabel,
    additionalContent
  }: Props = $props();

  // Compute credits
  let credits = $derived(
    data.transactions.reduce((acc, credit) => {
      acc.credits += credit.credits;
      acc.creditsLeft += credit.creditsLeft;
      return acc;
    }, {credits: 0, creditsLeft: 0})
  );

  // Helper function to check active state
  function isMatchingPath(currentUrl: string, menuPath: string) {
    const regex = new RegExp(`^/[a-zA-Z]{2}${menuPath}$|^${menuPath}$`);
    return regex.test(currentUrl);
  }

  // Process sections to update active states
  let processedSections = $derived(
    sections.map(section => ({
      ...section,
      items: section.items.map(item => ({
        ...item,
        active: isMatchingPath(page.url.pathname, item.href.replace(localizeUrl('').toString(), ''))
      }))
    }))
  );
</script>

<aside class="drawer-side no-scrollbar">
  <label for="my-drawer-2" aria-label="close sidebar" class="drawer-overlay"></label>
  <div class="min-h-full bg-base-300">
    <div class="text-base-content">
      <label class="btn btn-ghost btn-circle m-1 absolute top-2 right-2 sm:hidden" for="my-drawer-2" aria-label="close sidebar">
        <SquareX class="inline-block h-6 w-6" />
      </label>
      
      <div class="flex flex-col justify-between items-start px-4 pt-4 pb-4">
        <Logo />
        <div class="flex flex-row w-full pt-4">
          <LanguageSwitcher />
        </div>
      </div>

      <!-- Credits display if label provided -->
      {#if creditsLabel}
        <div class="px-4 py-2 text-sm text-base-content/70">
          {Math.round(credits.creditsLeft).toLocaleString()} {creditsLabel}
        </div>
      {/if}

      <!-- Menu sections -->
      <ul class="menu bg-base-300 rounded-box w-72">
        {#each processedSections as section}
          {#if section.label}
            <li class="menu-title">{section.label}</li>
          {/if}
          {#each section.items as item}
            <li class="{item.active ? 'bordered' : ''}">
              <a href={item.href}>
                <img src={item.icon} class="dark:invert" alt='' />
                {item.titleFn ? item.titleFn() : item.title}
              </a>
            </li>
          {/each}
        {/each}
      </ul>

      <!-- Additional tenant-specific content -->
      {#if additionalContent}
        {@render additionalContent()}
      {/if}
    </div>
  </div>
</aside>