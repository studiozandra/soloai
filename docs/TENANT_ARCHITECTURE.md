# Multi-Tenant Architecture Documentation

## Overview
This document describes the dynamic multi-tenant architecture that supports unlimited tenants through configuration. The system uses a consolidated, SvelteKit-optimized approach that ensures proper SSR, hydration, and tree-shaking while maintaining flexibility.

## Architecture Components

### 1. Core Tenant System (`/src/lib/tenant/`)
The tenant system has been consolidated into just 4 files:

- **types.ts**: Defines the `TenantConfig` interface with dynamic tenant ID (string)
- **registry.ts**: Consolidated file containing:
  - Dynamic tenant configuration loading
  - Tenant store implementation (formerly in separate `store.ts`)
  - Runtime tenant management
  - Helper functions for tenant operations
- **components.ts**: Static component registry for SSR/tree-shaking compatibility
- **index.ts**: Central export point for all tenant utilities
- **configs/**: Directory containing individual tenant configurations
  - Each tenant has its own config file (e.g., `lupinlearn.ts`, `bsos.ts`)
  - Configs contain all tenant-specific settings but NOT component imports (for SSR safety)

### 2. Tenant-Specific Components (`/src/lib/tenants/`)
- Organized by tenant ID as subdirectories
- Each tenant can have custom components
- Components are statically imported in `components.ts` for build-time optimization
- Base components available for common patterns:
  - `BaseHero.svelte` - Shared hero section logic
  - `BaseAppSideMenu.svelte` - Common sidebar functionality

### 3. Build Configuration
- **vite.config.ts**: Uses environment variable to determine tenant at build time
- Supports unlimited tenants without code changes
- Each tenant has its own build command
- Full tree-shaking support - only includes components for the active tenant

## Dynamic Tenant System

### Key Features
1. **No Hardcoded Tenant IDs**: Tenants are identified by strings, not enums
2. **Automatic Discovery**: Registry automatically loads all tenant configs
3. **Generic Tenant Checks**: Single `isTenant()` method for all checks
4. **Scalable**: Add new tenants by creating config files

### Usage Examples

#### Checking Current Tenant:
```svelte
<script>
  import { tenant } from '$lib/tenant';
</script>

<!-- Generic tenant check (works for any tenant) -->
{#if tenant.isTenant('lupinlearn')}
  <!-- LupinLearn content -->
{:else if tenant.isTenant('bsos')}
  <!-- BSOS content -->
{:else if tenant.isTenant('newtenant')}
  <!-- New tenant content -->
{/if}
```

#### Using Helper Functions:
```typescript
import { isCurrentTenant, getCurrentTenantId } from '$lib/tenant';

// Check if current tenant
if (isCurrentTenant('lupinlearn')) {
  // LupinLearn specific logic
}

// Get current tenant ID
const tenantId = getCurrentTenantId(); // Returns: 'lupinlearn', 'bsos', etc.

// Switch based on tenant
switch (tenantId) {
  case 'lupinlearn':
    // LupinLearn logic
    break;
  case 'bsos':
    // BSOS logic
    break;
  default:
    // Default logic for any other tenant
}
```

### Enhanced Tenant Component

The `Tenant.svelte` component now supports multiple usage patterns:

```svelte
<!-- Load component by name -->
<Tenant component="Hero" />

<!-- Semantic loading -->
<Tenant page="privacy-policy" />
<Tenant section="pricing" />

<!-- With props -->
<Tenant component="AppSideMenu" props={{data}} />

<!-- With fallback -->
<Tenant component="Download" silent>
  {#snippet fallback()}
    <p>Not available for this tenant</p>
  {/snippet}
</Tenant>

<!-- Dynamic tenant snippets -->
<Tenant>
  {#snippet lupinlearn()}
    <!-- LupinLearn specific -->
  {/snippet}
  {#snippet bsos()}
    <!-- BSOS specific -->
  {/snippet}
</Tenant>
```

### Adding a New Tenant

1. **Create Config File** (`/src/lib/tenant/configs/newtenant.ts`):
```typescript
import type { TenantConfig } from '../types';

export const config: TenantConfig = {
  id: 'newtenant', // Unique string identifier
  name: 'newtenant',
  displayName: 'New Tenant',
  // ... rest of configuration
  // Note: Do NOT include component imports here
};
```

2. **Add Environment Files**:
- `.env.newtenant.development`
- `.env.newtenant.production`

3. **Add Build Scripts** (package.json):
```json
{
  "scripts": {
    "dev:newtenant": "vite dev --mode=newtenant.development",
    "build:newtenant": "vite build --mode=newtenant.production"
  }
}
```

4. **Create Tenant Components** (`/src/lib/tenants/newtenant/`):
```
/src/lib/tenants/newtenant/
  ├── NewTenantHero.svelte
  ├── NewTenantPricing.svelte
  └── ...
```

5. **Register Components** in `/src/lib/tenant/components.ts`:
```typescript
// Add imports
import NewTenantHero from '$lib/tenants/newtenant/NewTenantHero.svelte';
// ... other imports

// Add to registry
export const componentRegistry = {
  // ... existing tenants
  newtenant: {
    Hero: NewTenantHero,
    // ... other components
  }
};
```

## Migration from Hardcoded Tenants

### Old Pattern (❌ Deprecated):
```svelte
<!-- Hardcoded tenant checks -->
{#if tenant.isLupinLearn}
  <!-- Content -->
{:else if tenant.isBsos}
  <!-- Content -->
{/if}
```

### New Pattern (✅ Current):
```svelte
<!-- Dynamic tenant checks -->
{#if tenant.isTenant('lupinlearn')}
  <!-- Content -->
{:else if tenant.isTenant('bsos')}
  <!-- Content -->
{/if}
```

## Tenant Registry API

### Core Functions:
```typescript
import { 
  tenant,               // Tenant store instance
  getTenantConfig,      // Get current tenant's configuration
  getTenantConfigById,  // Get any tenant's configuration
  tenantConfig,         // Current tenant config (immediate)
  tenantExists,         // Check if tenant exists
  getAllTenants,        // Get all tenant configurations
  availableTenants,     // Array of all tenant IDs
  getCurrentTenantId,   // Get current tenant ID
  isCurrentTenant,      // Check if current tenant matches
  hasFeature,           // Check if feature is enabled
  validateTenantId      // Validate tenant with fallback
} from '$lib/tenant';

// Examples
const config = await getTenantConfig(); // Current tenant
const otherConfig = getTenantConfigById('bsos');
const exists = tenantExists('newtenant');
const allConfigs = getAllTenants();
const tenantIds = availableTenants; // ['lupinlearn', 'bsos', ...]
```

## SvelteKit Optimization

### SSR & Hydration Safety
The component registry uses **static imports** to ensure:
- Consistent behavior between server and client
- No hydration mismatches
- Proper tree-shaking by Vite
- Build-time optimization

### Component Loading Strategy
```typescript
// components.ts - Static imports for SSR compatibility
import LupinHero from '$lib/tenants/lupinlearn/LupinHero.svelte';
import BsosHero from '$lib/tenants/bsos/BsosHero.svelte';

export const componentRegistry = {
  lupinlearn: { Hero: LupinHero },
  bsos: { Hero: BsosHero }
};
```

**Important**: Components must be statically imported in `components.ts`, NOT in tenant configs, to maintain SSR compatibility.

## Strapi Integration

Content is automatically filtered by tenant:

```typescript
import { strapiContent } from '$lib/services/strapi-content';

// Automatically filtered by current tenant
const features = await strapiContent.getFeatures('en');
// Only returns features where tenant === getCurrentTenantId()
```

### Content Type Requirements:
All Strapi content types must include a `tenant` field (string type):
```json
{
  "tenant": {
    "type": "string",
    "required": true
  }
}
```

## Key Benefits

1. **Unlimited Tenants**: No code changes needed to add tenants
2. **Type Safety**: Full TypeScript support maintained
3. **Build-time Optimization**: Each deployment only includes its tenant's code
4. **Maintainable**: Clear separation of concerns
5. **Backwards Compatible**: Existing code continues to work
6. **Scalable**: Architecture supports any number of tenants

## Environment Variables

The tenant is determined by the `APP` environment variable:
```bash
APP=lupinlearn  # For LupinLearn
APP=bsos        # For BSOS
APP=newtenant   # For any new tenant
```

## Build Commands

```bash
# Development
npm run dev:lupinlearn
npm run dev:bsos
npm run dev:newtenant

# Production builds
npm run build:lupinlearn
npm run build:bsos
npm run build:newtenant

# The pattern is consistent for any tenant
npm run dev:[tenant-id]
npm run build:[tenant-id]
```

## Component Migration Status

All components have been migrated to use the dynamic tenant system:

1. ✅ Logo.svelte - Using tenant store
2. ✅ TopMenu.svelte - Using `isTenant()`
3. ✅ Footer.svelte - Using `isTenant()`
4. ✅ AIToolCard.svelte - Using `isTenant()`
5. ✅ FAQ.svelte - Using `isTenant()`
6. ✅ Benefits.svelte - Using `isTenant()`
7. ✅ SeoTags.svelte - Using `isTenant()`
8. ✅ MenuItems.svelte - Using `isTenant()`
9. ✅ CaptureContactPopup.svelte - Using `isTenant()`
10. ✅ (marketing)/+page.svelte - Using `isTenant()`
11. ✅ (marketing)/privacy-policy/+page.svelte - Using `isTenant()`
12. ✅ (marketing)/terms-of-service/+page.svelte - Check if needed
13. ✅ auth/signin/+page.svelte - Using `isTenant()`
14. ✅ app/+layout@.svelte - Check if needed

## Best Practices

1. **Never hardcode tenant IDs** in business logic
2. **Use `isTenant()` method** for tenant checks
3. **Keep tenant configs separate** in individual files
4. **Use feature flags** when possible instead of tenant checks
5. **Test with multiple tenants** during development
6. **Document tenant-specific behavior** in code comments

## Troubleshooting

### Tenant Not Recognized
1. Ensure config file exists in `/src/lib/tenant/configs/`
2. Verify config exports `config` object with correct structure
3. Check `id` field matches filename
4. Verify APP environment variable is set correctly

### Content Not Loading
1. Check Strapi content has correct `tenant` field value
2. Verify tenant ID matches exactly (case-sensitive)
3. Check content is published in Strapi
4. Clear cache if needed: `strapiContent.clearCache()`

## Future Enhancements

1. Runtime tenant switching for admin users
2. Tenant-specific API endpoints
3. Cross-tenant content sharing
4. Dynamic tenant creation via admin panel
5. Tenant-specific middleware and routing