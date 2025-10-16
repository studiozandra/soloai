import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({request}) => {
    // Get the website ID from the Authorization bearer token
    const token = request.headers.get('Authorization');
    const websiteId = token?.split(' ')[1];
    if (!websiteId) {
        return json({ message: 'No website ID found in the Authorization header' }, { status: 401 });
    }
    const { messages } = await request.json();
    const lastMessage = messages[messages.length - 1].text;
    // Wait 3 seconds
    await new Promise(resolve => setTimeout(resolve, 3000));
    return json({ message: `Got it chief, you said: ${lastMessage}. Your websiteId is ${websiteId}` });
};