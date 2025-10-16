import stripe from '$lib/services/stripe';
import { fail } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load = (async ({url, locals}) => {
	const sessionId = url.searchParams.get('session_id');
	const session = locals.session;
	const user = locals.user;
	if (sessionId && session && user?.id) {
		const stripeClient = new stripe();
		const paymentSession = await stripeClient.client.checkout.sessions.retrieve(sessionId, {
			expand: ['line_items'],
		});
		if (paymentSession?.metadata?.userId !== user.id) {
			return fail(400, {message: 'Unauthorized'});
		}
		return {paymentSession: {
			...paymentSession, 
			createdAt: new Date(paymentSession.created * 1000),
			creditsLeft: parseInt(paymentSession!.line_items!.data[0].price!.metadata!.credits),
			credits: parseInt(paymentSession!.line_items!.data[0].price!.metadata!.credits),
			amount: paymentSession!.amount_total! / 100,
			currency: paymentSession!.currency!.toUpperCase(),
			description: paymentSession!.line_items!.data[0].description
		}};
	} else {
		return {paymentSession: null};
	}
	
}) satisfies PageServerLoad;