<script lang="ts">
	import CardElement from "$lib/components/app/CardElement.svelte";
	import HandsontableDemo from "$lib/components/Handsontable/Handsontable.svelte";
  import Handsontable from 'handsontable/base';
  import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-svelte';
  import * as hotTableData from "./Handsontable-data";
  import * as hotTableHeaders from "./Handsontable-headers";
	import { getMaxEstimatedHeaderWidth } from "$lib/utils";
  import { getLocale } from "$lib/paraglide/runtime.js";
	import type { seoTags } from "$lib/datatypes";
	import { page } from "$app/state";
	import SeoTags from "$lib/components/SeoTags.svelte";
	import { homepage_aitool_autograder_extendedtitle, homepage_aitool_autograder_description, dashboard_aitool_autograder_classes, dashboard_aitool_autograder_classtitle, dashboard_aitool_autograder_assignments, dashboard_aitool_autograder_assignmenttitle, dashboard_aitool_autograder_assignmentdescription, dashboard_aitool_autograder_card1_title, dashboard_aitool_autograder_card1_description, dashboard_aitool_autograder_card2_title, dashboard_aitool_autograder_card2_description, dashboard_aitool_autograder_card3_title, dashboard_aitool_autograder_card3_description, dashboard_aitool_autograder_card4_title, dashboard_aitool_autograder_card4_description, dashboard_aitool_autograder_card5_title, dashboard_aitool_autograder_card5_description, dashboard_aitool_autograder_card6_title, dashboard_aitool_autograder_card6_description, dashboard_aitool_autograder_studentsubmissions } from "$lib/paraglide/messages";

  const lang = getLocale();
	
  const seo: seoTags = {
		title: homepage_aitool_autograder_extendedtitle(),
		metaDescription: homepage_aitool_autograder_description(),
		image: `/homepage/autograder-${lang}.webp`,
		slug: page.url.pathname,
		canonical: page.url.pathname,
	};

  function formatHeaders(column: string, index: number) {
    const length = getMaxEstimatedHeaderWidth(column, 10) + 15;
    switch (index) {
      case 6:
        return length + 50;
      case 7:
        return length + 250;
      case 8:
        return length + 20;
      default:
        return length;
    }
  }
  const columns: Handsontable.ColumnSettings[] = [
    { type: 'checkbox', data: 0, className: 'htCenter' },
    { type: 'text', data: 1 },
    { type: 'text', data: 2 },
    { type: 'numeric', data: 3, className: 'htCenter' },
    { type: 'numeric', data: 4, className: 'htCenter' },
    { type: 'numeric', data: 5, className: 'htCenter' },
    { type: 'text', data: 6 },
    { type: 'text', data: 7, className: 'htMiddle' },
    { type: 'text', data: 8, renderer: (_instance, td, _row, _col, _prop, value) => {
      td.innerHTML = '<div class="text-center"><select name="action" class="text-sm border-none p-0 pr-8"><option value="details">Details</option><option value="re-grade">Re-Grade</option><option value="view">View</option><option value="delete">Delete</option></select></div>';
    }}, 
  ]

  let data = { hotTableData, hotTableHeaders, formatHeaders, columns };

</script>

<SeoTags {seo}/>
<section class="bg-base-300 flex flex-col h-screen">
  <div class="overflow-auto pb-48 md:pb-0">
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
            <a href="/">{dashboard_aitool_autograder_assignments()}</a>
          </li>
          <li>
            <a href="/">{dashboard_aitool_autograder_assignmenttitle()}</a>
          </li>
        </ul>
      </div>
    </div>
    <div class="px-4 py-2 flex flex-row items-start w-full">
      <p class="text-sm">{@html dashboard_aitool_autograder_assignmentdescription()}</p>
    </div>
    <div class="px-4 pt-8 pb-4 flex flex-col lg:flex-row gap-2 justify-between">
      <div class="flex flex-row flex-wrap items-start gap-2 lg:gap-4">
        <CardElement element="{{title: dashboard_aitool_autograder_card1_title(), description: dashboard_aitool_autograder_card1_description(), icon: '/images/data-models.jpg', href:"./instructions", type: "Edit"}}"/>
        <CardElement element="{{title: dashboard_aitool_autograder_card2_title(), description: dashboard_aitool_autograder_card2_description(), icon: '/images/data-models.jpg', href:"./rubric", type: "Edit"}}"/>
        <CardElement element="{{title: dashboard_aitool_autograder_card3_title(), description: dashboard_aitool_autograder_card3_description(), icon: '/images/data-models.jpg', href:"./rubric", type: "Edit"}}"/>
      </div>
      <div class="flex flex-row flex-wrap items-start gap-2 lg:gap-4">
        <CardElement element="{{title: dashboard_aitool_autograder_card4_title(), description: dashboard_aitool_autograder_card4_description(), icon: '/images/data-models.jpg', href:"./rubric", type: "Export"}}"/>
        <CardElement element="{{title: dashboard_aitool_autograder_card5_title(), description: dashboard_aitool_autograder_card5_description(), icon: '/images/data-models.jpg', href:"./rubric", type: "Add"}}"/>
        <CardElement element="{{title: dashboard_aitool_autograder_card6_title(), description: dashboard_aitool_autograder_card6_description(), icon: '/images/data-models.jpg', href:"./rubric", type: "Analytics"}}"/>
      </div>
    </div>
    <div class="p-4 pt-6 pb-2 overflow-auto">
      <h3 class="text-xl font-semibold pb-4">{dashboard_aitool_autograder_studentsubmissions()}</h3>
      <HandsontableDemo {data}/>
    </div>
  </div>
</section>

