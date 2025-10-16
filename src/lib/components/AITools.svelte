<script lang="ts">
	import { aiTools } from '$lib/services/aitools';
	import AIToolCard from './AIToolCard.svelte';
	import { page } from '$app/state';
	import { homepage_section2_h2, homepage_section2_h2_subheadline, homepage_section2_block1_h3, homepage_section2_block1_p, homepage_section2_block1_button } from '$lib/paraglide/messages';

  function updateTools() {
    return [...aiTools, ...aiTools].map(updatedAiTool => {
      updatedAiTool.title = updatedAiTool.titleFn();
      updatedAiTool.description = updatedAiTool.descriptionFn();
      return updatedAiTool;
    });
  }

  // Use $derived to reactively update tools based on page URL
  const updatedAiTools = $derived(page.url.pathname ? updateTools() : []);
  const updatedAiToolsFaster = $derived(page.url.pathname ? updateTools().reverse() : []);
</script>

<section class="py-8 lg:py-20" id="aitools">
  <div class="container">
    <div class="flex flex-col items-center">
      <h2 class="ll-home-h2">{homepage_section2_h2()}</h2>
      <p class="ll-home-h2-subheading">
        {homepage_section2_h2_subheadline()}</p>
    </div>
    <div class="mt-8 lg:mt-12 rounded-lg bg-base-300 p-8 text-base-content lg:px-24 lg:py-14">
      <div class="grid items-center gap-8 md:grid-cols-3">
        <div class="inline-flex flex-col text-center md:text-start">
          <h3 class="ll-home-h3">
            {homepage_section2_block1_h3()}
          </h3>
          <p class="ll-home-h3-subheading">
            {homepage_section2_block1_p()}
          </p>

          <div class="mt-8 flex justify-center lg:justify-start">
            <a href="/products" class="link link-primary ">{homepage_section2_block1_button()}</a>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 md:col-span-2 h-max">
          <div class="column">
            <div class="cards scrolling-up-2x">
              {#each updatedAiTools as aiTool}
                <div class="m-4">
                  <AIToolCard {aiTool} style="arrows"/>
                </div>
              {/each}
            </div>
          </div>
          <div class="column hidden lg:inline">
            <div class="cards scrolling-up-1x">
              {#each updatedAiToolsFaster as aiTool}
                <div class="m-4">
                  <AIToolCard {aiTool} style="arrows"/>
                </div>
              {/each}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<style lang="postcss">
  @keyframes scroll-up {
    from {
      transform: translateY(0);
    }
    to {
      transform: translateY(-50%);
    }
  }

  @keyframes scroll-down {
    from {
      transform: translateY(-50%);
    }
    to {
      transform: translateY(0);
    }
  }
  
  .column {
    flex: 1;
    overflow: hidden;
    height: 300px; /* Adjust the height as needed */
    position: relative;
  }

  .cards {
    position: absolute;
    width: 100%;
    height: 3000px; /* To accommodate the duplicated cards */
  }

  .cards.scrolling-up-1x {
    animation: scroll-up 60s linear infinite;
  }

  .cards.scrolling-up-2x {
    animation: scroll-up 80s linear infinite;
  }

</style>
