# Strapi v5 Content Management Integration

## Overview

This document outlines the integration between Strapi v5 CMS for dynamic content and Paraglide JS for static UI elements in our multi-tenant SvelteKit application. The implementation uses the official `@strapi/client` SDK for type-safe interactions with Strapi v5.

## Architecture Division

### Strapi CMS - Dynamic Page Content
Used for content that needs to be edited by non-developers:
- Hero sections and marketing copy
- Feature descriptions
- Testimonials
- FAQs
- Blog posts / articles
- Product descriptions
- Pricing details
- Legal pages (Terms, Privacy Policy)
- Any content that varies by tenant

### Paraglide JS - Static UI Elements
Used for application "skeleton" and functionality:
- UI labels, buttons, navigation items
- Form field labels and placeholders
- Error messages and validation messages
- System notifications and alerts
- Date/time/number formatting rules
- Hardcoded tooltips and help text
- Component-level microcopy
- Any text that's part of the application logic

## Implementation

### 1. Strapi Content Helper Library

Located at `src/lib/services/strapi-content.ts`

**Now using Strapi v5 Client SDK** (`@strapi/client`) instead of Axios for better type safety and official support.

#### Key Features:
- **Multi-tenant support**: Automatically filters content by current tenant
- **Internationalization**: Fetches content in the requested locale with fallback support
- **Caching**: Built-in cache with configurable TTL (5 min production, 30 sec development)
- **Type safety**: Full TypeScript interfaces for all content types
- **Error handling**: Graceful fallbacks when content is unavailable

#### Core Class: `StrapiContent`

```typescript
const strapiContent = new StrapiContent();

// Fetch content with automatic tenant filtering
const content = await strapiContent.fetchContent('content-type', 'en', {
  filters: { /* additional filters */ },
  populate: ['relations'],
  sort: 'order:asc',
  cache: true,
  cacheTTL: 300000 // 5 minutes
});
```

### 2. Content Type Interfaces

**Updated for Strapi v5**: Content types now extend `Document` from Strapi v5, which uses `documentId` instead of the v4 `id/attributes` structure.

Pre-defined interfaces for common content types:

- `PageContent` - General page content with SEO
- `HeroContent` - Hero section content
- `FeatureContent` - Product/service features
- `TestimonialContent` - Customer testimonials
- `FAQContent` - Frequently asked questions
- `PricingPlan` - Pricing information

Each content type extends `StrapiDocument` (which extends Strapi v5's `Document`) and includes a `tenant` field for multi-tenant filtering.

### 3. Helper Methods

Convenient methods for common operations:

```typescript
// Get page by slug
const page = await strapiContent.getPageBySlug('about-us', 'en');

// Get hero content
const hero = await strapiContent.getHeroContent('fr');

// Get features sorted by order
const features = await strapiContent.getFeatures('en');

// Get testimonials with limit
const testimonials = await strapiContent.getTestimonials('en', 3);

// Get FAQs by category
const faqs = await strapiContent.getFAQs('en', 'billing');

// Get pricing plans
const plans = await strapiContent.getPricingPlans('en');
```

### 4. Server-Side Loading Pattern

In `+page.server.ts`:

```typescript
import { strapiContent, loadContentWithFallback } from '$lib/services/strapi-content';
import { getLocale } from '$lib/paraglide/runtime';

export const load = async () => {
  const locale = getLocale();
  
  // Parallel loading with automatic caching
  const [hero, features, faqs] = await Promise.all([
    strapiContent.getHeroContent(locale),
    loadContentWithFallback('features', locale, 'en'),
    strapiContent.getFAQs(locale)
  ]);
  
  return { hero, features, faqs };
};
```

### 5. Component Usage Pattern

In `+page.svelte`:

```svelte
<script lang="ts">
  import * as m from '$lib/paraglide/messages';
  import { localizeUrl } from '$lib/paraglide/runtime';
  
  let { data } = $props();
  let { hero, features } = $derived(data);
  
  // UI text from Paraglide
  let buttonText = $derived(m.button_learn_more());
</script>

<!-- Content from Strapi -->
<h1>{hero.headline}</h1>
<p>{hero.subheadline}</p>

<!-- UI from Paraglide -->
<button class="btn btn-primary">
  {buttonText}
</button>
```

## Strapi Configuration

### Content Type Structure (Strapi v5)

Each content type in Strapi v5 should include:

1. **Tenant field** (Enumeration):
   - Options: `lupinlearn`, `bsos`
   - Required field for multi-tenant filtering

2. **Internationalization**:
   - Enable i18n plugin for content types
   - Configure available locales

3. **Common fields**:
   ```
   - title (Text)
   - slug (UID)
   - content (Rich Text)
   - order (Number) - for sortable content
   - publishedAt (DateTime)
   - seo (Component) - optional SEO fields
   - documentId (automatically created by Strapi v5)
   - createdAt/updatedAt (automatic timestamps)
   ```

### API Permissions

Ensure the Strapi API token has permissions for:
- `find` - List content
- `findOne` - Get single item
- No write permissions needed (read-only from app)

## Cache Management

### Automatic Caching
- Default TTL: 5 minutes (production), 30 seconds (development)
- Cache key format: `tenant:contentType:locale:params`

### Manual Cache Control

```typescript
// Clear all cache
strapiContent.clearCache();

// Clear specific content type cache
strapiContent.clearContentTypeCache('features');

// Bypass cache for specific request
const fresh = await strapiContent.fetchContent('pages', 'en', {
  cache: false
});
```

## Error Handling

The system handles errors gracefully:

1. **Network errors**: Returns empty data array
2. **Tenant mismatch**: Filters out wrong tenant content
3. **Missing locale**: Falls back to English
4. **Invalid response**: Logs error and returns safe defaults

## Best Practices

### 1. Content Modeling
- Keep content types focused and single-purpose
- Use components for reusable structures (e.g., SEO metadata)
- Include order fields for sortable content
- Always include tenant field

### 2. Performance
- Use parallel loading with `Promise.all()`
- Leverage caching for frequently accessed content
- Use `populate` parameter to limit relations
- Implement pagination for large datasets

### 3. Localization
- Always provide English content as fallback
- Use `loadContentWithFallback()` for critical content
- Keep locale-specific formatting in Paraglide

### 4. Type Safety
- Define interfaces for all content types
- Use generic types with `fetchContent<T>()`
- Validate response structure at runtime if needed

## Migration Strategy

To migrate existing content to Strapi v5:

1. **Identify dynamic content** currently in code
2. **Create content types** in Strapi admin
3. **Import content** via Strapi API or admin panel
4. **Update components** to fetch from Strapi
5. **Keep static UI text** in Paraglide messages

## Testing

### Development Testing
```bash
# Start with LupinLearn tenant
npm run dev:lupin

# Start with BSOS tenant
npm run dev:bsos

# Visit example page
http://localhost:5173/strapi-example
```

### Cache Testing
- Modify content in Strapi
- Wait for cache TTL to expire
- Verify updated content appears

### Locale Testing
- Switch language using LanguageSwitcher
- Verify content loads in correct locale
- Check fallback behavior for missing translations

## Troubleshooting

### Content Not Appearing
1. Check tenant field in Strapi matches current app tenant
2. Verify content is published in Strapi
3. Check browser console for API errors
4. Clear cache with `strapiContent.clearCache()`

### Wrong Locale
1. Verify locale is enabled in Strapi
2. Check content exists for locale
3. Test fallback locale configuration

### Performance Issues
1. Reduce populate depth
2. Implement pagination for large lists
3. Increase cache TTL for stable content
4. Use CDN for Strapi API in production

## Strapi v5 Specific Features

### Document Structure
Strapi v5 uses a flattened document structure:
- No more `attributes` wrapper
- Direct access to fields via `data.fieldName`
- Uses `documentId` instead of numeric `id`
- Built-in `createdAt`, `updatedAt` timestamps

### Client SDK Benefits
- Type-safe API calls
- Built-in error handling
- Automatic authentication
- File upload support
- Collection and single type helpers

## Future Enhancements

1. **Webhook integration** for cache invalidation
2. **Preview mode** for unpublished content
3. **A/B testing** support with variants
4. **Rich media handling** with image optimization
5. **GraphQL support** for complex queries
6. **Offline fallback** with service workers