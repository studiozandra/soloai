<script lang="ts">
  import { PUBLIC_BASE_URL } from '$env/static/public';
	import type { seoTags } from '$lib/datatypes';
	import { tenant } from '$lib/tenant';

  interface Props {
    seo: Partial<seoTags>;
  }

  let { seo }: Props = $props();

</script>

<svelte:head>
  {#if seo.title}
    <title>{seo.title}</title>
    <meta property="og:title" content={seo.title} />
    <meta name="twitter:title" content={seo.title} />
  {/if}

  {#if seo.metaDescription}
    <meta name="description" content={seo.metaDescription} />
    <meta property="og:description" content={seo.metaDescription} />
    <meta name="twitter:description" content={seo.metaDescription} />
  {/if}

  {#if seo.image}
    <meta property="og:image" content={`${PUBLIC_BASE_URL}${seo.image}`} />
    <meta name="twitter:image" content={`${PUBLIC_BASE_URL}${seo.image}`} />
  {/if}

  {#if tenant?.config?.displayName}
    <meta property="og:site_name" content={tenant.config.displayName} />
  {/if}

  {#if seo.slug}
    <meta property="og:url" content={`${PUBLIC_BASE_URL}${seo.slug}`} />
  {/if}

  <meta property="og:type" content={seo.type ?? 'website'} />
  <meta name="twitter:card" content="summary_large_image" />
  {#if tenant?.config?.name}
    <meta name="twitter:site" content={`@${tenant.config.name}`} />
  {/if}

  {#if seo.geo}
    {#if seo.geo.position}<meta name="geo.position" content={seo.geo.position} />{/if}
    {#if seo.geo.placename}<meta name="geo.placename" content={seo.geo.placename} />{/if}
    {#if seo.geo.region}<meta name="geo.region" content={seo.geo.region} />{/if}
  {/if}

  {#if seo.canonical}
    <link rel="canonical" href={`${PUBLIC_BASE_URL}${seo.canonical}`} />
  {/if}

  {#if seo.robots}
    <meta name="robots" content={seo.robots} />
  {:else}
    <meta name="robots" content="index, follow" />
  {/if}
</svelte:head>
