<script lang="ts">
  import { ArrowLeft, ArrowRight, Star, Settings} from 'lucide-svelte';
	import DarkModeImage from "./DarkModeImage.svelte";
	import { goto } from '$app/navigation';
	import { tenant } from '$lib/tenant';

  interface Props {
    aiTool: {href?: string, icon: string, title: string, description: string, favorite?: string};
    style?: string;
  }

  let { aiTool, style = "" }: Props = $props();

  function handleClick(event: Event) {
    if (aiTool.href) goto(aiTool.href);
  }
</script>
  <div class="card card-normal bg-base-100 dark:bg-gray-800 card-border cursor-pointer hover:shadow-[0_0_15px_rgba(59,130,246,0.5)] dark:hover:shadow-[0_0_10px_rgba(59,130,246,0.6)] transition-all duration-300 ease-in-out hover:scale-103">
    <div class="flex flex-col">
      <div class="flex flex-row items-center justify-start px-2 pt-2">
        {#if tenant.isTenant('lupinlearn')}
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div onclick={handleClick} role="button" tabindex="0">
            <DarkModeImage image={aiTool} classes="h-5 w-5 mr-2 mb-1"/>
          </div>
        {/if}
        <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <h4 class="ltr:pl-0 rtl:pr-2 text-lg font-bold" onclick={handleClick}>{aiTool.title}</h4>
        <div class="ltr:ml-auto rtl:mr-auto">
          {#if tenant.isTenant('bsos')}
            <button class="btn btn-sm bg-green-600 text-white" aria-label="Shortcut">{aiTool.icon} <Settings class="pl-2"></Settings></button>
          {/if}
          {#if style === "arrows"}
            <a class="btn btn-circle btn-sm" aria-label="Details" href="{aiTool.href}">
              <ArrowRight class="rtl:hidden text-lg"></ArrowRight>
              <ArrowLeft class="ltr:hidden text-lg"></ArrowLeft>
            </a>
          {:else if style === "favorite"}
              <button class="btn btn-circle btn-sm" aria-label="Details">
                <Star class="text-lg"></Star>
              </button>
          {:else if style === "favorite-selected"}
            <button class="btn btn-circle btn-sm" aria-label="Details">
              <Star class="text-lg text-primary" fill="#0068FF"></Star>
            </button>                
          {/if}
        </div>
      </div>
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="p-2 flex flex-row items-end" onclick={handleClick}>
        <p class="text-sm">
          {aiTool.description}
        </p>
      </div>
    </div>
  </div>
