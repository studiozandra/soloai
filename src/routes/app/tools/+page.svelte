<script lang="ts">
  import AIToolCard from '$lib/components/AIToolCard.svelte';
  import { Search,  } from 'lucide-svelte';
  import { aiTools } from '$lib/services/aitools';
	import DarkModeImage from '$lib/components/DarkModeImage.svelte';
	import SeoTags from '$lib/components/SeoTags.svelte';
  import type { seoTags } from '$lib/datatypes';
	import { getLocale } from '$lib/paraglide/runtime.js';
  import { page } from '$app/state';
	import { homepage_seo_title, homepage_seo_description, dashboard_search_label, dashboard_search_teacher, dashboard_search_student, dashboard_favorites_label, dashboard_recommendedforyou_label, dashboard_alltools_label, dashboard_alltools_new, dashboard_alltools_assignment, dashboard_alltools_lesson, dashboard_alltools_grading, dashboard_alltools_chat, dashboard_alltools_community, dashboard_alltools_student, dashboard_alltools_content, dashboard_alltools_Communication } from '$lib/paraglide/messages';
  
  let isOn=$state(false);
  const toggleSwitch = () => isOn=!isOn;
  const lang = getLocale();
	
  const seo: seoTags = {
		title: "40+ " + homepage_seo_title(),
		metaDescription: homepage_seo_description(),
		image: `/homepage/dashboard-${lang}.webp`,
		slug: page.url.pathname,
		canonical: page.url.pathname,
	};

  function updateTools() {
    return aiTools.map(updatedAiTool => {
      updatedAiTool.title = updatedAiTool.titleFn();
      updatedAiTool.description = updatedAiTool.descriptionFn();
      return updatedAiTool;
    });
  }

  // Use $derived to reactively update tools based on page URL
  const updatedAiTools = $derived(page.url.pathname ? updateTools() : []);
</script>

<SeoTags {seo}/>
<section class="bg-base-300 flex flex-col h-screen">
  <div id="tools-main" class="overflow-auto">
    <div class="p-4 flex flex-row items-center justify-between bg-primary w-full">
      <div>
        <!-- search box using tailwind and daisyui.com -->
        <label class="input input-primary flex items-center gap-2">
          <input type="text" class="border-0" placeholder="{dashboard_search_label()}" />
          <Search class="h-6 w-6" />
        </label>
      </div>
      <div class="hidden sm:inline">
        <div class="text-primary-content font-medium flex flex-row items-center gap-2">
          <p>{dashboard_search_teacher()}</p>
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div class="switch" class:isOn onclick={toggleSwitch}>
            <div class="handle"></div>
          </div>
          <p>{dashboard_search_student()}</p>
        </div>   
      </div>
    </div>
    <div class="p-4 flex flex-col items-start w-full">
      <h2 class="ll-home-h3 mb-2">{dashboard_favorites_label()}</h2>
      <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {#each updatedAiTools.filter((t:any) => t.favorite === "favorite-selected") as aiTool}
          <AIToolCard {aiTool} style={aiTool.favorite}/>
        {/each}
      </div>
    </div>
    <div class="p-4 flex flex-col items-start w-full">
      <h2 class="ll-home-h3 mb-2">{dashboard_recommendedforyou_label()}</h2>
      <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {#each updatedAiTools.filter((t:any) => t.favorite === "favorite").slice(0,3) as aiTool}
          <AIToolCard {aiTool} style={aiTool.favorite}/>
        {/each}
      </div>
    </div>
    <div class="p-4 flex flex-col items-start w-full">
      <h2 class="ll-home-h3">{dashboard_alltools_label()}</h2>
      <div class="flex flex-row items-start mb-2 w-full overflow-x-auto">
        <button class="btn btn-outline btn-primary btn-sm mr-2">
          <DarkModeImage image={{ src: '/icons/aitools/alltools.svg', name: 'All AI Tools', reverse: true }} classes="h-4 w-4"/> All
        </button>
        <button class="btn btn-accent btn-sm mr-2">{dashboard_alltools_new()}</button>
        <button class="btn btn-accent btn-sm mr-2">{dashboard_alltools_assignment()}</button>
        <button class="btn btn-accent btn-sm mr-2">{dashboard_alltools_lesson()}</button>
        <button class="btn btn-accent btn-sm mr-2">{dashboard_alltools_grading()}</button>
        <button class="btn btn-accent btn-sm mr-2">{dashboard_alltools_chat()}</button>
        <button class="btn btn-accent btn-sm mr-2">{dashboard_alltools_community()}</button>
        <button class="btn btn-accent btn-sm mr-2">{dashboard_alltools_student()}</button>
        <button class="btn btn-accent btn-sm mr-2">{dashboard_alltools_content()}</button>
        <button class="btn btn-accent btn-sm">{dashboard_alltools_Communication()}</button>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {#each updatedAiTools as aiTool}
          <AIToolCard {aiTool} style={aiTool.favorite}/>
        {/each}
      </div>
    </div>
  </div>
</section>

<style lang="postcss">
  .switch {
    width: 80px;
    height: 40px;
    background-color: rgba(255, 255, 255, 0.4);
    display: flex;
    justify-content: flex-start;
    border-radius: 50px;
    padding: 5px;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  .isOn{justify-content: flex-end;}
    
  .handle {
    width: 30px;
    height: 30px;
    background-color: white;
    border-radius: 50px;
  }
</style>