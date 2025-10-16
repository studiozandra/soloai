import { json, type RequestHandler } from '@sveltejs/kit';
import type { AiPrompt } from '@prisma/client';
import lupin from '$lib/services/lupin';
import { createId } from '@paralleldrive/cuid2';
import { getPrompts } from '../helper';

export const PUT: RequestHandler = async ({ request, locals }) => {
    const { user, aiTool } = locals;
    if (!user) {
        return json({prompts: [], error: "Unauthorized. Please provide valid authentication."}, {status: 401});
    }
    if (!aiTool) {
        return json({prompts: [], error: "AI tool not found."}, {status: 404});
    }
    const prompt = await request.json() as AiPrompt;
    // Update the prompt
    const lupinClient = new lupin();
    if (!prompt.userId) {
        // We're creating a copy of the prompt instead of updating the original
        prompt.userId = user.id;
        prompt.id = createId();
        const newPrompt = await lupinClient.client.aiPrompt.create({data: prompt});
        const prompts = await getPrompts({appId: aiTool.id, userId: user.id, persona:  newPrompt.promptPersona || 'default'});
        return json({prompts});
    } else {
        const updatedPrompt = await lupinClient.client.aiPrompt.update({where: {id: prompt.id}, data: {...prompt, updatedAt: new Date().toISOString()}});
        const prompts = await getPrompts({appId: aiTool.id, userId: user.id, persona:  updatedPrompt.promptPersona || 'default'});
        return json({prompts});
    }
};

// Get with the promptPersona as a query parameter
export const GET: RequestHandler = async ({ url, locals }) => {
    const { user, aiTool } = locals;
    if (!user) {
        return json({prompts: [], error: "Unauthorized. Please provide valid authentication."}, {status: 401});
    }
    if (!aiTool) {
        return json({prompts: [], error: "AI tool not found."}, {status: 404});
    }
    const prompts = await getPrompts({appId: aiTool.id, userId: user.id, persona: url.searchParams.get('promptPersona') || 'default'});
    
    return json({prompts}, {status: 200});
};