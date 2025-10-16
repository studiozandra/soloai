import type { SimplifiedError } from "$lib/services/datamodel";
import { convert } from "html-to-text";

export function wait(delayInMilliseconds: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, delayInMilliseconds);
  });
}

export function fetchRetry(url: string, options: RequestInit | undefined, params: {retries: number, retryDelay: number}): Promise<Response> {
  return fetch(url, options)
    .catch(async (error) => {
      if (params.retries === 1) throw error;
      await wait (params.retryDelay);
      return fetchRetry(url, options, {retries: params.retries - 1, retryDelay: params.retryDelay});
  });
}

export function isItBot() {
	const bots = [
		"adsbot-google", "adsbot-google-mobile", "adidxbot", "amznkassocbot",
		"mediapartners-google", "storebot", "inspectiontool", "googleother",
		"google-extended", "feedfetcher", "googleproducer", "google web preview",
		"google-adwords-displayads", "google-adwords-displayads-webrender",
		"google-structured-data-testing-tool", "googlebot", "chrome-lighthouse",
		"bingbot", "yandexbot", "duckduckbot", "slurp", "yahoo", "baiduspider",
		"facebookexternalhit", "twitterbot", "rogerbot", "linkedinbot", "embedly",
		"quora link preview", "showyoubot", "outbrain", "pinterest", "slackbot",
		"vkshare", "w3c_validator", "redditbot", "applebot", "whatsapp", "flipboard",
		"tumblr", "bitlybot", "skypeuripreview", "nuzzel", "discordbot", "qwantify",
		"pinterestbot", "bitrix link preview", "xing-contenttabreceiver", "semrushbot",
		"semrushbot-sa", "semrush", "rogerbot", "ahrefsbot", "ahrefssiteaudit", "ahrefs",
		"screaming", "perplexitybot"
	];

  if (!window?.navigator?.userAgent) return "";
  const userAgent = window.navigator.userAgent.toLowerCase();
  return bots.find(bot => userAgent.includes(bot)) || "";
}

export function html2text(content: string) {
	const options = {
		selectors: [
			{selector: "img", format: "skip"},
			{selector: "h2", options: {uppercase: false}},
			{selector: "h3", options: {uppercase: false}},
			{selector: "h4", options: {uppercase: false}},
		],
		wordwrap: null,
		preserveNewlines: false
	};
	let converted = convert(content, options);
	// replace \n\n\n or more to \n\n
	converted = converted.replace(/\n{3,}/g, "\n\n");
	return converted;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function commonHandleError(error: any) {
	const simplifiedError: SimplifiedError = {
		code: error.code,
		status: error.statusCode || error?.response?.status || 500,
		message: error.message,
		errors: (error.raw ? [error.raw] : null) || error.response?.data?.errors || [],
	};

	if (simplifiedError.errors[0]?.message) {
		simplifiedError.message = simplifiedError.errors[0].message;
	}

	throw simplifiedError;
}