import OpenAI from "openai";
import fs from "fs";
import { config as dotenvConfig } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { languages } from "../src/lib/shared.js";

// Get the directory of this module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Determine which .env file to load based on APP and NODE_ENV
const tenantName = process.env.APP || 'lupinlearn';
const environment = process.env.NODE_ENV || 'development';
const envFile = join(__dirname, '..', `.env.${tenantName}.${environment}`);

// Load environment variables from the appropriate tenant-specific .env file
dotenvConfig({ path: envFile });

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    organization: process.env.OPENAI_ORG_ID
});
translateParaglideMessages('./messages');
export async function translateParaglideMessages(path) {
    // Enumerate the language files in the path provided using fs.readdirSync
    const englishPathOld = `${path}/en.old.json`;
    const englishPath = `${path}/en.json`;
    const englishContent = JSON.parse(fs.readFileSync(englishPath, "utf-8"));
    const englishContentOld = JSON.parse(fs.readFileSync(englishPathOld, "utf-8"));
    const englishStats = fs.statSync(englishPath);
    const englishModifiedTime = englishStats.mtimeMs;
    const updatedEntries = {};
    for (const [key, value] of Object.entries(englishContent)) {
        if (englishContentOld[key] !== value) {
            updatedEntries[key] = value;
        }
    }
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
            const newAndUpdatedEntries = { ...updatedEntries };
            for (const [key, value] of Object.entries(englishContent)) {
                if (!langContent.hasOwnProperty(key)) {
                    newAndUpdatedEntries[key] = value;
                }
            }
            if (Object.keys(newAndUpdatedEntries).length > 0) {
                const translation = await translateNewEntries(newAndUpdatedEntries, lang);
                const updatedLangContent = { ...langContent, ...translation };
                fs.writeFileSync(langPath, JSON.stringify(updatedLangContent, null, 2), "utf-8");
                console.log(`Translation for ${lang.languageCode} has been updated with new entries.`);
            }
            else {
                console.log(`No new entries to translate for ${lang.languageCode}.`);
            }
        }
        else {
            console.log(`Translation for ${lang.languageCode} is up to date.`);
        }
    }
    // Overwite the old English content with the new content
    fs.writeFileSync(`${path}/en.old.json`, JSON.stringify(englishContent, null, 2), "utf-8");
}
async function translateNewEntries(entries, lang) {
    const messages = [
        {
            role: "system",
            content: [
                { type: "text", text: 'You are a language expert working for LupinLearn, an AI startup focused on supporting teachers and schools. Your translations are optimized for SEO, prioritizing keywords that are more commonly used and searched for in the target language. For example, when translating the English word "Teacher" to French, use "Prof" instead of "Éducateur," as "Prof" is more widely recognized and searched. Maintain the original capitalization of words in the translation. Ensure that any capitalized words in the source text remain capitalized in the translated text. Additionally, ensure that translations preserve the original length of the text or the number of tokens to fit seamlessly within the UI.' }
            ]
        },
        {
            role: "user",
            content: [
                { type: "text", text: `Translate the following JSON entries - the values of the keys, and not the keys themselves - to the '${lang.languageCode}, ${lang.englishName}' language. Maintain the JSON structure in your response.` },
                { type: "text", text: JSON.stringify(entries, null, 2) }
            ]
        },
    ];
    const response = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: messages,
        response_format: { type: "json_object" }
    });
    if (response.choices[0].message?.content) {
        return JSON.parse(response.choices[0].message.content);
    }
}
