<script lang="ts">
	import { topbar_home, topbar_benefits, topbar_aitools, topbar_pricing, topbar_faq, topbar_download } from "$lib/paraglide/messages";
  import { localizeUrl } from '$lib/paraglide/runtime';
	import { tenant } from '$lib/tenant';

  interface Props {
    classes?: string;
    onItemClick?: () => void;
  }

  let { classes = "", onItemClick }: Props = $props();
  
  const handleClick = () => {
    if (onItemClick) {
      onItemClick();
    }
  };
</script>

<li><a href="{localizeUrl('/').toString()}#home" class="{classes}" onclick={handleClick}>{topbar_home()}</a></li>
<li><a href="{localizeUrl('/').toString()}#benefits" class="{classes}" onclick={handleClick}>{topbar_benefits()}</a></li>
{#if tenant.isTenant('lupinlearn')}
  <li><a href="{localizeUrl('/').toString()}#aitools" class="{classes}" onclick={handleClick}>{topbar_aitools()}</a></li>
{:else if tenant.isTenant('bsos')}
  <li><a href="{localizeUrl('/').toString()}#download" class="{classes}" onclick={handleClick}>{topbar_download()}</a></li>
{/if}
<li><a href="{localizeUrl('/').toString()}#pricing" class="{classes}" onclick={handleClick}>{topbar_pricing()}</a></li>
<li><a href="{localizeUrl('/').toString()}#faq" class="{classes}" onclick={handleClick}>{topbar_faq()}</a></li>
