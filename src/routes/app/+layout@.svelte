<script lang="ts">
	import { Menu } from 'lucide-svelte';
	import LanguageSwitcher from '$lib/components/LanguageSwitcher.svelte';
	import Tenant from '$lib/components/Tenant.svelte';
	import type { LayoutData } from './$types';

  interface Props {
    data: LayoutData;
    children?: import('svelte').Snippet;
  }

  let { data, children }: Props = $props();
</script>

<div class="drawer lg:drawer-open">
  <input id="dashboard-drawer" type="checkbox" class="drawer-toggle" />
  <div class="drawer-content flex flex-col">
    <!-- Navbar for mobile -->
    <div class="w-full navbar bg-base-300 lg:hidden">
      <div class="w-full flex flex-row justify-between items-center">
        <div>
          <label for="dashboard-drawer" aria-label="open sidebar" class="btn btn-square btn-ghost">
            <!-- Hamburger Icon -->
            <Menu class="h-10"/>
          </label>
        </div>
        <div>
          <ul class="menu flex flex-row items-center justify-end">
            <LanguageSwitcher size="4" buttonSize="btn-sm" alignment="dropdown-bottom dropdown-end"/>
          </ul>
        </div>
      </div>
    </div>
    <!-- Page content -->
      <div>
        {@render children?.()}
      </div>
  </div>
  <div class="drawer-side z-20">
    <!-- App Side Menu - config-driven with props -->
    <Tenant component="AppSideMenu" props={{ data }} />
  </div>
</div>