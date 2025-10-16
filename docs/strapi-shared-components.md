# Strapi Shared Components Setup

## Step 1: Create Shared Components in Strapi Admin

### 1. Component: `shared.tenant-fields`
- **Category**: shared
- **Name**: tenant-fields
- **Fields**:
  - `tenant` (Enumeration)
    - Values: `lupinlearn`, `bsos` (add more as needed)
    - Required: Yes
    - Default: `lupinlearn`

### 2. Component: `shared.scheduling`
- **Category**: shared  
- **Name**: scheduling
- **Fields**:
  - `startDate` (Datetime) - Optional
  - `endDate` (Datetime) - Optional
  - `priority` (Number/Integer) - Default: 0
  - `enabled` (Boolean) - Default: true

### 3. Component: `shared.seo`
- **Category**: shared
- **Name**: seo
- **Fields**:
  - `metaTitle` (Text) - Required
  - `metaDescription` (Text, max 160 chars) - Required  
  - `keywords` (Text) - Optional
  - `metaImage` (Media/Single Image) - Optional

### 4. Component: `shared.button-link`
- **Category**: shared
- **Name**: button-link
- **Fields**:
  - `text` (Text) - Required
  - `url` (Text) - Required
  - `openInNewTab` (Boolean) - Default: false

## Step 2: Update Frontend Types

When fetching content, the data structure will be nested:

```typescript
interface HomepageAlert extends StrapiDocument {
  tenant: string;
  scheduling: {
    startDate?: string;
    endDate?: string;
    priority: number;
    enabled: boolean;
  };
  title: string;
  content: string;
  // ... other fields
}
```

## Step 3: Update Frontend Queries

```typescript
// Fetch with nested tenant field
const alertsResponse = await strapiContent.fetchContent<HomepageAlert>('homepage-alerts', locale, {
  filters: {
    tenant: { $eq: tenant.id },
    'scheduling.enabled': { $eq: true },
    $and: [
      {
        $or: [
          { 'scheduling.startDate': { $null: true } },
          { 'scheduling.startDate': { $lte: now } }
        ]
      },
      {
        $or: [
          { 'scheduling.endDate': { $null: true } },
          { 'scheduling.endDate': { $gte: now } }
        ]
      }
    ]
  },
  sort: ['scheduling.priority:desc', 'createdAt:desc'],
  populate: {
    scheduling: true,
    ctaButton: true
  }
});
```

## Benefits of This Approach:

1. **DRY Principle**: Define once, use everywhere
2. **Consistency**: Same field structure across all content types
3. **Maintainability**: Update in one place affects all content types
4. **Type Safety**: Can create shared TypeScript interfaces
5. **Flexibility**: Can mix shared components with unique fields

## Example Usage in Multiple Content Types:

### Page Content Type:
```json
{
  "attributes": {
    "tenant": {
      "type": "string"
    },
    "seo": {
      "type": "component",
      "component": "shared.seo"
    },
    "title": { "type": "string" },
    "content": { "type": "richtext" }
  }
}
```

### Blog Post Content Type:
```json
{
  "attributes": {
    "tenant": {
      "type": "string"
    },
    "scheduling": {
      "type": "component",
      "component": "shared.scheduling"
    },
    "seo": {
      "type": "component",
      "component": "shared.seo"
    },
    "title": { "type": "string" },
    "content": { "type": "richtext" },
    "author": { "type": "string" }
  }
}
```

This way, all your content types can share common field groups while maintaining their unique fields!