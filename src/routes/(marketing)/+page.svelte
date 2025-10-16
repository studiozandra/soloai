<script lang="ts">
	import Benefits from '$lib/components/Benefits.svelte';
	import FAQ from '$lib/components/FAQ.svelte';
	import AITools from '$lib/components/AITools.svelte';
	import SeoTags from '$lib/components/SeoTags.svelte';
	import Tenant from '$lib/components/Tenant.svelte';
	import type { seoTags } from '$lib/datatypes';
	import { getLocale } from "$lib/paraglide/runtime.js";
	import { page } from '$app/state';
	import { tenant } from '$lib/tenant';
	import { homepage_seo_title, homepage_seo_description, bsos_homepage_seo_title, bsos_homepage_seo_description } from '$lib/paraglide/messages';
	import type { PageData } from './$types';

	interface Props {
		data: PageData;
	}

	let { data }: Props = $props();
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


<!-- Hero Section - config-driven with Strapi content (loads immediately) -->
<Tenant component="Hero" props={{ heroContent: data.heroContent }} />

<!-- Benefits - now using streamed Strapi Featured Section content (loads async) -->
<Benefits featuredSectionPromise={data.streamed.featuredSection} />

<!-- Middle Section - tenant-specific -->
<Tenant>
	{#snippet lupinlearn()}
		<AITools />
	{/snippet}
	{#snippet bsos()}
		<Tenant component="Download" />
	{/snippet}
</Tenant>

<!-- Pricing Section - config-driven -->
<Tenant component="Pricing" />

<!-- FAQ - shared across tenants, using streamed Strapi FAQ Section content -->
<FAQ faqSectionPromise={data.streamed.faqSection} />
