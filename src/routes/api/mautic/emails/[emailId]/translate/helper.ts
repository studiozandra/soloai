/* eslint-disable @typescript-eslint/no-explicit-any */
import { html2text } from "$lib/helpers/helpers";
import mautic from "$lib/services/mautic";
import openai from "$lib/services/openai";
import { languages } from "$lib/shared";
import * as cheerio from 'cheerio';

function extractContentAndAlt(html: string): string[] {
    const extractedData: { [tag: string]: string[] } = {
        title: [],
        p: [],
        a: [],
        span: [],
        alt: [],
    };

    // Load the HTML into cheerio
    const $ = cheerio.load(html);

    // Set to keep track of content that has already been added
    const contentSet = new Set<string>();

    // Tags to extract
    const tags = ['title', 'p', 'a', 'span'];

    // Tags to consider when recursing
    const recurseTags = new Set(['span', 'a', 'p']);

    // Recursive function to extract innermost content
    function extractInnermostContent(
        $elem: cheerio.Cheerio<any>,
        tag: string
    ): void {
        // Get the inner HTML
        const innerHTML = $elem.html()?.trim();
        if (!innerHTML) return;

        // Check if innerHTML starts with any of the recurse tags
        const startsWithTag = Array.from(recurseTags).some(recurseTag =>
            innerHTML.startsWith(`<${recurseTag}`)
        );

        if (startsWithTag) {
            // Recurse into child elements
            $elem.children().each((_, childElem) => {
                const $child = $(childElem);
                const childTag = $child[0].tagName.toLowerCase();
                if (recurseTags.has(childTag)) {
                    extractInnermostContent($child, childTag);
                }
            });
        } else {
            // Collect the content if not already collected
            if (!contentSet.has(innerHTML)) {
                contentSet.add(innerHTML);
                extractedData[tag].push(innerHTML);
            }
        }
    }

    // Start extraction for each specified tag
    tags.forEach(tag => {
        $(tag).each((_, elem) => {
            const $elem = $(elem);
            extractInnermostContent($elem, tag);
        });
    });

    // Extract 'alt' attributes from 'a' and 'img' tags
    ['a', 'img'].forEach(tag => {
        $(tag).each((_, elem) => {
            const altText = $(elem).attr('alt');
            if (altText && !contentSet.has(altText)) {
                contentSet.add(altText);
                extractedData['alt'].push(altText.trim());
            }
        });
    });

    return cleanUpExtractedData(extractedData);
}

function cleanUpExtractedData (extractedData: { [tag: string]: string[] }): string[] {
  // Remove each element that is starting with a <img> tag or a <br> tag
  for (const tag in extractedData) {
    extractedData[tag] = extractedData[tag].filter(text => !text.startsWith("<img") && !text.startsWith("<br"));
    // Remove empty strings
    extractedData[tag] = extractedData[tag].filter(text => text.trim().length > 0);
    // Remove strings that are just non-breaking spaces
    extractedData[tag] = extractedData[tag].filter(text => text.trim() !== "&nbsp;");
    // Remove strings that are just one punctuation character
    extractedData[tag] = extractedData[tag].filter(text => text.trim().length > 1);
    // Remove strings that start with { and end with }
    extractedData[tag] = extractedData[tag].filter(text => !text.startsWith("{") && !text.endsWith("}"));
    // Remove strings that are just URLs with no other text after them
    extractedData[tag] = extractedData[tag].filter(text => !/^https?:\/\/\S+$/.test(text.trim()));
    // Remove the string that are the Unicode Word Joiner \u2060 
    extractedData[tag] = extractedData[tag].filter(text => text.replaceAll("\u2060", "").trim().length > 0);
  }
  // Flatten and reduce to an array of unique, non empty values
  const uniqueValues = Array
    .from(new Set(Object.values(extractedData).flat()))
    .filter(text => text);

  return uniqueValues;
}

export async function translateEmail(emailId: number, onlyLanguages: string[]) {
  const mauticClient = new mautic();
  const openaiClient = new openai();
  const originalEmail = await mauticClient.getEmail(emailId);

  let languagesToProcess = languages
    .filter(lang => lang.languageCode !== "en")
    .filter(lang => onlyLanguages.length > 0 ? onlyLanguages.includes(lang.languageCode) : true)

  // remove the languages that are in originalEmail.translationChildren as per the id
  if (originalEmail.translationChildren.length > 0) {
    const languagesToRemove = Object.keys(originalEmail.translationChildren).map((key: string) => originalEmail.translationChildren[key].language);
    languagesToProcess = languagesToProcess.filter(lang => !languagesToRemove.includes(lang.languageCode));
  }

  const createdEmails = [];

  for (const lang of languagesToProcess) {
    const systemPrompt = `You are a language expert working for Lupin Learn, an AI startup focused on supporting teachers and schools. 
      Your job is to translate text into multiple languages. 
      Ensure that all HTML tags from the original content are preserved in the translation. 
      DO NOT create new tags, remove any existing ones, switch to a different format like Markdown. 
      Do not translate "Lupin Learn". 
      Respond with the translated text only.`;
    const userPrompt = `Translate the following text into "${lang.languageCode}, ${lang.englishName}".`;

    try {
      const textsToTranslate = extractContentAndAlt(originalEmail.customHtml);
      if (!textsToTranslate.includes(originalEmail.subject)) textsToTranslate.unshift(originalEmail.subject); // position 0
      const translatedTexts = await Promise.all(textsToTranslate.map(async text => {
        const options = {
          systemPrompt,
          userPrompt,
          text,
          lang
        };
    
        const result = await openaiClient.translateText(options);
        return result.text.replaceAll(" :", ":").trim();
      }))
      let translatedCustomHtml = originalEmail.customHtml;
      textsToTranslate.forEach((text, index) => {
        translatedCustomHtml = translatedCustomHtml.replaceAll(text, translatedTexts[index]);
      });
      // Set the language and direction in the HTML tag
      translatedCustomHtml = translatedCustomHtml.replace(/<html[^>]*>/, `<html dir="${lang.direction}" lang="${lang.languageCode}">`);
      // remove all style tags "direction: ltr"
      translatedCustomHtml = translatedCustomHtml.replaceAll("direction:ltr;", "").replaceAll(";direction:ltr", "");
      const newMailData = {
        ...originalEmail,
        name: `${originalEmail.name} (${lang.englishName})`,
        subject: `${translatedTexts[0]}`,
        customHtml: translatedCustomHtml,
        plainText: html2text(translatedCustomHtml),
        language: lang.languageCode,
        translatedParentId: emailId
      }
      const createdEmail = await mauticClient.createEmail(newMailData);
      createdEmails.push({id: createdEmail.id, language: createdEmail.language});
    } catch (error) {
      throw new Error(`Error translating email to ${lang.englishName}: ${error}`);
    }
  }
  return createdEmails;
}