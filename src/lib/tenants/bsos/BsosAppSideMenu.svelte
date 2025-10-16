<script lang="ts">
	import { SquareX } from "lucide-svelte";
	import Logo from "$lib/components/Logo.svelte";
	import DarkModeImage from "$lib/components/DarkModeImage.svelte";
	import LanguageSwitcher from "$lib/components/LanguageSwitcher.svelte";
	import { page } from "$app/state";
  import type { LayoutData } from "../../../routes/app/$types";
	import { dashboard_account_label, dashboard_account_creditsleft } from "$lib/paraglide/messages";
	import { localizeUrl } from '$lib/paraglide/runtime';

  interface Props {
    data: LayoutData;
  }

  let { data }: Props = $props();
  
  // Compute credits using $derived instead of $effect
  let credits = $derived(
    data.transactions.reduce((acc, credit) => {
      acc.credits += credit.credits;
      acc.creditsLeft += credit.creditsLeft;
      return acc;
    }, {credits: 0, creditsLeft: 0})
  );

  // Use $derived for reactive menu items
  let menuAccount = $derived([
    { 
      title: dashboard_account_label(), 
      titleFn: dashboard_account_label, 
      href: localizeUrl('/app/account').toString(), 
      icon: '/icons/account/user-settings.svg', 
      active: isMatchingPath(page.url.pathname, '/app/account')
    },
    { 
      title: Math.round(credits.creditsLeft).toLocaleString() + " " + dashboard_account_creditsleft(), 
      titleFn: () => (Math.round(credits.creditsLeft).toLocaleString() + " " + dashboard_account_creditsleft()), 
      href: localizeUrl('/app/account/credits').toString(), 
      icon: '/icons/account/credits.svg', 
      active: isMatchingPath(page.url.pathname, '/app/account/credits')
    }
  ])
	
	function isMatchingPath(currentUrl:string, menuPath:string) {
  	// Create a RegEx pattern to match an optional locale at the beginning followed by the menu path
  	const regex = new RegExp(`^/[a-zA-Z]{2}${menuPath}$|^${menuPath}$`);
		const result = regex.test(currentUrl);
		return result;
	}
</script>

<label for="dashboard-drawer" class="drawer-overlay"></label>
<aside class="w-70 bg-base-100 text-base-content flex flex-col justify-between h-full">
  <div>
    <div class="p-2 pb-4">
      <Logo classes="flex justify-start md:justify-center" href="/"/>
    </div>
    <!-- Close button -->
    <div class="absolute right-0 top-0 lg:hidden">
      <label for="dashboard-drawer" class="btn btn-square btn-ghost">
        <SquareX class="h-5 w-5 text-primary" />
      </label>
    </div>
    <ul class="menu p-2 pb-0 flex-1 w-full">
      {#each menuAccount as item, i}
        <li>
          <div class="flex flex-row justify-between {item.active ? 'text-secondary-content bg-secondary dark:bg-primary dark:text-primary-content hover:text-neutral dark:hover:text-neutral-content' : ''}">
            <a href="{item.href}" class="w-full grow">
              <div class="flex flex-row justify-between items-center w-full h-full">
                <div class="flex flex-row items-center w-full">
                  <DarkModeImage image={{ src: item.icon, name: item.title, reverse: item.active }} classes="h-6 w-6"/>
                  <span class="px-2">{item.title}</span>
                </div>
              </div>
            </a>
            {#if i === 0}
              <div>
                <LanguageSwitcher size="4" buttonSize="btn-sm" alignment="dropdown-bottom dropdown-end"/>
              </div>
            {/if}
          </div>
        </li>
      {/each}
    </ul>

  </div>

</aside>