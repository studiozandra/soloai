<script lang="ts">
	import { bsosShortcuts } from '$lib/services/bsos_shortcuts';
	import AIToolCard from '$lib/components/AIToolCard.svelte';
	import { page } from '$app/state';
	import { bsos_homepage_section2_h2, bsos_homepage_section2_h2_subheadline, bsos_homepage_section2_block1_h3, bsos_homepage_section2_block1_p, bsos_homepage_section2_block1_button } from '$lib/paraglide/messages';

  $effect(() => {
    if (page) {
      bsosShortcuts.forEach(bsosShortcut => {
        bsosShortcut.title = bsosShortcut.titleFn();
        bsosShortcut.description = bsosShortcut.descriptionFn();
      });
    }
  });
</script>

<section class="py-8 lg:py-20" id="download">
  <div class="container">
    <div class="flex flex-col items-center">
      <h2 class="ll-home-h2">{bsos_homepage_section2_h2()}</h2>
      <p class="ll-home-h2-subheading">
        {bsos_homepage_section2_h2_subheadline()}</p>
    </div>
    <div class="mt-8 lg:mt-12 rounded-lg bg-base-300 p-8 text-base-content lg:px-24 lg:py-14">
      <div class="grid items-center gap-8 md:grid-cols-3">
        <div class="inline-flex flex-col text-center md:text-start">
          <h3 class="ll-home-h3">
            {bsos_homepage_section2_block1_h3()}
          </h3>
          <p class="ll-home-h3-subheading">
            {bsos_homepage_section2_block1_p()}
          </p>

          <div class="mt-8 flex justify-center lg:justify-start">
            <a href="https://chromewebstore.google.com/detail/be-smart-on-social-effort/jbbcjbklbhncdbmodibjgfghdopikgko" class="btn link link-primary" target="_blank">{bsos_homepage_section2_block1_button()}</a>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 md:col-span-2 h-max">
          <div class="column">
            <div class="cards scrolling-up-2x">
              {#each [...bsosShortcuts, ...bsosShortcuts] as shortcut}
                <div class="m-4">
                  <AIToolCard aiTool={shortcut}/>
                </div>
              {/each}
            </div>
          </div>
          <div class="column hidden lg:inline">
            <div class="cards scrolling-up-1x">
              {#each [...bsosShortcuts.reverse(),...bsosShortcuts.reverse()] as shortcut}
                <div class="m-4">
                  <AIToolCard aiTool={shortcut}/>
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
