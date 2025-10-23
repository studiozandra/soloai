import OpenAI from "openai";
import fs from "fs"; // Import the 'fs' module
import { languages } from "../src/lib/shared.js";
import type { ChatCompletionMessageParam } from "openai/resources/index.mjs";
import type { Language } from "../src/lib/datatypes.js";
import dotenv from 'dotenv';
import { isEqual } from "lodash-es";
// NOTE: getAllTenants relies on Vite transforms (import.meta.glob, define __TENANT__).
// We will load it via Vite's SSR loader at runtime instead of importing directly here.

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  organization: process.env.OPENAI_ORG_ID
});

export async function translateParaglideMessages(path: string) {
	console.log('🌐 Starting translation process...');

	const englishPathOld = `${path}/en.old.json`;
	const englishPath = `${path}/en.json`;

	// Read English content
	const englishContent = JSON.parse(fs.readFileSync(englishPath, 'utf-8'));

	// Read old English content, or create empty if doesn't exist
	let englishContentOld: any = {};
	if (fs.existsSync(englishPathOld)) {
		englishContentOld = JSON.parse(fs.readFileSync(englishPathOld, 'utf-8'));
	}

	// Use lodash to compare objects deeply
	const hasChanges = !isEqual(englishContent, englishContentOld);
	console.log(`   🔍 Comparing en.json with en.old.json... Has changed: ${hasChanges}`);

	if (!hasChanges) {
		console.log('   ✅ No changes detected in en.json - skipping translation');
		console.log('✅ Translation process complete\n');
		return;
	}

	// Find what changed for logging purposes
	const changedKeys = Object.keys(englishContent).filter(
		(key) => !isEqual(englishContent[key], englishContentOld[key])
	);
	const newKeys = Object.keys(englishContent).filter((key) => !(key in englishContentOld));
	const totalChanges = [...new Set([...changedKeys, ...newKeys])].length;

	console.log(`   📝 Detected ${totalChanges} changed or new entries in en.json`);

	// List of terms that should not be translated (e.g., brand names)
	const dontTranslate = await getTenantDisplayNamesViaVite();

	// Process all languages in parallel
	const translationPromises = languages
		.filter((lang) => lang.languageCode !== 'en')
		.map(async (lang) => {
			const langPath = `${path}/${lang.languageCode}.json`;
			let langContent: any = {};
			let langModifiedTime = 0;

			if (fs.existsSync(langPath)) {
				langContent = JSON.parse(fs.readFileSync(langPath, 'utf-8'));
				const langStats = fs.statSync(langPath);
				langModifiedTime = langStats.mtimeMs;
			}

			// Find entries that need translation (new or changed)
			const newAndUpdatedEntries: any = {};
			for (const [key, value] of Object.entries(englishContent)) {
				// Check if key is missing or value is different
				if (!langContent.hasOwnProperty(key) || !isEqual(langContent[key], value)) {
					newAndUpdatedEntries[key] = value;
				}
			}

			const needsTranslation = Object.keys(newAndUpdatedEntries).length > 0;

			if (needsTranslation) {
				console.log(
					`   Translating ${Object.keys(newAndUpdatedEntries).length} entries for ${lang.englishName} (${lang.languageCode})...`
				);

				const translation = await translateNewEntries(
					newAndUpdatedEntries,
					lang,
					dontTranslate
				);
				const updatedLangContent = { ...langContent, ...translation };

				// Write updated translations (using tabs for consistency with Paraglide)
				fs.writeFileSync(langPath, JSON.stringify(updatedLangContent, null, '\t'), 'utf-8');
				console.log(`   ✅ ${lang.englishName} updated`);
			} else {
				console.log(`   ⏭️  ${lang.englishName} - up to date`);
			}
		});

	// Wait for all translations to complete
	await Promise.all(translationPromises);

	// Save current English content as old if there were changes OR if it doesn't exist yet (first run)
	const isFirstRun = !fs.existsSync(englishPathOld);
	if (hasChanges || isFirstRun) {
		fs.writeFileSync(englishPathOld, JSON.stringify(englishContent, null, '\t'), 'utf-8');
		if (isFirstRun) {
			console.log('   💾 Created en.old.json for future comparison');
		} else {
			console.log('   💾 Updated en.old.json for future comparison');
		}
	}

	console.log('✅ Translation process complete\n');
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
    model: process.env.OPENAI_MODEL || "gpt-5-mini",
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