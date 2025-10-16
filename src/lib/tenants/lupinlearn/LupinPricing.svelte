<script lang="ts">
	import { homepage_pricing_h2, homepage_pricing_h2_subheadline, homepage_pricing_monthly, homepage_pricing_yearly, homepage_pricing_free_h3, homepage_pricing_free_credits, homepage_pricing_monthly_short, homepage_pricing_free_description, homepage_pricing_free_bullets, homepage_pricing_free_button, homepage_pricing_premium_h3, homepage_pricing_dollars_per_credits, homepage_pricing_premium_description, homepage_pricing_premium_bullets, homepage_pricing_premium_button, homepage_pricing_pro_h3, homepage_pricing_pro_description, homepage_pricing_pro_bullets, homepage_pricing_pro_button, homepage_pricing_unlimitted_h3, homepage_pricing_unlimitted_badge, homepage_pricing_unlimitted_description, homepage_pricing_unlimitted_bullets, homepage_pricing_unlimitted_button } from "$lib/paraglide/messages";
	import LupinLearnPricingDetails from "./LupinLearnPricingDetails.svelte";
  let duration: 'monthly'|'yearly' = $state("yearly");
  
</script>

<section class="py-8 lg:py-20" id="pricing">
  <div class="container">
    <div class="text-center">
      <h2 class="ll-home-h2">{homepage_pricing_h2()}</h2>
      <p class="ll-home-h2-subheading">
        {homepage_pricing_h2_subheadline()}
      </p>
    </div>
    <div class="mt-6 flex justify-center">
      <div class="tabs-box tabs">
        <button class="tab lg:px-10" class:tab-active={duration==='monthly'} onclick={()=>{duration='monthly'}}>
          {homepage_pricing_monthly()}
        </button>
        <button class="tab indicator lg:px-10"  class:tab-active={duration==='yearly'}  onclick={()=>{duration='yearly'}}>
          {homepage_pricing_yearly()}
          <span class="badge indicator-item badge-neutral">-33%</span>
        </button>
      </div>
    </div>
    <LupinLearnPricingDetails {duration}/>
  </div>
</section>
