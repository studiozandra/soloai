<script lang="ts">
  import { Menu, SquareX } from 'lucide-svelte';
  import LanguageSwitcher from './LanguageSwitcher.svelte';
	import Logo from './Logo.svelte';
	import MenuItems from './MenuItems.svelte';
	import TopMenuAlert from './TopMenuAlert.svelte';
	import { homepage_deal, topbar_signup, topbar_login, topbar_aitools } from '$lib/paraglide/messages';
	import { localizeUrl } from '$lib/paraglide/runtime';
	import { authClient } from '$lib/auth/client';
	import { tenant } from '$lib/tenant';
	import type { HomepageAlert } from '$lib/services/strapi-types';

  interface Props {
    alert?: HomepageAlert | null;
  }

  let { alert }: Props = $props();
  let showBanner = $state(true);
  
  // State for controlling the mobile drawer
  let drawerOpen = $state(false);
  
  // Function to close the drawer
  const closeDrawer = () => {
    drawerOpen = false;
  };
  
  // Use Better Auth's reactive session store - must be called after props
  const session = authClient.useSession();
  const isAuthenticated = $derived(!!$session.data);
  let appToolsUrl = $derived(localizeUrl('/app/tools').toString());
  let primaryButtonText = $derived(isAuthenticated ? topbar_aitools() : topbar_signup());
  let secondaryButtonText = $derived(isAuthenticated ? topbar_aitools() : topbar_login());
</script>


<div id="navbar" class="sticky top-0 z-10">
  {#if showBanner}
    <TopMenuAlert 
      {alert} 
      fallbackContent={`${homepage_deal()} 🚀`}
      onClose={() => showBanner = false}
    />
  {/if}
  <div class="container">
    <nav class="px-0 py-2 min-h-16 flex flex-row items-center justify-between">
      <div class="gap-2">
        <div class="flex-none lg:hidden">
          <button 
            type="button" 
            aria-label="open sidebar" 
            class="btn btn-square btn-ghost" 
            onclick={() => drawerOpen = true}
            onkeydown={(e) => e.key === 'Enter' && (drawerOpen = true)}
          >
            <Menu class="h-10"/>
          </button>
        </div>

        <!-- Navbar Brand logo -->
        <Logo classes="hidden lg:flex" href="{localizeUrl('/').toString()}#home"/>
      </div>

      <div class="hidden lg:flex flow-row items-center">
        <ul class="menu menu-horizontal menu-sm gap-2 px-2 font-medium">
          <MenuItems classes="text-lg hover:bg-primary hover:text-primary-content"/>
        </ul>
      </div>
      
      <div class="lg:hidden ml-9">
        <a href="{localizeUrl('/').toString()}#home" class="lg:hidden" aria-label="Go Home">
          {#if tenant.config}
            <img src={tenant.config.logo} alt={tenant.config.logoAlt} class="h-8"/>
          {/if}
        </a>
      </div>

      <div class="flex flow-row items-center gap-3">
        <div class="hidden lg:flex"><LanguageSwitcher size="5"/></div>
        {#if !isAuthenticated}
          <a href="{appToolsUrl}" class="btn btn-outline btn-primary btn-xs sm:btn-sm">{primaryButtonText}</a>
        {/if}
        <a href="{appToolsUrl}" class="btn btn-outline btn-secondary btn-xs sm:btn-sm hidden lg:flex">{secondaryButtonText}</a>
      </div>
    </nav>

    <!-- sm screen menu (drawer) -->
    <div class="drawer z-10">
      <input id="my-drawer" type="checkbox" class="drawer-toggle" bind:checked={drawerOpen} />
      <div class="drawer-side">
        <label for="my-drawer" aria-label="close sidebar" class="drawer-overlay"></label>
        <ul class="menu min-h-full w-80 gap-2 p-4 bg-base-200 text-base-content">
          <!-- Navbar Brand logo -->
          <li class="font-medium">
            <Logo classes="flex" href="{localizeUrl('/').toString()}#home"/>
          </li>
          <!-- Close button -->
          <li class="absolute right-0 top-0">
            <button class="btn btn-square btn-ghost" onclick={closeDrawer}>
              <SquareX class="h-7 w-7 text-primary" />
            </button>
          </li>
          <li>
            <div class="flex flex-row justify-between" style="background: none;">
              <div class="flex-grow"><a href="{appToolsUrl}" class="w-[100%] btn btn-outline btn-primary btn-sm">{secondaryButtonText}</a></div>
              <div class="flex-shrink"><LanguageSwitcher size="4" buttonSize="2" alignment="dropdown-end"/></div>
            </div>
          </li>
          <!-- <li><a href="/#navbar" class="hover:bg-primary hover:text-primary-content">NavBar</a></li> -->
          <MenuItems classes="hover:bg-primary hover:text-primary-content" onItemClick={closeDrawer}/>
        </ul>
      </div>
    </div>
  </div>
</div>