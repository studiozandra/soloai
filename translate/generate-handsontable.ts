import OpenAI from "openai";
import { languages } from "../src/lib/shared.js";
import fs from "fs"; // Import the 'fs' module
import path from "path"; // Import the 'path' module
import { pathToFileURL } from 'url'; // Importing required functions
import type { ChatCompletionMessageParam } from "openai/resources/index.mjs";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  organization: process.env.OPENAI_ORG_ID
});

const datapath = path.join(path.resolve(), "src/routes/app/tools/quiz");

translate();

export async function translate() {
  
  const handsontableData = await import(pathToFileURL(path.join(datapath, 'Handsontable-data.js')).toString());
  const handsontableHeaderData = await import(pathToFileURL(path.join(datapath, 'Handsontable-headers.js')).toString());

  await translateHandsontableDataSet(datapath, handsontableData, "Handsontable-data.js", "Format your response as an array of arrays, similar to the input data, associated with the object key 'response'");
  await translateHandsontableDataSet(datapath, handsontableHeaderData, "Handsontable-headers.js", "Format your response as an array of strings, associated with the object key 'response'");
}

export async function translateHandsontableDataSet(datapath, data, filename, prompt) {
  const englishData = data["data_en"];

  const allLanguageData = Object.keys(data).map(key => {
    return {lang: key.replace("data_", ""), data: data[key]};
  })
  
  const languagesToProcess = languages
    // .filter(lang => lang.languageCode === "fr")
    .filter(lang => lang.languageCode !== "en" && !data[`data_${lang.languageCode}`]);
  
  for (const lang of languagesToProcess) {
    let translated = await translateNewEntries(englishData, lang, prompt);
    if (!Array.isArray(translated) && Array.isArray(translated[Object.keys(translated)[0]])) {
      translated = translated[Object.keys(translated)[0]];
    }
    allLanguageData.push({lang: lang.languageCode, data: translated});
    const fileContent = allLanguageData.map(langData => {
      return `export const data_${langData.lang} = ${JSON.stringify(langData.data, null, 2)};`;
    });
    // Write the fileContent to the Handsontable-data.js file in the path provided
    fs.writeFileSync(path.join(datapath, filename), fileContent.join("\n"), "utf-8");
  }
}

async function translateNewEntries(json, lang, prompt) {
  const messages = [
    {
      role: "system",
      content: [
        { type: "text", text: `You are a language expert working for LupinLearn, an AI startup focused on supporting teachers and schools. Your role is translating structured data. ${prompt}.` }
      ]
    } as ChatCompletionMessageParam,
    {
      role: "user",
      content: [
        { type: "text", text: `Translate the text in this JSON array to the '${lang.languageCode}, ${lang.englishName}' language.${prompt}.` },
        { type: "text", text: JSON.stringify(json, null, 2) }
      ]
    } as ChatCompletionMessageParam,
  ];

  const response = await openai.chat.completions.create({
    model: "gpt-4o-2024-08-06",
    messages: messages,
    response_format: { type: "json_object" }
  });

  if (response.choices[0].message?.content) {
    return JSON.parse(response.choices[0].message.content);
  }
}