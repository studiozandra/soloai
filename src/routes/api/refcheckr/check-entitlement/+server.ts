import { json, type RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ locals }) => {
    try {
        // Check if user is authenticated via Better Auth session cookie
        if (!locals.user) {
            return json({
                authorized: false,
                redirectUrl: 'https://www.besmartonsocial.com/auth/signin'
            }, { status: 200 });
        }

        // User is authenticated - check entitlement
        // TODO: Implement actual entitlement checks based on subscription status
        // This could check:
        // - User's subscription tier
        // - Usage limits (daily/monthly verification count)
        // - Trial period status

        return json({
            authorized: true,
            user: {
                id: locals.user.id,
                email: locals.user.email
            }
        }, { status: 200 });

    } catch (error: any) {
        console.error('[RefCheckr API] Entitlement check error:', error);
        return json({
            authorized: false,
            redirectUrl: 'https://www.besmartonsocial.com'
        }, { status: 500 });
    }
};
