/* eslint-disable @typescript-eslint/no-explicit-any */
import { STRIPE_ENDPOINT, STRIPE_SKEY } from '$env/static/private';
import Stripe from 'stripe';
import type { SimplifiedError, UserData } from './datamodel';
import lupin from './lupin';

const stripeClient = new Stripe(STRIPE_SKEY, {apiVersion: '2025-09-30.clover'});

class stripe {
  public client: Stripe;
  public endpointSecret: string;

  constructor() {
    this.client = stripeClient;
    this.endpointSecret = STRIPE_ENDPOINT;
  }
  
  // Helper function to get or create a Stripe customer
  public async getOrCreateStripeCustomer(contactData: Partial<UserData>, metadata: Stripe.MetadataParam) {
    try {
      const existingCustomers = await this.client.customers.list({
        email: contactData.email,
        limit: 1,
      });

      let stripeUser;
      const userData: Stripe.CustomerCreateParams = {
        email: contactData.email,
        name: contactData.name,
        preferred_locales: [contactData.locale!],
        metadata: {
          "timezone": contactData.timezone!,
          "locale": contactData.locale!,
        }
      }
      if (metadata) {
        userData.metadata = {
          ...userData.metadata,
          ...metadata,
        }
      }
      if (existingCustomers.data.length > 0 && existingCustomers.data[0].email === contactData.email) {
        // Update existing Stripe customer
        stripeUser = await this.client.customers.update(existingCustomers.data[0].id, userData);
      } else {
        // Create new Stripe customer
        stripeUser = await this.client.customers.create(userData);
      }
      return stripeUser;
    } catch (error) {
      this.handleError(error);
    }
  }

  // Helper function to update Stripe customer metadata
  public async updateStripeMetadata(stripeCustomerId: string, metadata: Stripe.MetadataParam) {
    try {
      return this.client.customers.update(stripeCustomerId, {
        metadata: {
          ...metadata,
        },
      });
    } catch (error) {
      this.handleError(error);
    }
  }

  public async fulfillCheckout(sessionId: string) {
    // Retrieve the Checkout Session from the API with line_items expanded
    const checkoutSession = await this.client.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items'],
    });

    // Check the Checkout Session's payment_status property
    // to determine if fulfillment should be peformed
    if (checkoutSession.payment_status !== 'unpaid') {
      const lupinDB = new lupin();
      const options = {
        userId: checkoutSession?.metadata?.userId || '',
        credits: parseInt(checkoutSession?.line_items?.data[0].price?.metadata?.credits || '0'),
        description: checkoutSession?.line_items?.data[0].description || '',
        amount: checkoutSession.amount_total || 0,
        sessionId: sessionId!,
        currency: checkoutSession.currency || 'USD',
        type: checkoutSession?.line_items?.data[0]?.price?.type || 'one_time',
      }
      if (options.userId && options.credits) {
        return lupinDB.fullfillCredits(options);
      } else {
        throw new Error('User ID or credits not found');
      }
    }
  }

  private handleError(error: any) {
    console.error('Stripe API error:', error);
    const simplifiedError: SimplifiedError = {
      code: error.code,
      status: error.statusCode || 500, // Stripe errors may not have a status code
      message: error.message,
      errors: error.raw ? [error.raw] : [],
    };
  
    if (simplifiedError.errors[0]?.message) {
      simplifiedError.message = simplifiedError.errors[0].message;
    }
  
    throw simplifiedError;
  }
}

export default stripe;