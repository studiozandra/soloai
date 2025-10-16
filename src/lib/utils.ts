import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { cubicOut } from "svelte/easing";
import type { TransitionConfig } from "svelte/transition";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

type FlyAndScaleParams = {
	y?: number;
	x?: number;
	start?: number;
	duration?: number;
};

export const flyAndScale = (
	node: Element,
	params: FlyAndScaleParams = { y: -8, x: 0, start: 0.95, duration: 150 }
): TransitionConfig => {
	const style = getComputedStyle(node);
	const transform = style.transform === "none" ? "" : style.transform;

	const scaleConversion = (
		valueA: number,
		scaleA: [number, number],
		scaleB: [number, number]
	) => {
		const [minA, maxA] = scaleA;
		const [minB, maxB] = scaleB;

		const percentage = (valueA - minA) / (maxA - minA);
		const valueB = percentage * (maxB - minB) + minB;

		return valueB;
	};

	const styleToString = (
		style: Record<string, number | string | undefined>
	): string => {
		return Object.keys(style).reduce((str, key) => {
			if (style[key] === undefined) return str;
			return str + `${key}:${style[key]};`;
		}, "");
	};

	return {
		duration: params.duration ?? 200,
		delay: 0,
		css: (t) => {
			const y = scaleConversion(t, [0, 1], [params.y ?? 5, 0]);
			const x = scaleConversion(t, [0, 1], [params.x ?? 0, 0]);
			const scale = scaleConversion(t, [0, 1], [params.start ?? 0.95, 1]);

			return styleToString({
				transform: `${transform} translate3d(${x}px, ${y}px, 0) scale(${scale})`,
				opacity: t
			});
		},
		easing: cubicOut
	};
};

/**
 * Estimate the width of a string based on a constant width per character.
 * @param text The string to estimate.
 * @param avgCharWidth The average width of a character in pixels (e.g., 8 pixels).
 * @returns The estimated width of the string in pixels.
 */
export function estimateTextWidth(text: string, avgCharWidth: number): number {
	return text.length * avgCharWidth;
}

/**
* Calculate the maximum estimated width of column headers, considering possible <br> tags.
* @param headerText The header text, possibly containing <br> tags.
* @param avgCharWidth The average width of a character in pixels (e.g., 8 pixels).
* @returns The maximum estimated width of the column header text in pixels.
*/
export function getMaxEstimatedHeaderWidth(headerText: string, avgCharWidth: number): number {
	// Split the header by <br> to consider each part separately
	const parts = headerText.split(/<br\s*\/?>/i);

	// Calculate the estimated width of each part and find the maximum
	const widths = parts.map(part => estimateTextWidth(part.trim(), avgCharWidth));

	return Math.max(...widths);
}

export function calculateChargeInCredits(costTotal: number): number {
	// costTotal is in dollars (from OpenAI API costs)
	const costInCents = costTotal * 100;

	// For 90% gross margin: revenue = 10x cost
	// (gross margin = (revenue - cost) / revenue = 9/10 = 90%)
	const chargeInCents = costInCents * 10;

	// User pricing: $5 for 5000 credits = 10 credits per cent
	const chargeInCredits = chargeInCents * 10;

	return Math.ceil(chargeInCredits); // Round up to ensure profitability
}