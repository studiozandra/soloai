# Performance Optimizations for Marketing Pages

## ✅ Implemented Optimizations

### 1. Parallel Data Fetching with Promise.all
**Location**: `/src/routes/(marketing)/+page.server.ts`
- Changed sequential API calls to parallel execution
- Reduces load time from ~400ms to ~200ms (assuming ~200ms per API call)
- Both hero and featured section data load simultaneously

## 📋 Recommended Additional Optimizations

### 2. Redis Caching Strategy
The Strapi service already has Redis caching configured:
- **Current**: 30 seconds in dev, 5 minutes in production
- **Recommendation**: Consider increasing production cache to 15-30 minutes for marketing content
- **Location**: `/src/lib/services/strapi.ts` line 34

### 3. Image Optimization
**Current Issues**:
- Loading full-size images even on mobile
- No lazy loading for below-the-fold images
- No modern image formats (WebP, AVIF)

**Recommendations**:
```svelte
<!-- Add loading="lazy" for images below the fold -->
<img
  loading={index > 0 ? "lazy" : "eager"}
  alt={item.imageAlt || item.title}
  src={item.imageUrl || ''}
  width="600"
  height="400"
/>
```

### 4. Implement Streaming SSR
**Benefits**: Start sending HTML before all data is loaded
```typescript
// In +page.server.ts
export const load = (async ({depends}) => {
    depends("paraglide:lang");
    const locale = getLocale() || 'en';

    return {
        // Critical content loads immediately
        heroContent: strapiContent.fetchContent(...).then(r => r.data[0]),
        // Non-critical content can stream in
        streamed: {
            featuredSection: strapiContent.fetchContent(...).then(r => r.data[0])
        }
    };
}) satisfies PageServerLoad;
```

### 5. Preload Critical Resources
Add to `app.html`:
```html
<link rel="preconnect" href="https://strapi-dev.lupinlearn.org">
<link rel="dns-prefetch" href="https://strapi-dev.lupinlearn.org">
```

### 6. Bundle Size Optimization
**Check for**:
- Unused imports (marked library might be loaded even if not used)
- Tree-shaking opportunities
- Code splitting for routes

### 7. Database Query Optimization
**Current**: Each content type is a separate API call
**Recommendation**: Create a composite endpoint in Strapi for homepage data
```typescript
// Single API call for all homepage data
const homepageData = await strapiContent.fetchHomepage(locale);
```

### 8. Static Generation for Marketing Pages
Consider using SvelteKit's prerendering for marketing pages:
```typescript
// In +page.server.ts
export const prerender = true;
export const trailingSlash = 'always';
```

### 9. Optimize Strapi Queries
**Current populate**: Using `['featuredContent']` fetches all fields
**Optimized**:
```typescript
populate: {
    featuredContent: {
        fields: ['title', 'description', 'badge', 'order', 'imageUrl', 'imageAlt']
    }
}
```

### 10. HTTP/2 Server Push
Configure server to push critical resources:
- CSS files
- Hero image
- Fonts

### 11. Implement Service Worker
For offline support and faster subsequent loads:
```javascript
// Cache Strapi responses for offline viewing
self.addEventListener('fetch', (event) => {
    if (event.request.url.includes('/api/')) {
        // Cache strategy for API calls
    }
});
```

### 12. Optimize Third-Party Scripts
Review loading strategy for:
- LogRocket
- Google Analytics
- Mautic tracking

Consider using:
- `defer` or `async` attributes
- Loading after user interaction
- Web Workers for heavy processing

## 🚀 Quick Wins (Implement First)

1. **Promise.all for parallel fetching** ✅ (Already done)
2. **Add lazy loading to images** (5 min fix)
3. **Increase Redis cache TTL** (1 min fix)
4. **Add preconnect headers** (2 min fix)
5. **Optimize Strapi populate queries** (10 min fix)

## 📊 Measuring Impact

Use these tools to measure improvements:
- Lighthouse CI in GitHub Actions
- Web Vitals monitoring
- Real User Monitoring (RUM) via LogRocket
- Server-side timing with `performance.now()`

## 🎯 Performance Targets

- **LCP (Largest Contentful Paint)**: < 2.5s
- **FID (First Input Delay)**: < 100ms
- **CLS (Cumulative Layout Shift)**: < 0.1
- **TTFB (Time to First Byte)**: < 600ms