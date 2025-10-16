<script lang="ts">
  import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-svelte';
  import ChatbotConfigForm from "$lib/components/ChatbotConfigForm.svelte";
  import { getLocale } from "$lib/paraglide/runtime.js";
	import type { seoTags } from "$lib/datatypes";
	import { page } from "$app/state";
	import SeoTags from "$lib/components/SeoTags.svelte";
	import { homepage_aitool_chatbot_extendedtitle, homepage_aitool_chatbot_description, dashboard_aitool_autograder_classes, dashboard_aitool_autograder_classtitle, dashboard_aitool_chatbot_chatbot, dashboard_aitool_chatbot_preview_header } from '$lib/paraglide/messages';

  const lang = getLocale();
	
  const seo: seoTags = {
		title: homepage_aitool_chatbot_extendedtitle(),
		metaDescription: homepage_aitool_chatbot_description()  ,
		image: `/homepage/chatbot-${lang}.webp`,
		slug: page.url.pathname,
		canonical: page.url.pathname,
	};
</script>

<svelte:head>
  <script src="https://www.lupinlearn.org/chatbot/chatbot-widget.iife.js?websiteId=MYWEBSITE&open=true&position=45:-50:480:500"></script>
</svelte:head>

<SeoTags {seo}/>
<section class="bg-base-300 flex flex-col h-screen">
  <div class="overflow-auto">
    <div class="p-4 pb-2 flex flex-row items-center gap-4">
      <div class="rtl:hidden"><ArrowLeftIcon class="h-6"/></div>
      <div class="ltr:hidden"><ArrowRightIcon class="h-6"/></div>
      <div class="breadcrumbs text-xl font-semibold">
        <ul>
          <li>
            <a href="/">{dashboard_aitool_autograder_classes()}</a>
          </li>
          <li>
            <a href="/">{dashboard_aitool_autograder_classtitle()}</a>
          </li>
          <li>
            <a href="/">{dashboard_aitool_chatbot_chatbot()}</a>
          </li>
        </ul>
      </div>
    </div>
    <div class="px-4 grid grid-cols-2 gap-2 rtl:grid-cols-2 rtl:gap-2 rtl:order-last">
      <div class="card bg-base-100 shadow-md m-2">
        <div class="card-body">
          <ChatbotConfigForm />
        </div>
      </div>
      <div class="card bg-base-100 shadow-md m-2">
        <div class="card-body">
          <h3 class="font-semibold pb-4">{dashboard_aitool_chatbot_preview_header()}</h3>
        </div>
      </div>
    </div>
  </div>
</section>

