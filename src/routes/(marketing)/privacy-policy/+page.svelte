<script lang="ts">
	import Tenant from '$lib/components/Tenant.svelte';
	import SeoTags from '$lib/components/SeoTags.svelte';
	import { type seoTags } from '$lib/datatypes';
	import { getLocale } from '$lib/paraglide/runtime';
	import { tenant } from '$lib/tenant';
	import { page } from '$app/state';
	import { homepage_seo_title, homepage_seo_description, bsos_homepage_seo_title, bsos_homepage_seo_description } from '$lib/paraglide/messages';

	const lang = getLocale();
	
	// Use $derived for reactive SEO tags based on tenant
	const seo = $derived<seoTags>(
		tenant.isTenant('bsos') ? {
			title: bsos_homepage_seo_title(),
			metaDescription: bsos_homepage_seo_description(),
			image: `/homepage/dashboard-${lang}.webp`,
			slug: page.url.pathname,
			canonical: page.url.pathname,
		} : {
			title: homepage_seo_title(),
			metaDescription: homepage_seo_description(),
			image: `/homepage/dashboard-${lang}.webp`,
			slug: page.url.pathname,
			canonical: page.url.pathname,
		}
	);
	
</script>

{#if seo}
	<SeoTags {seo}/>
{/if}

<!-- Privacy Policy - config-driven component loading -->
<Tenant component="PrivacyPolicy" />
