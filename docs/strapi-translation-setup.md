# Strapi Translation Setup Guide

This guide explains how to configure automatic content translation in your Strapi admin panel.

## Prerequisites

1. **Environment Variables**: Add these to your `.env` files:
   ```env
   STRAPI_WEBHOOK_SECRET=your-secure-random-string
   OPENAI_API_KEY=your-openai-api-key
   OPENAI_ORG_ID=your-openai-organization-id  # Optional
   ```

2. **Supported Content Types**: By default, these content types will be auto-translated:
   - `homepage-alerts`
   - `blog-posts`
   - `pages`
   - `faqs`
   - `announcements`

## Strapi Admin Configuration

### 1. Enable Internationalization (i18n)

1. Go to **Settings** → **Plugins** in your Strapi admin
2. Find **Internationalization** and click **Enable**
3. Configure your locales:
   - Default locale: `English (en)`
   - Additional locales: `French (fr)`, `Hindi (hi)`, `Spanish (es)`, `Portuguese (pt)`, `German (de)`, `Italian (it)`, `Urdu (ur)`, `Finnish (fi)`, `Norwegian (nb)`, `Arabic (ar)`, `Russian (ru)`

### 2. Configure Content Types for i18n

For each content type you want to translate:

1. Go to **Content-Types Builder**
2. Select your content type (e.g., `homepage-alerts`)
3. Click **Configure the view**
4. Under **Advanced Settings**:
   - Enable **Enable localization for this Content-Type**
   - Save your changes

### 3. Set Up Webhook

1. Go to **Settings** → **Webhooks**
2. Click **Create new webhook**
3. Configure the webhook:
   - **Name**: `Auto Translation`
   - **URL**: `https://yourdomain.com/api/translate`
   - **Events**: Select **Entry (publish)**
   - **Headers**: Add `x-strapi-signature` with your `STRAPI_WEBHOOK_SECRET` value

### 4. Field Configuration

Ensure your content types have properly named fields that match translation patterns:

**Automatically Translated Fields:**
- `title` - Main title/heading
- `content` - Rich text content  
- `description` - Description text
- `text` - Any text field
- `body` - Body content
- `summary` - Summary text
- `name` - Name fields
- `label` - Labels
- `alt` - Alt text for images
- `caption` - Image captions

**Never Translated Fields:**
- `id`, `documentId`, `locale`
- `createdAt`, `updatedAt`, `publishedAt`
- `slug`, `url`, `email`
- `password`, `token`, `key`, `secret`

## Translation Service

**OpenAI GPT-4o** is used for all translations:
- High-quality translations for all supported languages
- SEO-optimized content with proper keyword selection
- Maintains formatting, capitalization, and structure
- Supports the following languages:
  - **French (fr)** - Français
  - **Hindi (hi)** - हिन्दी
  - **Spanish (es)** - Español
  - **Portuguese (pt)** - Português
  - **German (de)** - Deutsch
  - **Italian (it)** - Italiano
  - **Urdu (ur)** - اردو (RTL)
  - **Finnish (fi)** - Suomi
  - **Norwegian (nb)** - Norsk
  - **Arabic (ar)** - العربية (RTL)
  - **Russian (ru)** - Русский

## How It Works

1. **Publish Content**: Create and publish content in English (default locale)
2. **Webhook Trigger**: Strapi sends webhook to `/api/translate`
3. **Auto Translation**: System translates to all configured target locales
4. **Content Creation**: Translated versions are automatically created in Strapi

## Customizing Translation Behavior

To modify which content types or fields are translated, edit:
```typescript
// src/lib/services/translation-config.ts
export const defaultTranslationConfig = {
  enabledContentTypes: [
    'your-content-type',  // Add your content types here
    // ...
  ],
  targetLocales: ['fr', 'hi', 'es', 'pt', 'de', 'it', 'ur', 'fi', 'nb', 'ar', 'ru'],  // Current languages from shared.js
  openaiModel: 'gpt-4o',  // Change OpenAI model if needed
  // ...
}
```

## Testing the Setup

1. Create a new entry in an enabled content type (in English)
2. Publish the entry
3. Check the **Content Manager** for your content type
4. You should see translated versions appear automatically
5. Check server logs for translation status

## Troubleshooting

**Webhook not triggering:**
- Verify webhook URL is correct and accessible
- Check that webhook secret matches environment variable
- Ensure webhook is enabled for "Entry (publish)" events

**Translations not appearing:**
- Check server logs for translation errors
- Verify OpenAI API key is correct and has sufficient quota
- Ensure content type is enabled in translation config
- Check that fields contain translatable content

**Poor translation quality:**
- OpenAI GPT-4o provides high-quality translations
- Consider adjusting the system prompt in `translate-service.ts`
- Review and edit translations manually if needed

## API Costs

**OpenAI GPT-4o:**
- Input: $2.50 per 1M tokens
- Output: $10.00 per 1M tokens
- Typical translation: 100-500 tokens per content piece
- Cost estimate: $0.001-$0.005 per translated content item

Monitor your usage in the OpenAI dashboard and set usage limits as needed.