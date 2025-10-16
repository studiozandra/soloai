import OpenAI from "openai";
import fs from "fs"; // Import the 'fs' module
import { languages } from "../src/lib/shared.js";
import type { ChatCompletionMessageParam } from "openai/resources/index.mjs";
import type { Language } from "../src/lib/datatypes.js";
import dotenv from 'dotenv';
// NOTE: getAllTenants relies on Vite transforms (import.meta.glob, define __TENANT__).
// We will load it via Vite's SSR loader at runtime instead of importing directly here.

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  organization: process.env.OPENAI_ORG_ID
});

export async function translateParaglideMessages(path: string) {
  // Enumerate the language files in the path provided using fs.readdirSync
  const englishPathOld = `${path}/en.old.json`;
  const englishPath = `${path}/en.json`;
  const englishContent = JSON.parse(fs.readFileSync(englishPath, "utf-8"));
  const englishContentOld = JSON.parse(fs.readFileSync(englishPathOld, "utf-8"));
  const englishStats = fs.statSync(englishPath);
  const englishModifiedTime = englishStats.mtimeMs;
  const updatedEntries:any = {};

  for (const [key, value] of Object.entries(englishContent)) {
    if (englishContentOld[key] !== value) {
      updatedEntries[key] = value;
    }
  }

  // Preload tenant display names through Vite so we can mark them as do-not-translate
  const dontTranslate = await getTenantDisplayNamesViaVite();

  for (const lang of languages.filter(lang => lang.languageCode !== "en")) {
    const langPath = `${path}/${lang.languageCode}.json`;
    let langContent = {};
    let langModifiedTime = 0;

    if (fs.existsSync(langPath)) {
      langContent = JSON.parse(fs.readFileSync(langPath, "utf-8"));
      const langStats = fs.statSync(langPath);
      langModifiedTime = langStats.mtimeMs;
    }

    
    if (englishModifiedTime > langModifiedTime) {
      const newAndUpdatedEntries = {...updatedEntries};

      for (const [key, value] of Object.entries(englishContent)) {
        if (!langContent.hasOwnProperty(key)) {
          newAndUpdatedEntries[key] = value;
        }
      }

      if (Object.keys(newAndUpdatedEntries).length > 0) {
        const translation = await translateNewEntries(newAndUpdatedEntries, lang, dontTranslate);
        const updatedLangContent = { ...langContent, ...translation };
        fs.writeFileSync(langPath, JSON.stringify(updatedLangContent, null, 2), "utf-8");
        console.log(`Translation for ${lang.languageCode} has been updated with new entries.`);
      } else {
        console.log(`No new entries to translate for ${lang.languageCode}.`);
      }
    } else {
      console.log(`Translation for ${lang.languageCode} is up to date.`);
    }
  }
  // Overwite the old English content with the new content
  fs.writeFileSync(`${path}/en.old.json`, JSON.stringify(englishContent, null, 2), "utf-8");
}

async function translateNewEntries(entries: any, lang: Language, dontTranslate: string[]) {
  const messages = [
    {
      role: "system",
      content: [
        { type: "text", text: 'You are a language expert working for an online website. Your translations are optimized for SEO, prioritizing keywords that are more commonly used and searched for in the target language. Maintain the original capitalization of words in the translation. Ensure that any capitalized words in the source text remain capitalized in the translated text. Additionally, ensure that translations preserve the original length of the text or the number of tokens to fit seamlessly within the UI.' }
      ]
    } as ChatCompletionMessageParam,
    {
      role: "user",
      content: [
        { type: "text", text: `Translate the following JSON entries - the values of the keys, and not the keys themselves - to the '${lang.languageCode}, ${lang.englishName}' language. Maintain the JSON structure in your response. Do NOT translate the following text: ` + dontTranslate.map(name => `"${name}"`).join(", ") + "." },
        { type: "text", text: JSON.stringify(entries, null, 2) }
      ]
    } as ChatCompletionMessageParam,
  ];

  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: messages,
    response_format: { type: "json_object" }
  });

  if (response.choices[0].message?.content) {
    return JSON.parse(response.choices[0].message.content);
  }
}

// Loads the tenant registry using Vite's SSR loader so that import.meta.glob and
// the __TENANT__ define are available. Returns an array of tenant display names.
async function getTenantDisplayNamesViaVite(): Promise<string[]> {
  try {
    const { createServer } = await import('vite');
    const server = await createServer({
      configFile: false, // avoid re-loading the project's config to prevent recursion
      logLevel: 'error',
      root: process.cwd(),
      // Provide the build-time define used by the tenant registry
      define: {
        __TENANT__: JSON.stringify(process.env.TENANT || 'lupinlearn')
      }
    });
    try {
      // Root-relative path for ssrLoadModule
      const mod: any = await server.ssrLoadModule('/src/lib/tenant/registry.ts');
      const tenants = typeof mod.getAllTenants === 'function' ? mod.getAllTenants() : [];
      return (tenants || []).map((t: any) => t?.displayName).filter(Boolean);
    } finally {
      await server.close();
    }
  } catch (err) {
    // Gracefully degrade if tenant registry can't be loaded (e.g., during initial build before svelte-kit sync)
    console.warn('Unable to load tenant registry via Vite; proceeding without a do-not-translate list.');
    return [];
  }
}