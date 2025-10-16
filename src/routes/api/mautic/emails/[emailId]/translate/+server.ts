import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { MAUTIC_PASSWORD, MAUTIC_USERNAME } from '$env/static/private';
import { translateEmail } from './helper';

export const POST: RequestHandler = async ({request, params}) => {
    // Get the website ID from the Authorization bearer token
    const token = request.headers.get('Authorization');
    // Get the email ID from the URL
    let languages = [];
    const { emailId } = params;
    if (request.body) {
        const data = await request.json();
        if (data?.languages) {
            languages = data.languages;
        }
    }
    const username = MAUTIC_USERNAME;
    const password = MAUTIC_PASSWORD;
    const auth = Buffer.from(`${username}:${password}`).toString('base64');
    if (token !== `Basic ${auth}`) {
        // Reject the request with access denied
        error(401, 'Access denied');
    }
    else {
        const createdEmails = await translateEmail(parseInt(emailId), languages);
        // Save the field email.customHtml to the file system at /tmp/translated-email.html
        return json(createdEmails);
    }
};