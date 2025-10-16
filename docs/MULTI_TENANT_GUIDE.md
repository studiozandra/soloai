# Multi-Tenant Architecture Guide

## Overview

This application supports unlimited tenants through a flexible, configuration-based architecture. Each tenant can have its own branding, features, and content while sharing the same codebase.

## Architecture

### Core Components

1. **Tenant Registry** (`src/lib/tenant/registry.ts`)
   - Dynamically loads all tenant configurations
   - Provides validation and lookup functions
   - No hardcoded tenant IDs

2. **Tenant Store** (`src/lib/tenant/store.ts`)
   - Singleton instance for current tenant
   - Provides tenant-specific data access
   - Backward compatible with legacy code

3. **Tenant Types** (`src/lib/tenant/types.ts`)
   - TypeScript interfaces for tenant configuration
   - Extensible structure for new features

## Adding a New Tenant

### Step 1: Create Tenant Configuration

Create a new file in `src/lib/tenant/configs/[tenant-id].ts`:

```typescript
// src/lib/tenant/configs/newtenant.ts
import type { TenantConfig } from '../types';

export const config: TenantConfig = {
  id: 'newtenant', // Unique tenant identifier
  name: 'newtenant',
  displayName: 'New Tenant',
  domain: 'newtenant.com',
  logo: '/logo/newtenant.svg',
  logoAlt: 'New Tenant Logo',
  logoLarge: '/logo/newtenant-large.svg',
  favicon: '/favicon-newtenant.ico',
  contactEmail: 'contact@newtenant.com',
  theme: {
    primaryColor: '#FF6B6B',
    secondaryColor: '#4ECDC4',
    accentColor: '#FFE66D',
    primaryButtonClass: 'btn-primary',
    secondaryButtonClass: 'btn-secondary'
  },
  features: {
    socialMediaExtension: true,
    chatbot: false,
    grader: true,
    quiz: true,
    lesson: false
  },
  faq: {
    prefix: 'newtenant',
    totalItems: 5
  },
  seo: {
    title: 'New Tenant - Your Solution',
    description: 'Description for new tenant',
    keywords: ['keyword1', 'keyword2'],
    ogImage: '/og-newtenant.jpg',
    twitterCard: 'summary_large_image'
  },
  hero: {
    image: '/hero-newtenant.jpg',
    imageMobile: '/hero-newtenant-mobile.jpg'
  },
  urls: {
    homepage: '/',
    signup: '/auth/signup',
    signin: '/auth/signin',
    dashboard: '/app'
  },
  analytics: {
    gtmId: 'GTM-XXXXX',
    logRocketId: 'xxxxx/newtenant'
  }
};
```

### Step 2: Create Environment Files

Create environment files for your new tenant:

```bash
# Development
.env.newtenant.development

# Production
.env.newtenant.production
```

### Step 3: Add Build Scripts

Update `package.json`:

```json
{
  "scripts": {
    "dev:newtenant": "TENANT=newtenant vite dev --port 5175",
    "build:newtenant": "TENANT=newtenant vite build",
    "preview:newtenant": "TENANT=newtenant vite preview"
  }
}
```

### Step 4: Create Tenant-Specific Components (Optional)

If your tenant needs custom components:

```bash
mkdir src/lib/tenants/newtenant
```

Then create tenant-specific components like:
- `NewTenantHero.svelte`
- `NewTenantPricing.svelte`
- etc.

## Using Tenant Data

### In Components

```typescript
import { tenant, isCurrentTenant, getCurrentTenantId } from '$lib/tenant';

// Get current tenant ID
const tenantId = getCurrentTenantId(); // 'newtenant'

// Check if current tenant
if (isCurrentTenant('newtenant')) {
  // Tenant-specific logic
}

// Access tenant config
const logo = tenant.config.logo;
const features = tenant.features;

// Check features
if (tenant.hasFeature('chatbot')) {
  // Show chatbot
}
```

### In Server Code

```typescript
import { tenant } from '$lib/tenant/store';
import { strapiContent } from '$lib/services/strapi-content';

// Strapi content is automatically filtered by current tenant
const content = await strapiContent.getFeatures('en');
// Only returns features for current tenant
```

### Dynamic Tenant Checks

```typescript
// Instead of hardcoded checks:
// if (tenant.isLupinLearn) { } // ❌ Old way

// Use dynamic checks:
if (tenant.isTenant('lupinlearn')) { } // ✅ New way
if (isCurrentTenant('lupinlearn')) { } // ✅ Alternative

// Or use the tenant ID directly:
switch (tenant.id) {
  case 'lupinlearn':
    // LupinLearn specific
    break;
  case 'bsos':
    // BSOS specific
    break;
  case 'newtenant':
    // New tenant specific
    break;
  default:
    // Default behavior
}
```

## Strapi Integration

### Content Filtering

All Strapi content is automatically filtered by the current tenant ID:

```typescript
// This automatically adds tenant filter
const features = await strapiContent.getFeatures('en');
// SQL equivalent: WHERE tenant = 'current-tenant-id'
```

### Content Structure

Ensure all Strapi content types include a `tenant` field:

```json
{
  "tenant": {
    "type": "string",
    "required": true,
    "description": "Tenant identifier"
  }
}
```

## Testing Multiple Tenants

### Local Development

```bash
# Run different tenants on different ports
npm run dev:lupinlearn  # Port 5173
npm run dev:bsos        # Port 5174
npm run dev:newtenant   # Port 5175
```

### Environment Variables

Each tenant loads its own environment file:
- Development: `.env.[tenant].development`
- Production: `.env.[tenant].production`

## Migration Guide

### From Hardcoded Tenants

Replace hardcoded tenant checks:

```typescript
// Before (hardcoded)
if (tenant.isLupinLearn) {
  // ...
}

// After (dynamic)
if (tenant.isTenant('lupinlearn')) {
  // ...
}
```

### Update Type Definitions

```typescript
// Before
interface MyType {
  tenant: 'lupinlearn' | 'bsos';
}

// After
interface MyType {
  tenant: string;
}
```

## Best Practices

1. **Never hardcode tenant IDs** in business logic
2. **Use the registry** for tenant validation
3. **Keep tenant configs** in separate files
4. **Use feature flags** instead of tenant checks when possible
5. **Test with multiple tenants** during development

## Available Utilities

```typescript
import {
  tenant,                // Current tenant store
  getTenantConfig,       // Get any tenant's config
  tenantExists,          // Check if tenant exists
  getAllTenants,         // Get all tenant configs
  availableTenants,      // Array of tenant IDs
  getCurrentTenantId,    // Current tenant ID
  isCurrentTenant,       // Check current tenant
  hasTenantFeature,      // Check feature availability
  validateTenantId       // Validate and fallback
} from '$lib/tenant';
```

## Troubleshooting

### Tenant Not Found

If a tenant is not found:
1. Check the config file exists in `src/lib/tenant/configs/`
2. Verify the config exports `config` object
3. Ensure the `id` field matches the filename
4. Check for typos in the TENANT environment variable

### Feature Not Available

If a feature is not showing:
1. Check `tenant.hasFeature('feature-name')`
2. Verify the feature is enabled in the tenant config
3. Ensure the feature key matches exactly

### Content Not Loading

If Strapi content is empty:
1. Verify content has correct `tenant` field value
2. Check if content is published
3. Ensure tenant ID matches exactly (case-sensitive)

## Future Enhancements

- Runtime tenant switching (for admin users)
- Tenant-specific API endpoints
- Per-tenant database schemas
- Dynamic tenant creation via admin panel
- Tenant-specific middleware
- Cross-tenant content sharing options