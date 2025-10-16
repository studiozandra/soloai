<script lang="ts">
	import { bsos_homepage_pricing_h2_subheadline, homepage_pricing_h2 } from "$lib/paraglide/messages";
	import BsosPricingDetails from "./BsosPricingDetails.svelte";
 
</script>

<section class="py-8 lg:py-20" id="pricing">
  <div class="container">
    <div class="text-center">
      <h2 class="ll-home-h2">{homepage_pricing_h2()}</h2>
      <p class="ll-home-h2-subheading">
        {bsos_homepage_pricing_h2_subheadline()}
      </p>
    </div>
    <BsosPricingDetails />
  </div>
</section>
