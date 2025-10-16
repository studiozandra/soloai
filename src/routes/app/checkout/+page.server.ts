import { ORIGIN } from '$env/static/private';
import stripe from '$lib/services/stripe';
import type { PageServerLoad } from './$types';

export const load = (async ({url, locals}) => {
	const credits = url.searchParams.get('credits');
	const origin = url.searchParams.get('origin');
	const session = locals.session;
	const user = locals.user;
	const stripeClient = new stripe();
	const prices = await stripeClient.client.prices.list();
	// Find the price ID for credits requested
	const price = prices.data.find(price => price.metadata.credits === credits);
	if (!price) {
		throw new Error('Price not found');
	} else if (!session || !user?.id) {
		throw new Error('User not found');
	}
	const checkoutSession = await stripeClient.client.checkout.sessions.create({
		line_items: [
			{
				price: price.id,
				quantity: 1
			}
		],
		mode: 'payment',
		success_url: `${ORIGIN}/app/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
		cancel_url: `${ORIGIN}${origin}`,
		automatic_tax: { enabled: true },
		metadata: {
			userId: user.id,
		}
	});
	if (!checkoutSession.url) {
		throw new Error('Failed to create checkout session');
	}
	return {paymentSession: checkoutSession};
	
}) satisfies PageServerLoad;