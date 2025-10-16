import OpenAI from 'openai';
import type { ChatCompletionMessageParam } from 'openai/resources/index.mjs';
import { OPENAI_API_KEY, OPENAI_ORG_ID } from '$env/static/private';
import { getOpenAIModel } from '$lib/services/translation-config';
import { getAllTenants } from '$lib/tenant';
import { languages } from '$lib/shared.js';

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
  organization: OPENAI_ORG_ID
});

const tenants = getAllTenants(); // Load all tenants at startup

// Create language mapping from shared language list
const LANGUAGE_NAMES = languages.reduce((acc, lang) => {
  acc[lang.languageCode] = lang.englishName;
  return acc;
}, {} as Record<string, string>);

export async function translateContent(
  text: string, 
  sourceLocale: string, 
  targetLocale: string
): Promise<string> {
  if (!text || !text.trim()) {
    return text;
  }

  // Skip translation if target is same as source
  if (sourceLocale === targetLocale) {
    return text;
  }

  try {
    return await translateWithOpenAI(text, sourceLocale, targetLocale);
  } catch (error) {
    console.error(`Translation failed for ${targetLocale}:`, error);
    // Return original text on translation failure
    return text;
  }
}

async function translateWithOpenAI(
  text: string,
  sourceLocale: string,
  targetLocale: string
): Promise<string> {
  const sourceLangName = LANGUAGE_NAMES[sourceLocale] || sourceLocale;
  const targetLangName = LANGUAGE_NAMES[targetLocale] || targetLocale;

  const messages: ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: 'You are a professional translator working for a website. Your translations are optimized for SEO, prioritizing keywords that are more commonly used and searched for in the target language. Maintain the original capitalization, formatting, and structure. Preserve the original length and tone as much as possible to fit seamlessly within the UI. Only return the translated text, nothing else.'
    },
    {
      role: "user", 
      content: `Translate the following text from ${sourceLangName} to ${targetLangName}:\n\n${text}`
    }
  ];

  const response = await openai.chat.completions.create({
    model: getOpenAIModel(),
    messages: messages,
    max_completion_tokens: Math.max(500, text.length * 2) // Ensure enough tokens for longer text
  });

  const translatedText = response.choices[0].message?.content?.trim();
  
  if (!translatedText) {
    throw new Error('No translation returned from OpenAI');
  }

  return translatedText;
}

export async function translateJSON(
  data: Record<string, any>,
  sourceLocale: string,
  targetLocale: string
): Promise<Record<string, any>> {
  // Skip translation if target is same as source
  if (sourceLocale === targetLocale) {
    return data;
  }

  const sourceLangName = LANGUAGE_NAMES[sourceLocale] || sourceLocale;
  const targetLangName = LANGUAGE_NAMES[targetLocale] || targetLocale;

const messages: ChatCompletionMessageParam[] = [
  {
    role: "system",
    content: `You are a professional translator. Translate all string values in the provided JSON from ${sourceLangName} to ${targetLangName} (ISO 639-1 code is "${targetLocale}"). 
Rules:
- Only translate string values, preserve all keys, numbers, booleans, dates and null values exactly as they are
- Maintain the exact JSON structure and nesting
- Preserve HTML tags, markdown formatting, and special characters
- Keep similar text length to fit UI constraints
- Optimize translations for SEO in the target locale: 
   • Use the most commonly searched and widely understood terms in that language, rather than formal, academic, or uncommon equivalents  
   • Ensure wording reflects how native users would search for or phrase the concept online (e.g., "teacher" → "prof" in French, not "Professeur" "instructeur" or "éducateur")  
   • When multiple valid translations exist, choose the one that maximizes discoverability and aligns with everyday usage
- Do not translate the string value for the keys named or including the text: "tenant", "type", "url" or "id"
- Do not translate the following strings: ${tenants.map(t => '"' + t.displayName + '"').join(', ')}
- You must respond with valid JSON only`
  },
  {
    role: "user",
    content: JSON.stringify(data)
  }
];

  const maxRetries = 3;
  let lastError: any = null;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await openai.chat.completions.create({
        model: getOpenAIModel(),
        messages: messages,
        reasoning_effort: "medium",
        response_format: { type: "json_object" },
      });

      const translatedContent = response.choices[0].message?.content;
      
      if (!translatedContent) {
        throw new Error('No translation returned from OpenAI');
      }

      // Check if we hit the token limit
      if (response.choices[0].finish_reason === 'length') {
        console.warn('Translation may be incomplete due to token limit');
      }

      // Try to parse the JSON
      const parsedContent = JSON.parse(translatedContent);
      
      // Validate the parsed content is not null/empty and has properties
      if (!parsedContent || typeof parsedContent !== 'object' || Object.keys(parsedContent).length === 0) {
        throw new Error('Parsed JSON is null, empty, or invalid');
      }
      
      // Success! Return the parsed content
      console.log(`Translation succeeded on attempt ${attempt}`);
      return parsedContent;
      
    } catch (error) {
      lastError = error;
      console.error(`JSON translation attempt ${attempt}/${maxRetries} failed:`, error instanceof Error ? error.message : error);
      
      // If this isn't the last attempt, wait a bit before retrying
      if (attempt < maxRetries) {
        console.log(`Retrying translation (attempt ${attempt + 1}/${maxRetries})...`);
        await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second between retries
      }
    }
  }
  
  // All attempts failed
  console.error(`All ${maxRetries} translation attempts failed. Returning original data. Last error:`, lastError);
  return data;
}

export function getSupportedLanguages(): string[] {
  return languages.map(lang => lang.languageCode);
}