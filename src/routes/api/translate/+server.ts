import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { strapiClient, StrapiContent } from '$lib/services/strapi';
import { translateJSON } from './translate-service';
import { defaultTranslationConfig } from '$lib/services/translation-config';
import { STRAPI_JWT } from '$env/static/private';
import { RedisCache } from '$lib/services/redis';
import { dev } from '$app/environment';

interface StrapiWebhookPayload {
  event: string;
  createdAt: string;
  model: string;
  entry: {
    id: number;
    documentId: string;
    locale: string;
    [key: string]: any;
  };
}

export const POST: RequestHandler = async ({ request }) => {
  try {
    // Verify webhook secret
    const signature = request.headers.get('Authorization');

    // Re-parse the request body since we consumed it
    if (!signature || signature !== STRAPI_JWT) {
      return json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload: StrapiWebhookPayload = await request.json();

    // Save to filesystem for debugging at e:/temp/strapi_webhook_debug_${Date.now()}.json
    try {
      const fs = await import('fs');
      const debugPath = `c:/temp/strapi_webhook_debug_${Date.now()}.json`;
      // respect the json format indentation
      fs.writeFileSync(debugPath, JSON.stringify(payload, null, 2));
    } catch {
      // Ignore filesystem errors
      console.error('Failed to write debug file');
    }

    
    // Only process entry.publish events
    if (!(payload.event === 'entry.publish' && payload?.entry?.publishedAt)) {
      return json({ message: 'Event ignored' }, { status: 200 });
    }

    const { model, entry } = payload;

    const strapiContent = new StrapiContent();
    const redisCache = new RedisCache({
      prefix: 'strapi:',
      ttlSeconds: dev ? 30 : 300, // 30 seconds in dev, 5 minutes in production
    });

    // Skip if already a translation (non-source locale)
    if (entry.locale !== defaultTranslationConfig.sourceLocale) {
      const key = strapiContent.getCacheKey(model, entry.locale, { id: entry.id });
      redisCache.delete(key); // Invalidate cache for this entry
      return json({ message: 'Translation entry ignored' }, { status: 200 });
    }

    // Use configured target locales
    const targetLocales = defaultTranslationConfig.targetLocales;
    
    // Start translation process for each target locale
    const translationPromises = targetLocales.map(async (targetLocale) => {
      try {
        await translateAndCreateEntry(model, entry, targetLocale);
        return { locale: targetLocale, status: 'success' };
      } catch (error) {
        console.error(`Translation failed for ${targetLocale}:`, error);
        const errorMessage = error instanceof Error ? error.message : String(error);
        return { locale: targetLocale, status: 'error', error: errorMessage };
      }
    });

    const results = await Promise.allSettled(translationPromises);
    
    return json({
      message: 'Translation process completed',
      results: results.map(result => 
        result.status === 'fulfilled' ? result.value : { status: 'error', error: result.reason }
      )
    });

  } catch (error) {
    console.error('Translation webhook error:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
};

// Helper function to recursively remove system fields from nested objects
function removeSystemFields(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  
  // System fields to remove at any level
  const systemFields = [
    'id', 'documentId', 'locale', 'createdAt', 'updatedAt', 
    'publishedAt', 'createdBy', 'updatedBy', 'localizations'
  ];
  
  if (Array.isArray(obj)) {
    return obj.map(item => removeSystemFields(item));
  }
  
  if (typeof obj === 'object') {
    const cleaned = { ...obj };
    
    // Remove system fields from this level
    systemFields.forEach(field => delete cleaned[field]);
    
    // Recursively clean nested objects
    Object.keys(cleaned).forEach(key => {
      if (typeof cleaned[key] === 'object') {
        cleaned[key] = removeSystemFields(cleaned[key]);
      }
    });
    
    return cleaned;
  }
  
  return obj;
}

async function translateAndCreateEntry(model: string, sourceEntry: any, targetLocale: string) {
  // Get the correct API endpoint name (usually plural for collections)
  const endpoint = model.endsWith('s') ? model : `${model}s`;
  
  // Get the collection from Strapi client using the correct endpoint
  const collection = strapiClient.collection(endpoint);
  
  // Check if translation already exists
  const existingTranslation = await collection.find({
    filters: {
      documentId: { $eq: sourceEntry.documentId },
      locale: { $eq: targetLocale }
    }
  }).catch(() => {
    return { data: [] }; // Assume no existing translation on error
  });

  if (existingTranslation.data && existingTranslation.data.length > 0) {
    console.log(`Translation already exists for ${model}:${sourceEntry.documentId} in ${targetLocale}`);
    return;
  }

  // Prepare data for translation - recursively remove system fields
  const dataToTranslate = removeSystemFields(sourceEntry);
  
  // Check if there's any content to translate (at least one string field)
  const hasTranslatableContent = Object.values(dataToTranslate).some(value => 
    typeof value === 'string' || 
    (Array.isArray(value) && value.length > 0) ||
    (typeof value === 'object' && value !== null)
  );
  
  if (!hasTranslatableContent) {
    console.log(`No translatable content found for ${model}:${sourceEntry.documentId}`);
    return;
  }

  // Translate the entire object at once using JSON mode
  const translatedData = await translateJSON(dataToTranslate, 'en', targetLocale);
  
  // In Strapi v5, we need to use update with locale parameter to create a localized version
  // The documentId identifies the document, and locale specifies which version to create/update
  try {
    await collection.update(
      sourceEntry.documentId, 
      translatedData,  // The translated data
      { locale: targetLocale }  // Query params with locale
    );
    console.log(`Created translation for ${model}:${sourceEntry.documentId} in ${targetLocale}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`Failed to create translation for ${model}:${sourceEntry.documentId} in ${targetLocale}:`, message);
    throw err;
  }
}