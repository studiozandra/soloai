<script lang="ts">
	import Tenant from '$lib/components/Tenant.svelte';
	import CaptureContact from './CaptureContact.svelte';
	import { homepage_headline, topbar_faq, topbar_aitools, topbar_pricing, topbar_benefits, footer_contactus, footer_terms, newsletter_lfh, newsletter_button, bsos_homepage_headline, topbar_download, footer_privacy } from '$lib/paraglide/messages';
	import { localizeUrl } from '$lib/paraglide/runtime';
	import { tenant } from '$lib/tenant';
</script>

<footer class="bg-neutral text-neutral-content">
  <div class="grid lg:grid-cols-2">
    <div>
      <div class="md-12 border-y border-e border-white/20 p-8 sm:p-10 md:px-16 xl:px-24 xl:py-16">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <a href="{localizeUrl('/').toString()}" class="flex flex-row items-center gap-2">
            {#if tenant.config}
              <img src={tenant.config.logo} alt={tenant.config.logoAlt} class="h-16"/>
              <div class="text-2xl font-semibold relative -top-2">
                <!-- Name component - config-driven -->
                <Tenant component="Name" />
              </div>
            {/if}
          </a>
          {#if tenant.isTenant('lupinlearn')}
            <p class="text-lg">{@html homepage_headline()}</p>
          {:else if tenant.isTenant('bsos')}
            <p class="text-lg">{@html bsos_homepage_headline()}</p>
          {/if}
          
        </div>
      </div>

      <div class="md-12 border-e border-white/20 p-8 sm:p-10 md:px-16 xl:px-24 xl:py-16">
        <div class="grid grid-cols-2 gap-6 md:grid-cols-3">
          <div class="flex flex-col gap-5">
            <div class="space-y-2">
              <div>
                <a class="text-base transition-all duration-500 hover:text-primary" href="{localizeUrl('/').toString()}#benefits">
                  {topbar_benefits()}
                </a>
              </div>
              <div>
                <a class="text-base transition-all duration-500 hover:text-primary" href="{localizeUrl('/').toString()}#pricing">
                  {topbar_pricing()}
                </a>
              </div>
              <div>
                {#if tenant.isTenant('lupinlearn')}
                  <a class="text-base transition-all duration-500 hover:text-primary" href="{localizeUrl('/').toString()}#aitools">
                    {topbar_aitools()}
                  </a>
                  {:else if tenant.isTenant('bsos')}
                  <a class="text-base transition-all duration-500 hover:text-primary" href="{localizeUrl('/').toString()}#download">
                    {topbar_download()}
                  </a>
                  {/if}
              </div>
            </div>
          </div>
          <div class="flex flex-col gap-5">
            <div class="space-y-2">
              <div>
                <a class="text-base transition-all duration-500 hover:text-primary" href="{localizeUrl('/').toString()}#faq">
                  {topbar_faq()}
                </a>
              </div>
              <div id="contact">
                {#if tenant.config}
                  <a class="text-base transition-all duration-500 hover:text-primary" href="mailto:{tenant.config.contactEmail}">
                    {footer_contactus()}
                  </a>
                {/if}
              </div>
            </div>
          </div>
          <div class="flex flex-col gap-5 pb-20 lg:pb-0">
            <div class="space-y-2">
              <div>
                <a class="text-base transition-all duration-500 hover:text-primary" href="{localizeUrl('/privacy-policy').toString()}">
                  {footer_privacy()}
                </a>
              </div>
              <div>
                <a class="text-base transition-all duration-500 hover:text-primary" href="{localizeUrl('/terms-of-service').toString()}">
                  {footer_terms()}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="order-first lg:order-last">
      <div class="md-12 border-t border-white/20 p-8 sm:p-10 md:px-16 xl:py-16">
        <h2 class="mt-4 text-3xl font-medium">{newsletter_lfh()}</h2>
        <CaptureContact buttonLabel={newsletter_button()}/>
      </div>
    </div>
  </div>
</footer>
