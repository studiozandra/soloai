<script lang="ts">
  import { homepage_pricing_free_h3, homepage_pricing_free_button, homepage_pricing_unlimitted_badge, homepage_pricing_dollars_per_credits, homepage_pricing_free_bullets, homepage_pricing_free_credits, homepage_pricing_free_description, homepage_pricing_monthly_short, homepage_pricing_premium_bullets, homepage_pricing_premium_button, homepage_pricing_premium_description, homepage_pricing_premium_h3, homepage_pricing_pro_bullets, homepage_pricing_pro_button, homepage_pricing_pro_description, homepage_pricing_pro_h3, homepage_pricing_unlimitted_bullets, homepage_pricing_unlimitted_button, homepage_pricing_unlimitted_description, homepage_pricing_unlimitted_h3, homepage_pricing_school_h3 } from "$lib/paraglide/messages";

  const { duration } = $props<{ duration: 'monthly' | 'yearly' | string }>();
</script>

<div class="mt-8 grid gap-8 lg:grid-cols-2 xl:grid-cols-4">
  <div class="card border border-base-content/10 p-3 shadow-xs">
    <div class="card bg-base-300 p-6 text-base-content">
      <div class="flex flex-col justify-between items-start">
        <h3 class="text-xl font-semibold">{homepage_pricing_free_h3()}</h3>
        <p class="text-md tracking-tight">{homepage_pricing_free_credits()}</p>
      </div>
      
      <p class="mt-4 flex items-baseline">
        <span class="text-5xl font-bold tracking-tight">$0</span>
        <span class="ml-1 text-xl font-semibold">{homepage_pricing_monthly_short()}</span>
      </p>
      <p class="mt-6 text-md">
        {homepage_pricing_free_description()}
      </p>
    </div>
    <div class="p-6">
      <ul class="list-inside list-disc space-y-3 text-base-content text-sm" role="list">
        {@html homepage_pricing_free_bullets()}
      </ul>
    </div>
    <button class="btn btn-outline btn-primary btn-block mt-auto">{homepage_pricing_free_button()}</button>
  </div>
  <div class="card border border-base-content/10 p-3 shadow-xs">
    <div class="card bg-base-300 p-6 text-base-content">
      <div class="flex flex-col justify-between text-primary items-start">
        <h3 class="ml-1 text-xl font-semibold">{homepage_pricing_premium_h3()}</h3>
        <p class="text-md tracking-tight">{duration==='monthly'?"$9":"$6"} {homepage_pricing_dollars_per_credits()}</p>
      </div>

      <p class="mt-4 flex items-baseline">
        <span class="text-5xl font-bold tracking-tight text-primary">${duration==='monthly'?"9":"6"}</span>
        <span class="ml-1 text-xl font-semibold">{homepage_pricing_monthly_short()}</span>
      </p>
      <p class="mt-6 text-md">
        {homepage_pricing_premium_description()}
      </p>
    </div>
    <div class="p-6">
      <ul class="list-inside list-disc space-y-3 text-base-content text-sm" role="list">
        {@html homepage_pricing_premium_bullets()}
      </ul>
    </div>
    <a href="https://lupinlearn.lemonsqueezy.com/buy/1030396" class="btn btn-outline btn-secondary btn-block mt-auto">{homepage_pricing_unlimitted_button()}</a>
  </div>
  <div class="card border border-base-content/10 p-3 shadow-xs">
    <div class="card bg-base-300 p-6 text-base-content">
      <div class="flex flex-col justify-between text-primary items-start">
        <h3 class="ml-1 text-xl font-semibold">{homepage_pricing_school_h3()}</h3>
        <p class="text-md tracking-tight">{duration==='monthly'?"$6":"$4"} {homepage_pricing_dollars_per_credits()}</p>
      </div>

      <p class="mt-4 flex items-baseline">
        <span class="text-5xl font-bold tracking-tight text-primary">${duration==='monthly'?"12":"8"}</span>
        <span class="ml-1 text-xl font-semibold">{homepage_pricing_monthly_short()}</span>
      </p>
      <p class="mt-6 text-md">
        {homepage_pricing_pro_description()}
      </p>
    </div>
    <div class="p-6">
      <ul class="list-inside list-disc space-y-3 text-base-content text-sm" role="list">
        {@html homepage_pricing_pro_bullets()}
      </ul>
    </div>
    <a href="https://lupinlearn.lemonsqueezy.com/buy/1030401" class="btn btn-outline btn-secondary btn-block mt-auto">{homepage_pricing_unlimitted_button()}</a>
  </div>
  <div class="card border border-base-content/10 p-3 shadow-xs">
    <div class="card bg-base-300 p-6 text-base-content">
      <div class="flex flex-col justify-between text-primary items-start">
        <h3 class="ml-1 text-xl font-semibold">{homepage_pricing_unlimitted_h3()}</h3>
        <div class="badge badge-secondary">{homepage_pricing_unlimitted_badge()}</div>
      </div>

      <p class="mt-4 flex items-baseline">
        <span class="text-5xl font-bold tracking-tight text-primary">${duration==='monthly'?"24":"16"}</span>
        <span class="ml-1 text-xl font-semibold">{homepage_pricing_monthly_short()}</span>
      </p>
      <p class="mt-6 text-md">
        {homepage_pricing_unlimitted_description()}
      </p>
    </div>
    <div class="p-6">
      <ul class="list-inside list-disc space-y-3 text-base-content text-sm" role="list">
        {@html homepage_pricing_unlimitted_bullets()}
      </ul>
    </div>
    <a href="https://lupinlearn.lemonsqueezy.com/buy/1030403" class="btn btn-outline btn-secondary btn-block mt-auto">{homepage_pricing_unlimitted_button()}</a>
  </div>
</div>