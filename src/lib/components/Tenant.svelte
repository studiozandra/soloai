<script lang="ts">
  import { tenant } from '$lib/tenant';
  import { componentRegistry, type ComponentName, loadTenantComponent } from '$lib/tenant/components';
  import type { Snippet, Component } from 'svelte';
  
  interface Props {
    // Config-driven approach - specify component name from registry
    component?: ComponentName;
    
    // Semantic aliases for common components
    page?: 'privacy-policy' | 'terms-of-service' | 'pricing' | 'hero';
    section?: 'hero' | 'pricing' | 'download' | 'pricing-details';
    
    // Props to pass to the component
    props?: Record<string, any>;
    
    // Snippet-based approach for custom content
    children?: Snippet<[string]>;  // Pass tenant id to snippet
    
    // Individual tenant snippets (dynamic based on tenant)
    [key: string]: any;  // Allow any tenant-specific snippet
    
    // Data to pass to snippets
    data?: any;
    
    // Whether to show error if component not found
    silent?: boolean;
    
    // Fallback content if no component/snippet found
    fallback?: Snippet;
  }
  
  let { 
    component,
    page,
    section,
    props = {},
    children,
    data,
    silent = false,
    fallback,
    ...tenantSnippets  // Capture all tenant-specific snippets
  }: Props = $props();
  
  // Map semantic names to component names
  const pageToComponent: Record<string, ComponentName> = {
    'privacy-policy': 'PrivacyPolicy',
    'terms-of-service': 'TermsOfService',
    'pricing': 'Pricing',
    'hero': 'Hero'
  };
  
  const sectionToComponent: Record<string, ComponentName> = {
    'hero': 'Hero',
    'pricing': 'Pricing',
    'download': 'Download',
    'pricing-details': 'PricingDetails'
  };
  
  // Determine which component to load
  const componentName = $derived(
    component || 
    (page && pageToComponent[page] as ComponentName) ||
    (section && sectionToComponent[section] as ComponentName)
  );
  
  // Get component from registry based on tenant and component name
  const SelectedComponent = $derived(
    componentName && tenant.config 
      ? loadTenantComponent(tenant.config.id, componentName)
      : null
  );
  
  // Get the appropriate snippet based on tenant
  const selectedSnippet = $derived(
    !tenant.config ? null :
    tenantSnippets[tenant.config.id] || children || null
  );
  
  // For children snippet, we need to pass the tenant id
  const snippetData = $derived(
    selectedSnippet === children && tenant.config ? tenant.config.id : data
  );
</script>

<!-- Render component from registry -->
{#if SelectedComponent}
  {@const Component = SelectedComponent as Component<Record<string, any>>}
  <Component {...props} />

<!-- Render tenant-specific snippet -->
{:else if selectedSnippet}
  {@render selectedSnippet(snippetData)}

<!-- Render fallback if provided -->
{:else if fallback}
  {@render fallback()}

<!-- Show error if component requested but not found -->
{:else if (component || page || section) && !silent}
  <div class="text-red-500 p-4 border border-red-300 rounded bg-red-50">
    Component "{componentName || component || page || section}" not found for tenant {tenant.config?.id || 'unknown'}
  </div>
{/if}