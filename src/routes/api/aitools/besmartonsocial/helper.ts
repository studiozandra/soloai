import type { AiPrompt } from "@prisma/client";
import type { Post } from "../../../../extension/types";
import _ from "lodash";
import { bannedAIWords } from "$lib/services/datamodel";
import { createId } from '@paralleldrive/cuid2';
import openai from "$lib/services/openai";
import lupin from "$lib/services/lupin";
import { calculateChargeInCredits } from "$lib/utils";
// import anthropic from "$lib/services/anthropic";

const openaiClient = new openai();
// const anthropicClient = new anthropic();


export async function produceSocialMediaContent(context: {appId: string, userId: string}, options: {content: Post[], prompts: AiPrompt[], url: string; channel: string, username: string, respondingtouser: string}): Promise<{ content: string, error?: string, consumption: {cost: number | null, inputTokens: number | null, outputTokens: number | null}, credits: {totalCredits: number, remainingCredits: number, percentageRemaining: string}}> {
  const lupinDB = new lupin();
  const runId = createId();
  const creditTransactions = await lupinDB.getCredits(context.userId);
  // select the first transaction that has the most credits left
  const creditTransaction = creditTransactions.sort((a: any, b: any) => a.creditsLeft - b.creditsLeft)[0];
  // Calculate the total credits before the call
  const totalCreditsBeforeCall = creditTransactions.reduce((acc: { credits: number; creditsLeft: number }, credit: { credits: number; creditsLeft: number }) => {
    acc.credits += credit.credits;
    acc.creditsLeft += credit.creditsLeft;
    return acc;
  }, {credits: 0, creditsLeft: 0});
  if (totalCreditsBeforeCall.creditsLeft <= 0) {
    return { 
      content: "", 
      error: "You don't have enough credits to run this tool. Please buy more credits.", 
      consumption: {cost: 0, inputTokens: 0, outputTokens: 0}, 
      credits: {totalCredits: 0, remainingCredits: 0, percentageRemaining: "0%"}
    };
  }
  const promptOptions = {
    systemPrompt: options.prompts.find((p) => p.promptName === "system")!.promptValue!.replaceAll("[channel]", options.channel),
    userPrompt: options.prompts.find((p) => p.promptName === "user")?.promptValue!.replaceAll("[channel]", options.channel) + `\n${options.respondingtouser}`,
    content: options.content,
    username: options.username
  };
  const otherPrompts = options.prompts.filter((p) => p.promptName !== "system" && p.promptName !== "user");
  let otherPromptText = "";
  if (otherPrompts && otherPrompts?.length > 0) {
    otherPromptText = otherPrompts.map((prompt, index) => `${index+1}) ${prompt.promptValue}`).join("\n");
    promptOptions.systemPrompt += `\n\n${otherPromptText}`;
    promptOptions.userPrompt += `\n\n${otherPromptText}`;
  }
  const maxCharactersPrompt = options.prompts.find((p) => (/\d+c/.test(p.promptName!)));
  const maxCharacters = maxCharactersPrompt ? parseInt(maxCharactersPrompt.promptName!.split("c")[0]) : 280;
  promptOptions.systemPrompt = promptOptions.systemPrompt + "Do not write a conclusion.\nDo not write any extra commentary."
  promptOptions.userPrompt = promptOptions.userPrompt + "\nDo not write a conclusion.\nDo not write any extra commentary."
  const postContentv1 = await openaiClient.produceSocialMediaContent(promptOptions, {runId, appId: context.appId, url: options.url, userId: context.userId, transactionId: creditTransaction!.id});
  const bannedWords = _.uniq(bannedAIWords).join(", ");
  const postContentv2 = await openaiClient.callOpenAI({systemPrompt: `Your job is to rewrite content without using any these banned words: '${bannedWords}'. Also: \n${otherPromptText}`, userPrompt: `Rewrite this.`, text: postContentv1.text}, {runId, appId: context.appId, url: options.url, userId: context.userId, transactionId: creditTransaction!.id});
  let postContentv3 = postContentv2;
  if (postContentv2.text.length >= maxCharacters * 1.1 || postContentv2.text.length <= maxCharacters * 0.9) {
    postContentv3 = await openaiClient.callOpenAI({systemPrompt: `Your job is to rewrite the content to make sure it is no less and no more than ${maxCharacters} characters.`, userPrompt: `Do not use any these banned words: '${bannedWords}'. Rewrite this under ${maxCharacters} characters.`, text: postContentv2.text}, {runId, appId: context.appId, url: options.url, userId: context.userId, transactionId: creditTransaction!.id});
  }
  if (otherPromptText.toLowerCase().includes("all caps")) {
    postContentv3.text = postContentv3.text.toUpperCase();
  }
  postContentv3.text = postContentv3.text.replaceAll("—", " - ").trim()
  if (postContentv3.text.startsWith('"')) {
    postContentv3.text = postContentv3.text.slice(1).trim();
  } 
  if (postContentv3.text.endsWith('"')) {
    postContentv3.text = postContentv3.text.slice(0, -1).trim();
  }
  postContentv3.text = postContentv3.text + '\n\n(crafted with help from be smart on social dot com)';
  const consumption = await lupinDB.client.aiCallLog.aggregate({ _sum:{costTotal: true, inputTokens: true, outputTokens: true}, where: {runId: runId}});
  const chargeInCredits = calculateChargeInCredits(consumption._sum.costTotal!);
  let creditsLeft = creditTransaction!.creditsLeft - chargeInCredits;
  if (creditsLeft < 0) {
    creditsLeft = 0;
  }
  await lupinDB.client.transaction.update({where: {id: creditTransaction!.id}, data: {creditsLeft: creditsLeft, updatedAt: new Date()}});
  return {
    error: "",
    content: postContentv3.text, 
    consumption: {cost: chargeInCredits, inputTokens: consumption._sum.inputTokens, outputTokens: consumption._sum.outputTokens},
    credits: {totalCredits: totalCreditsBeforeCall.credits, remainingCredits: totalCreditsBeforeCall.creditsLeft - chargeInCredits, percentageRemaining: `${Math.round((totalCreditsBeforeCall.creditsLeft / totalCreditsBeforeCall!.credits) * 100)}%`}
  };
}

export async function getPrompts (options: {appId: string, userId: string, persona: string}) {
  const lupinClient = new lupin();
  const userDefaultPromptsPromise = lupinClient.client.aiPrompt.findMany({where: {appId: options.appId, userId: options.userId, promptPersona: options.persona}, orderBy: {promptOrder: 'asc'}});
  const defaultPromptsPromise = lupinClient.client.aiPrompt.findMany({where: {appId:options.appId, userId: null, promptPersona: options.persona}, orderBy: {promptOrder: 'asc'}});
 
  const [userPrompts, defaultPrompts] = await Promise.all([userDefaultPromptsPromise, defaultPromptsPromise]);
  // Combine userPrompts and defaultPrompts: if a prompt is in userPrompts, use that, otherwise use the default prompt, based on promptName
  // First merge the two, then deduplicate based on promptName and if the prompt is a user prompt based on the existence of userId
  const prompts = [...defaultPrompts, ...userPrompts].reduce((acc, prompt) => {
      // Check if there's already a user-specific prompt or a default one with the same name in the accumulator.
      const existingPromptIndex = acc.findIndex(
          (p) => p.promptName === prompt.promptName && (p.userId === prompt.userId || !p.userId)
      );
  
      if (existingPromptIndex !== -1) {
          // If the existing prompt is a default prompt and the current one is a user-specific one, replace it.
          if (!acc[existingPromptIndex].userId && prompt.userId) {
              acc[existingPromptIndex] = prompt;
          }
          // Otherwise, keep the existing one (either because it's a user prompt already, or they're both defaults).
          return acc;
      }
  
      // If no existing prompt matches, add the current one.
      return [...acc, prompt];
  }, [] as AiPrompt[]);
  return prompts;
}