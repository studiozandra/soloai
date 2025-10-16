<script lang="ts">
  import BaseHero from '$lib/components/ui/BaseHero.svelte';
  import type { HeroContent } from '$lib/services/strapi';
  
  interface Props {
    heroContent?: HeroContent | null;
  }

  let { heroContent }: Props = $props();
</script>

{#if heroContent}
  <BaseHero {heroContent} buttonClass="btn btn-outline btn-secondary text-lg" />
{:else}
  <!-- Show a placeholder or loading state if no content -->
  <div class="bg-base-300 py-8 lg:py-20">
    <div class="container">
      <p class="text-center text-gray-500">Hero content not available</p>
    </div>
  </div>
{/if}
