<script lang="ts">
	import Tenant from '$lib/components/Tenant.svelte';
  import { tenant } from '$lib/tenant';
  import { localizeUrl } from '$lib/paraglide/runtime';
  interface Props {
    classes?: string;
    href?: string;
    size?: "small" | "large";
  }

  let { classes = "", href = "/", size = "small" }: Props = $props();
  let localizedUrl = $derived(localizeUrl(href).toString());

  const sizes = [
    {size: "small", logo: "h-16", text: "text-3xl", top: "-0.6rem", distanceTop: "top-5", distanceLeft: "left-1"},
    {size: "large", logo: "h-32", text: "text-7xl", top: "-1.3rem", distanceTop: "top-10", distanceLeft: "left-2.5"}
  ]
  const selectedSize = $derived(sizes.find(s => s.size === size)!);
</script>

{#if tenant.config}
  <a href="{localizedUrl}" class="{classes} flex-row items-center gap-2">
    <img src={tenant.config.logo} alt={tenant.config.logoAlt} class={selectedSize.logo}/>
    <div class="{selectedSize.text} font-extrabold relative mr-8" style="top: {selectedSize.top}">
      <!-- Name component - config-driven with props -->
      <Tenant 
        component="Name" 
        props={{ distanceLeft: selectedSize.distanceLeft, distanceTop: selectedSize.distanceTop }} 
      />
    </div>
  </a>
{/if}