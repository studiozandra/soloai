import { json, type RequestHandler } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { userId } = await request.json();

        if (!userId || typeof userId !== 'string') {
            return json({ error: "Missing or invalid 'userId' field" }, { status: 400 });
        }

        // For now, allow all users (free tier)
        // TODO: Implement actual entitlement checks based on subscription status
        // This could check:
        // - User's subscription tier
        // - Usage limits (daily/monthly verification count)
        // - Trial period status

        return json({
            authorized: true,
            // Optional: include redirect URL if user needs to upgrade
            // redirectUrl: 'https://besmartonsocial.com/pricing'
        }, { status: 200 });

    } catch (error: any) {
        console.error('[RefCheckr API] Entitlement check error:', error);
        return json({
            authorized: false,
            redirectUrl: 'https://besmartonsocial.com'
        }, { status: 500 });
    }
};
