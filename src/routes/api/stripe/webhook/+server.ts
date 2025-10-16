import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import stripe from '$lib/services/stripe';

export const POST: RequestHandler = async ({request}) => {
  const payload = Buffer.from(await request.arrayBuffer());
  const sig = request.headers.get('stripe-signature') || "";
  const stripeClient = new stripe();
  let event;

  try {
    event = stripeClient.client.webhooks.constructEvent(payload, sig, stripeClient.endpointSecret);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    if (err.message) return error(400, {message: `Webhook Error: ${err.message}`});
    else return error(400, {message: `Webhook Error`});
  }

  if (
    event.type === 'checkout.session.completed'
    || event.type === 'checkout.session.async_payment_succeeded'
  ) {
    await stripeClient.fulfillCheckout(event.data.object.id);
  } else if (event.type === 'checkout.session.async_payment_failed') {
    // Payment has failed, send an email to the customer
  }

  return json({processed: true});
};