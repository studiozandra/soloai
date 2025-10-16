import lupin from '$lib/services/lupin';
import { json, type RequestHandler } from '@sveltejs/kit';
import { getPrompts } from '../../helper';

export const GET: RequestHandler = async ({locals}) => {
	const {user, aiTool } = locals;
	if (!user) {
			return json({prompts: [], personas: [], error: "Unauthorized. Please provide valid authentication."}, {status: 401});
	}
	if (!aiTool) {
			return json({prompts: [], personas: [], error: "AI tool not found."}, {status: 404});
	}
	const lupinClient = new lupin();
	const creditsPromise = lupinClient.getCredits(user.id);
	const personasPromise = lupinClient.client.aiPromptPersona.findMany();
	const [allCredits, prompts, personas] = await Promise.all([creditsPromise, getPrompts({appId: aiTool.id, userId: user.id, persona: 'default'}), personasPromise]);

	let error = "You don't have enough credits to create a post. Please buy more credits."

	let totalCredits = {
			totalCredits: 0,
			remainingCredits: 0,
			percentageRemaining: "0%",
	};
	// add all credits and remaining credits
	const credits = allCredits.reduce((acc, credit) => {
			acc.credits += credit.credits;
			acc.creditsLeft += credit.creditsLeft;
			return acc;
	}, {credits: 0, creditsLeft: 0});
	if (credits && credits.creditsLeft > 1) {
		error = "";
		totalCredits = {
				totalCredits: credits.credits,
				remainingCredits: credits.creditsLeft,
				percentageRemaining: `${Math.round((credits.creditsLeft / credits.credits) * 100)}%`,
		};
		return json({error, prompts, personas, credits: totalCredits}, {status: 200});
	} else {
		return json({error, prompts, personas, credits: totalCredits}, {status: 422});
	}
};