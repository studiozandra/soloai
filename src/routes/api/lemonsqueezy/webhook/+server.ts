import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { LEMON_SQUEEZY_WEBHOOK, LEMON_SQUEEZE_API_KEY } from '$env/static/private';
import crypto from 'crypto';
import lupin from '$lib/services/lupin';

export const POST: RequestHandler = async ({ request }) => {
	const payload = await request.text();
	const signature = request.headers.get('x-signature');

	if (!signature) {
		return error(400, { message: 'Missing X-Signature header' });
	}

	// Verify the webhook signature
	const hmac = crypto.createHmac('sha256', LEMON_SQUEEZY_WEBHOOK);
	const digest = hmac.update(payload).digest('hex');

	if (signature !== digest) {
		return error(401, { message: 'Invalid signature' });
	}

	// Parse the verified payload
	let event;
	try {
		event = JSON.parse(payload);
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
	} catch (err: any) {
		return error(400, { message: 'Invalid JSON payload' });
	}

	// Process different event types
	const eventName = event.meta?.event_name;

	try {
		switch (eventName) {
			case 'order_created':
				await handleOrderCreated(event);
				break;

			case 'subscription_created':
				await handleSubscriptionCreated(event);
				break;

			case 'subscription_updated':
				await handleSubscriptionUpdated(event);
				break;

			case 'subscription_cancelled':
				await handleSubscriptionCancelled(event);
				break;

			case 'subscription_resumed':
				await handleSubscriptionResumed(event);
				break;

			case 'subscription_expired':
				await handleSubscriptionExpired(event);
				break;

			case 'subscription_paused':
				await handleSubscriptionPaused(event);
				break;

			case 'subscription_unpaused':
				await handleSubscriptionUnpaused(event);
				break;

			case 'subscription_payment_success':
				await handleSubscriptionPaymentSuccess(event);
				break;

			case 'subscription_payment_failed':
				await handleSubscriptionPaymentFailed(event);
				break;

			case 'subscription_payment_recovered':
				await handleSubscriptionPaymentRecovered(event);
				break;

			default:
				console.log(`Unhandled event type: ${eventName}`);
		}
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
	} catch (err: any) {
		console.error('Error processing webhook:', err);
		return error(500, { message: `Webhook processing error: ${err.message}` });
	}

	return json({ processed: true });
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleOrderCreated(event: any) {
	const lupinDB = new lupin();
	const attributes = event.data?.attributes;
	const meta = event.meta;

	if (!attributes) {
		throw new Error('Missing order attributes');
	}

	const options = {
		userId: meta?.custom_data?.user_id || '',
		credits: parseInt(meta?.custom_data?.credits || '0'),
		description: attributes.first_order_item?.product_name || 'Lemon Squeezy Purchase',
		amount: attributes.total || 0,
		sessionId: attributes.order_number?.toString() || event.data?.id,
		currency: attributes.currency || 'USD',
		type: attributes.first_order_item?.variant_name?.toLowerCase().includes('subscription')
			? 'recurring'
			: 'one_time'
	};

	if (options.userId && options.credits) {
		await lupinDB.fullfillCredits(options);
		console.log(`Credits fulfilled for order: ${options.sessionId}`);
	} else {
		console.warn('Missing user_id or credits in order metadata');
	}
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionCreated(event: any) {
	console.log('Subscription created:', event.data?.id);
	// Handle subscription creation logic
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionUpdated(event: any) {
	console.log('Subscription updated:', event.data?.id);
	// Handle subscription update logic
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionCancelled(event: any) {
	console.log('Subscription cancelled:', event.data?.id);
	// Handle subscription cancellation logic
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionResumed(event: any) {
	console.log('Subscription resumed:', event.data?.id);
	// Handle subscription resumption logic
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionExpired(event: any) {
	console.log('Subscription expired:', event.data?.id);
	// Handle subscription expiration logic
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionPaused(event: any) {
	console.log('Subscription paused:', event.data?.id);
	// Handle subscription pause logic
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionUnpaused(event: any) {
	console.log('Subscription unpaused:', event.data?.id);
	// Handle subscription unpause logic
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionPaymentSuccess(event: any) {
	console.log('Subscription payment success:', event.data?.id);
	// Similar to handleOrderCreated, but for recurring payments
	const lupinDB = new lupin();
	const attributes = event.data?.attributes;
	const meta = event.meta;

	if (!attributes) {
		throw new Error('Missing subscription attributes');
	}

	const options = {
		userId: meta?.custom_data?.user_id || '',
		credits: parseInt(meta?.custom_data?.credits || '0'),
		description: attributes.product_name || 'Lemon Squeezy Subscription Payment',
		amount: attributes.total || 0,
		sessionId: `sub_${event.data?.id}_${Date.now()}`,
		currency: attributes.currency || 'USD',
		type: 'recurring' as const
	};

	if (options.userId && options.credits) {
		await lupinDB.fullfillCredits(options);
		console.log(`Credits fulfilled for subscription payment: ${options.sessionId}`);
	}
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionPaymentFailed(event: any) {
	console.log('Subscription payment failed:', event.data?.id);
	// Handle failed payment logic (send email, etc.)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function handleSubscriptionPaymentRecovered(event: any) {
	console.log('Subscription payment recovered:', event.data?.id);
	// Handle recovered payment logic
}
