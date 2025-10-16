import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({request}) => {
    // Get the website ID from the Authorization bearer token
    
    const token = request.headers.get('Authorization');
    const websiteId = token?.split(' ')[1];
    if (!websiteId) {
        return json({ message: 'No website ID found in the Authorization header' }, { status: 401 });
    }
    return json({ 
        allowedUrl: [`/chatbot`],
     });
};