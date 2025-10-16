<script lang="ts">
	import "../app.css";
	import LogRocket from "$lib/components/LogRocket/LogRocket.svelte";
	import Partytown from "$lib/components/Partytown.svelte";
	import { tenant } from "$lib/tenant";
	import { onMount } from "svelte";
	import type { LayoutData } from "./$types";
	
	interface Props {
		data: LayoutData;
		children?: import('svelte').Snippet;
	}

	let { data, children }: Props = $props();
	
	// Preserve theme across DOM changes
	onMount(() => {
		// Create a MutationObserver to watch for theme changes
		const observer = new MutationObserver(() => {
			const savedTheme = localStorage.getItem('theme');
			if (savedTheme) {
				const currentTheme = document.documentElement.getAttribute('data-theme');
				if (currentTheme !== savedTheme) {
					document.documentElement.setAttribute('data-theme', savedTheme);
				}
			}
		});
		
		// Observe changes to the html element's attributes
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-theme']
		});
		
		return () => observer.disconnect();
	});
	
</script>
<svelte:head>
	{#if tenant.config}
		<!-- Dynamic favicon based on tenant -->
		<link rel="icon" href="{tenant.config.favicon}" />
		<script type="application/ld+json">
			{
				"@context": "https://schema.org",
				"@type": "Organization",
				"name": "{tenant.config.displayName}",
				"url": "{tenant.config.domain}",
				"logo": "{tenant.config.domain}{tenant.config.logo}"
			}
		</script>
	{/if}
</svelte:head>
<!-- Remove ParaglideJS wrapper as it's no longer needed in Paraglide 2.0 -->
<Partytown />
<LogRocket />
{@render children?.()}
