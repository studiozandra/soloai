// Write a unit test for the Stripe component located at src/lib/services/stripe.ts. The test should cover the following scenarios: create a new Stripe customer, update an existing Stripe customer, and handle errors.
// This is a vite unit test.
import { describe, it, expect} from 'vitest';
import stripe from '../lib/services/stripe';
import type Stripe from 'stripe';

describe('createUser', () => {
  it('should create a new user', async () => {
    const stripeClient = new stripe();

    const data: Partial<Stripe.CustomerCreateParams> = {
      email: "ludo@nucamp.co",
      name: "Ludo Fourrage",
      preferred_locales: ["fr", "en"],
      metadata: {
        "timezone": "America/Los_Angeles",
        "locale": "fr",
      }
    };
    const result = await stripeClient.client.customers.create(data);
    expect(result.id).toBeDefined();
    // result.preferred_locales should be an array with one element
    expect(result.preferred_locales).toBeDefined();
    expect(result.preferred_locales?.length).toBe(2);
  })
})

