<script lang="ts">
	import { page } from "$app/state";
	import { homepage_pricing_free_h3, bsos_homepage_pricing_free_credits, bsos_homepage_pricing_free_bullets, homepage_pricing_free_button, bsos_homepage_pricing_standard_h3, bsos_homepage_pricing_standard_credits, bsos_homepage_pricing_standard_bullets, bsos_homepage_pricing_buycredits_button, bsos_homepage_pricing_premium_h3, bsos_homepage_pricing_premium_credits, bsos_homepage_pricing_premium_bullets, bsos_homepage_pricing_pro_h3, homepage_pricing_unlimitted_badge, bsos_homepage_pricing_pro_credits, bsos_homepage_pricing_pro_bullets } from "$lib/paraglide/messages";
  
</script>
<div class="mt-8 grid gap-8 lg:grid-cols-2 xl:grid-cols-4">
  <div class="card border border-base-content/10 p-3 shadow-xs">
    <div class="card bg-base-300 p-6 text-base-content">
      <div class="flex flex-col justify-between items-start">
        <h3 class="text-xl font-semibold">{homepage_pricing_free_h3()}</h3>
        <p class="text-md tracking-tight">{bsos_homepage_pricing_free_credits()}</p>
      </div>
      
      <p class="mt-4 flex items-baseline">
        <span class="text-5xl font-bold tracking-tight">$0</span>
        <!-- <span class="ml-1 text-xl font-semibold">{homepage_pricing_monthly_short()}</span> -->
      </p>
    </div>
    <div class="p-6">
      <ul class="list-inside list-disc space-y-3 text-base-content text-sm" role="list">
        {@html bsos_homepage_pricing_free_bullets()}
      </ul>
    </div>
    <button class="btn btn-outline btn-primary btn-block mt-auto">{homepage_pricing_free_button()}</button>
  </div>
  <div class="card border border-base-content/10 p-3 shadow-xs">
    <div class="card bg-base-300 p-6 text-base-content">
      <div class="flex flex-col justify-between text-primary items-start">
        <h3 class="ml-1 text-xl font-semibold">{bsos_homepage_pricing_standard_h3()}</h3>
        <p class="text-md tracking-tight">$5 {bsos_homepage_pricing_standard_credits()}</p>
      </div>

      <p class="mt-4 flex items-baseline">
        <span class="text-5xl font-bold tracking-tight text-primary">$5</span>
      </p>
    </div>
    <div class="p-6">
      <ul class="list-inside list-disc space-y-3 text-base-content text-sm" role="list">
        {@html bsos_homepage_pricing_standard_bullets()}
      </ul>
    </div>
    <a href="/app/checkout?credits=10000&origin={page.url.pathname}" class="btn btn-outline btn-secondary btn-block mt-auto">{bsos_homepage_pricing_buycredits_button()}</a>
  </div>
  <div class="card border border-base-content/10 p-3 shadow-xs">
    <div class="card bg-base-300 p-6 text-base-content">
      <div class="flex flex-col justify-between text-primary items-start">
        <h3 class="ml-1 text-xl font-semibold">{bsos_homepage_pricing_premium_h3()}</h3>
        <p class="text-md tracking-tight">$10 {bsos_homepage_pricing_premium_credits()}</p>
      </div>

      <p class="mt-4 flex items-baseline">
        <span class="text-5xl font-bold tracking-tight text-primary">$10</span>
      </p>
    </div>
    <div class="p-6">
      <ul class="list-inside list-disc space-y-3 text-base-content text-sm" role="list">
        {@html bsos_homepage_pricing_premium_bullets()}
      </ul>
    </div>
    <a href="/app/checkout?credits=25000&origin={page.url.pathname}" class="btn btn-outline btn-secondary btn-block mt-auto">{bsos_homepage_pricing_buycredits_button()}</a>
  </div>
  <div class="card border border-base-content/10 p-3 shadow-xs">
    <div class="card bg-base-300 p-6 text-base-content">
      <div class="flex flex-col justify-between text-primary items-start">
        <div class="flex flex-row justify-between items-center w-[100%]">
          <h3 class="ml-1 text-xl font-semibold">{bsos_homepage_pricing_pro_h3()}</h3>
          <div class="badge badge-secondary">{homepage_pricing_unlimitted_badge()}</div>
        </div>
        <p class="text-md tracking-tight">$25 {bsos_homepage_pricing_pro_credits()}</p>
      </div>

      <p class="mt-4 flex items-baseline">
        <span class="text-5xl font-bold tracking-tight text-primary">$25</span>
      </p>
    </div>
    <div class="p-6">
      <ul class="list-inside list-disc space-y-3 text-base-content text-sm" role="list">
        {@html bsos_homepage_pricing_pro_bullets()}
      </ul>
    </div>
    <a href="/app/checkout?credits=80000&origin={page.url.pathname}" class="btn btn-outline btn-secondary btn-block mt-auto">{bsos_homepage_pricing_buycredits_button()}</a>
  </div>
</div>