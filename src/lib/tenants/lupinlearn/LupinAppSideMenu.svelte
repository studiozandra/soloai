<script lang="ts">
  import type { LayoutData } from "../../../routes/app/$types";
	import { SquareX } from "lucide-svelte";
	import Logo from "$lib/components/Logo.svelte";
	import DarkModeImage from "$lib/components/DarkModeImage.svelte";
	import LanguageSwitcher from "$lib/components/LanguageSwitcher.svelte";
	import { page } from "$app/state";
	import { aiTools } from "$lib/services/aitools";
	import { dashboard_account_label, dashboard_account_creditsleft, dashboard_share_referral, dashboard_share_love, dashboard_share_training, dashboard_alltools_viewalltools, dashboard_alltools_label, dashboard_favorites_label, dashboard_share_label } from "$lib/paraglide/messages";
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

  // Use $derived for reactive menu items - they will update when dependencies change
  let menuFavorites = $derived(
    aiTools
      .filter(tool => tool.favorite === "favorite-selected")
      .map(item => ({
        ...item,
        title: item.titleFn(),
        href: localizeUrl(item.href).toString(),
        active: isMatchingPath(page.url.pathname, item.href)
      }))
  );

  let menuAccount = $derived([
    { 
      name: dashboard_account_label(), 
      title: dashboard_account_label(), 
      titleFn: dashboard_account_label, 
      href: localizeUrl('/app/account').toString(), 
      icon: '/icons/account/user-settings.svg', 
      active: isMatchingPath(page.url.pathname, '/app/account')
    },
    { 
      name: Math.round(credits.creditsLeft).toLocaleString() + " " + dashboard_account_creditsleft(), 
      title: Math.round(credits.creditsLeft).toLocaleString() + " " + dashboard_account_creditsleft(), 
      titleFn: () => (Math.round(credits.creditsLeft).toLocaleString() + " " + dashboard_account_creditsleft()), 
      href: localizeUrl('/app/account/credits').toString(), 
      icon: '/icons/account/credits.svg', 
      active: isMatchingPath(page.url.pathname, '/app/account/credits')
    }
  ]);

  let menuShare = $derived([
    { 
      title: dashboard_share_referral(), 
      titleFn: dashboard_share_referral, 
      href: localizeUrl('/app/referral').toString(), 
      icon: '/icons/share/love.svg', 
      active: isMatchingPath(page.url.pathname, '/app/referral')
    },
    { 
      title: dashboard_share_love(), 
      titleFn: dashboard_share_love, 
      href: localizeUrl('/app/share').toString(), 
      icon: '/icons/share/share.svg', 
      active: isMatchingPath(page.url.pathname, '/app/share')
    },
    { 
      title: dashboard_share_training(), 
      titleFn: dashboard_share_training, 
      href: localizeUrl('/app/training').toString(), 
      icon: '/icons/share/certificate.svg', 
      active: isMatchingPath(page.url.pathname, '/app/training')
    }
  ]);

  let menuAllTools = $derived([
    { 
      name: dashboard_alltools_viewalltools(), 
      title: dashboard_alltools_viewalltools(), 
      titleFn: dashboard_alltools_viewalltools, 
      href: localizeUrl('/app/tools').toString(), 
      icon: '/icons/aitools/alltools.svg', 
      active: isMatchingPath(page.url.pathname, '/app/tools')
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
<aside class="w-64 bg-base-100 text-base-content flex flex-col justify-between h-full">
  <div>
    <div class="p-2 pb-4">
      <Logo classes="flex justify-start md:justify-center" href="/"/>
    </div>
    <!-- Close button -->
    <div class="absolute right-0 top-0 lg:hidden">
      <label for="dashboard-drawer" class="btn btn-square btn-ghost">
        <SquareX class="h-7 w-7 text-primary" />
      </label>
    </div>
    <h2 class="divider menu-title my-2">{dashboard_alltools_label()}</h2>
    <ul class="menu p-2 flex-1 w-full">
      {#each menuAllTools as item}
        <li>
          <a href="{item.href}" class="{item.active ? 'text-secondary-content bg-secondary dark:bg-primary dark:text-primary-content hover:text-neutral dark:hover:text-neutral-content' : ''}">
            <div class="flex flex-row justify-between items-center">
              <div class="flex flex-row items-center">
                <DarkModeImage image={item} classes="h-6 w-6"/>
                <span class="px-2">{item.title}</span>
              </div>
            </div>
          </a>
        </li>
      {/each}
    </ul>
    <h2 class="divider menu-title my-2">{dashboard_favorites_label()}</h2>
    <ul class="menu p-2 flex-1 w-full">
      {#each menuFavorites as item}
      <li>
        <a href="{item.href}" class="{item.active ? 'text-secondary-content bg-secondary dark:bg-primary dark:text-primary-content hover:text-neutral dark:hover:text-neutral-content' : ''}">
        <div class="flex flex-row justify-between items-center">
          <div class="flex flex-row items-center">
            <DarkModeImage image={item} classes="h-6 w-6"/>
            <span class="px-2">{item.title}</span>
          </div>
        </div>
        </a>
      </li>
    {/each}
    </ul>
    <h2 class="divider menu-title my-2">{dashboard_share_label()}</h2>
    <ul class="menu p-2 flex-1 w-full">
      {#each menuShare as item}
        <li>
          <a href="{item.href}" class="{item.active ? 'text-secondary-content bg-secondary dark:bg-primary dark:text-primary-content hover:text-neutral dark:hover:text-neutral-content' : ''}">
            <div class="flex flex-row justify-between items-center">
              <div class="flex flex-row items-center">
                <DarkModeImage image={item} classes="h-6 w-6"/>
                <span class="px-2">{item.title}</span>
              </div>
            </div>
          </a>
        </li>
      {/each}
    </ul>
  </div>
  <div class="pb-2">
    <h2 class="divider menu-title my-2">{dashboard_account_label()}</h2>
    <ul class="menu p-2 pb-0 flex-1 w-full">
      {#each menuAccount as item, i}
        <li>
          <div class="flex flex-row justify-between {item.active ? 'text-secondary-content bg-secondary dark:bg-primary dark:text-primary-content hover:text-neutral dark:hover:text-neutral-content' : ''}">
            <a href="{item.href}" class="w-full grow">
              <div class="flex flex-row justify-between items-center w-full h-full">
                <div class="flex flex-row items-center w-full">
                  <DarkModeImage image={item} classes="h-6 w-6"/>
                  <span class="px-2">{item.title}</span>
                </div>
              </div>
            </a>
            {#if i === 0}
              <div>
                <LanguageSwitcher size="4" buttonSize="btn-sm" alignment="dropdown-top dropdown-end"/>
              </div>
            {/if}
          </div>
        </li>
      {/each}
    </ul>
  </div>
</aside>