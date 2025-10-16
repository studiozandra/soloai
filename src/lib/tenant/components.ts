// Component registry for tenant-specific components
// This uses static imports for proper tree-shaking and SSR compatibility

import type { TenantComponents } from './types';

// Import tenant components directly for build-time optimization
// These are statically analyzed by Vite/SvelteKit for proper bundling
import LupinHero from '$lib/tenants/lupinlearn/LupinHero.svelte';
import LupinPricing from '$lib/tenants/lupinlearn/LupinPricing.svelte';
import LupinAppSideMenu from '$lib/tenants/lupinlearn/LupinAppSideMenu.svelte';
import LupinPrivacyPolicy from '$lib/tenants/lupinlearn/LupinPrivacyPolicy.svelte';
import LupinTermsOfService from '$lib/tenants/lupinlearn/LupinTermsOfService.svelte';
import LupinLearnName from '$lib/tenants/lupinlearn/LupinLearnName.svelte';
import LupinLearnPricingDetails from '$lib/tenants/lupinlearn/LupinLearnPricingDetails.svelte';

import BsosHero from '$lib/tenants/bsos/BsosHero.svelte';
import BsosPricing from '$lib/tenants/bsos/BsosPricing.svelte';
import BsosAppSideMenu from '$lib/tenants/bsos/BsosAppSideMenu.svelte';
import BsosPrivacyPolicy from '$lib/tenants/bsos/BsosPrivacyPolicy.svelte';
import BsosTermsOfService from '$lib/tenants/bsos/BsosTermsOfService.svelte';
import BsosName from '$lib/tenants/bsos/BsosName.svelte';
import BsosDownload from '$lib/tenants/bsos/BsosDownload.svelte';
import BsosPricingDetails from '$lib/tenants/bsos/BsosPricingDetails.svelte';

// Static component registry - deterministic at build time
// This ensures consistent behavior between SSR and client hydration
export const componentRegistry: Record<string, TenantComponents> = {
  lupinlearn: {
    Hero: LupinHero,
    Pricing: LupinPricing,
    AppSideMenu: LupinAppSideMenu,
    PrivacyPolicy: LupinPrivacyPolicy,
    TermsOfService: LupinTermsOfService,
    Name: LupinLearnName,
    PricingDetails: LupinLearnPricingDetails,
  },
  bsos: {
    Hero: BsosHero,
    Pricing: BsosPricing,
    AppSideMenu: BsosAppSideMenu,
    PrivacyPolicy: BsosPrivacyPolicy,
    TermsOfService: BsosTermsOfService,
    Name: BsosName,
    Download: BsosDownload,
    PricingDetails: BsosPricingDetails,
  }
};

export type ComponentName = keyof TenantComponents;

// Helper function to load a tenant-specific component
// This is a pure function that always returns the same result for the same input
export function loadTenantComponent(tenantId: string, componentName: ComponentName) {
  const tenantComponents = componentRegistry[tenantId];
  
  if (!tenantComponents) {
    console.warn(`No components found for tenant: ${tenantId}`);
    return null;
  }
  
  const component = tenantComponents[componentName];
  if (!component) {
    console.warn(`Component ${componentName} not found for tenant: ${tenantId}`);
    return null;
  }
  
  return component;
}