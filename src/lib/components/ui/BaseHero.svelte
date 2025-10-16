<script lang="ts">
  import CardBody from '$lib/components/ui/ThreeDCardEffect/CardBody.svelte';
  import CardContainer from '$lib/components/ui/ThreeDCardEffect/CardContainer.svelte';
  import CardItem from '$lib/components/ui/ThreeDCardEffect/CardItem.svelte';
  import { localizeUrl } from '$lib/paraglide/runtime';
  import { onMount } from 'svelte';
  import { marked } from 'marked';
  import type { HeroContent } from '$lib/services/strapi-types';

  let { 
    heroContent, 
    buttonClass = 'btn btn-primary btn-outline text-lg',
    sectionId = 'home'
  } = $props<{
    heroContent: HeroContent;
    buttonClass?: string;
    sectionId?: string;
  }>();
  
  let isMouseEntered = $state(false);
  let imageVersion = $state('-mobile');
  
  onMount(() => {
    const width = window.innerWidth;
    if (width >= 600) {
      imageVersion = '';
    }
  });

  // Derive heroContent with processed values
  const heroContentDerived = $derived.by(() => {
    if (!heroContent) return null;
    
    // Process image source based on mobile/desktop view
    let processedImage = heroContent.heroImageUrl;
    if (processedImage && !processedImage.startsWith('http')) {
      // For local images, add the version suffix for mobile/desktop
      processedImage = processedImage.replace(/(\.\w+)$/, `${imageVersion}$1`);
    }
    
    return {
      ...heroContent,
      headline: marked.parseInline(heroContent.headline || ''),
      heroImageUrl: processedImage
    };
  });
</script>

<section class="bg-base-300 py-8 lg:py-20" id={sectionId}>
  <div class="container grid gap-12 lg:grid-cols-2">
    <div class="flex flex-col justify-between">
      <h1 class="ll-home-h1">
        {@html heroContentDerived?.headline || ''}
      </h1>
      <h2 class="py-6">
        {heroContentDerived?.subheadline || ''}
      </h2>
      {#if heroContentDerived?.ctaButton?.text && heroContentDerived?.ctaButton?.url}
        <div>
          <a 
            href="{localizeUrl(heroContentDerived.ctaButton.url).toString()}" 
            class={buttonClass} 
            target={heroContentDerived.ctaButton.openInNewTab ? '_blank' : undefined}
          >
            {heroContentDerived.ctaButton.text}
          </a>
        </div>
      {/if}
    </div>
    <div>
      <CardContainer bind:isMouseEntered>
        <CardBody className="w-auto h-auto">
          <CardItem {isMouseEntered} translateZ="100" className="w-full rounded-xl">
              <img
                alt={heroContentDerived?.imageAlt || ''}
                class="hover:shadow-[0_0_20px_rgba(59,130,246,0.5)] dark:hover:shadow-[0_0_15px_rgba(59,130,246,0.6)] dark:border-white/[0.8] border-black/[0.2] rounded-xl border-2 transition-all duration-300"
                src={heroContentDerived?.heroImageUrl || ''}
                width="600"
                height="400"
              />
          </CardItem>
        </CardBody>
      </CardContainer>
    </div>
  </div>
</section>