import { OPENAI_API_KEY, OPENAI_ORG_ID } from "$env/static/private";
import type { Language } from "$lib/datatypes";
import OpenAI from "openai";
import { zodResponseFormat } from "openai/helpers/zod";
import type { ChatCompletionContentPart, ChatCompletionMessageParam } from "openai/resources/index.mjs";
import { z } from "zod";
import type { Post } from "../../extension/types";
import { aiModelPricing } from "./datamodel";
import lupin from "./lupin";

class openai {
  public client: OpenAI;
  private pricing = aiModelPricing.filter((model) => model.model.includes("gpt"));

  constructor() {
    this.client = new OpenAI({
      apiKey: OPENAI_API_KEY,
      organization: OPENAI_ORG_ID
    });
  }

  public async callOpenAI(options: {text: string, lang?: Language, systemPrompt?: string, userPrompt?: string, model?: string | null}, context?: {runId: string, appId: string, url: string, userId: string, transactionId: string}) {
    options.model = options.model ?? "gpt-5-mini"
    
    const responseSchema = z.object({
      text: z.string(),
    });

    const messages = [
      { role: "system", content: [
          { type: "text", text: options.systemPrompt }
        ] as ChatCompletionContentPart[]
      } as ChatCompletionMessageParam,
      { role: "user", content: [
          { type: "text", text: options.userPrompt },
          { type: "text", text: options.text }
        ] as ChatCompletionContentPart[]
      } as ChatCompletionMessageParam,
    ];
  
    if (options.model.includes("mini")) {
      const userContentIndex = messages.findIndex((message) => message.role === "user");
      // Reverse the array
      if (Array.isArray(messages[userContentIndex].content)) {
        messages[userContentIndex].content = messages[userContentIndex].content.reverse();
      }
    }

    const response = await this.client.chat.completions.create({
      model: options.model,
      messages: messages,
      response_format: zodResponseFormat(responseSchema, "response")
    });

    if (context) {
      await this.saveCallLog({model: options.model, tokens: {prompt: response.usage?.prompt_tokens || 0, completion: response.usage?.completion_tokens || 0}}, context);
    }
    if (response.choices[0].message?.content) {
      const result = JSON.parse(response.choices[0].message.content.toString());
      return result;
    };
    throw new Error(`Error processing the request`);
  }

  private async saveCallLog(data: {model: string, tokens: {prompt: number, completion: number}}, context: {runId: string, appId: string, url: string, userId: string, transactionId: string}) { 
    const lupinDB = new lupin();
    const cost = this.calculateCost(data);
    const aiCallLogData = {
      id: crypto.randomUUID(),  // Generate a UUID for the id field
      runId: context.runId,
      aiToolId: context.appId,
      userId: context.userId,
      aiModelProvider: "openai",
      aiModel: data.model,
      origin: context.url,
      transactionId: context.transactionId,
      inputTokens: data.tokens.prompt,
      outputTokens: data.tokens.completion,
      costInputTokens: cost.cost.input,
      costOutputTokens: cost.cost.output,
      costTotal: cost.cost.total,
      price1MInputTokens: cost.model.prompt,
      price1MOutputTokens: cost.model.completion,
    };
    if (aiCallLogData.aiModel.includes("claude")) {
      aiCallLogData.aiModelProvider = "anthropic";
    } else if (aiCallLogData.aiModel.includes("gpt")) {
      aiCallLogData.aiModelProvider = "openai";
    } else if (aiCallLogData.aiModel.includes("gemini")) {
      aiCallLogData.aiModelProvider = "google";
    } else if (aiCallLogData.aiModel.includes("llama")) {
      aiCallLogData.aiModelProvider = "meta";
    }
    await lupinDB.client.aiCallLog.create({
      data: aiCallLogData
    }).catch((error) => {
      console.error(error);
    });
  }

  private calculateCost(options: {model: string, tokens: {prompt: number, completion: number}}) {
    const model = this.pricing.find((m) => m.model === options.model);
    if (!model) {
      throw new Error(`Model ${options.model} not found in pricing data`);
    }
    return {
      tokens: options.tokens,
      cost: {
        input: (options.tokens.prompt * model.prompt) / 1000000,
        output: (options.tokens.completion * model.completion) / 1000000,
        total: ((options.tokens.prompt * model.prompt) + (options.tokens.completion * model.completion)) / 1000000
      },
      model
    }
  }

  public async translateText(options: {text: string, lang: Language, systemPrompt?: string, userPrompt?: string} ) {
    const defaultPrompts: { [key: string]: string } = {
      systemTranslateText: `You are a language expert working for Lupin Learn, an AI startup focused on supporting teachers and schools. 
        Your job is to translate text into multiple languages. 
        Ensure that all HTML tags from the original content are preserved in the translation. 
        DO NOT create new tags, remove any existing ones, switch to a different format like Markdown. 
        Do not translate "Lupin Learn". 
        Respond with the translated text only.`,
      userTranslateText: `Translate the following text into "[language]".`
    }
    options.systemPrompt = options.systemPrompt || defaultPrompts.systemTranslateText;
    options.userPrompt = options.userPrompt || defaultPrompts.userTranslateText.replace("[language]", `${options.lang.languageCode}, ${options.lang.englishName}`);
    return this.callOpenAI(options);
  }

  public async produceSocialMediaContent(options: {content: Post[], systemPrompt?: string, userPrompt?: string, model?: string, username: string}, context: {runId: string, appId: string, url: string, userId: string, transactionId: string}) {
    const text = options.content.map((post, index) => {
      const author = options.username === post.author ? `you (${post.author})` : `author ${post.author}`;
      if (index === 0) {
        return `Conversation titled "${post.title}", by "${author}": ${post.content.replace(/\n/g, " ").trim()}`;
      } else if (index < options.content.length - 1) {
        return `Response by "${author}": ${post.content.replace(/\n/g, " ").trim()}`;
      } else {
        return `Last response by "${author}": ${post.content.replace(/\n/g, " ").trim()}`;
      }
    }).join("\n");

    return this.callOpenAI({...options, text}, context);
  }
}

export default openai;