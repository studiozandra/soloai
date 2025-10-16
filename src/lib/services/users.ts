import type { MauticUserData, UserData } from "./datamodel";
import mautic from "./mautic";
import stripe from "./stripe";
import lupin from "./lupin";
import { type User } from "@prisma/client";
import { commonHandleError } from "$lib/helpers/helpers";

export async function createVisitor(data: UserData) {
  // Validate input data
  if (!data.email) {
    return { code: 400, data: {} as User, error: 'Email is required.' };
  }

  try {
    const mauticClient = new mautic();
  
    const contactData = { 
      email: data.email, 
      firstname: data.firstName ?? '', 
      lastname: data.lastName ?? '', 
      ipAddress: data.ip ?? '',
      preferred_locale: data.locale,
      locale: data.locale!,
      timezone: data.timezone!,
      mauticId: data.mauticId,
      last_active: data.lastActive ?? new Date().toISOString(),
      createdAt: data.createdAt ?? new Date().toISOString(),
    };
    
    // Process user across all services
    const mauticUser = await mauticClient.getOrCreateMauticUser(contactData);

    if (mauticUser?.contact?.id) {
      const combinedUser: User = {
        ...mauticUser.contact,
        mauticId: mauticUser.contact.id,
      };
      return { code: 200, data: combinedUser };
    } else {
      return { code: 500, data: {} as User, error: 'An error occurred while creating the user.' };
    }
    
  } catch (error) {
    console.error('Error creating user:', error);
    return { code: 500, data: {} as User, error: 'An error occurred while creating the user.' };
  }
}

export async function provisionThirdParty(lupinUser: User) {
  try {
    const mauticClient = new mautic();
    const stripeClient = new stripe();
    const lupinDB = new lupin();
  
    const contactData: UserData | MauticUserData = { 
      email: lupinUser.email,
      name: lupinUser.name ?? '',
      firstName: lupinUser.firstName ?? '', 
      lastName: lupinUser.lastName ?? '',
      firstname: lupinUser.firstName ?? '', 
      lastname: lupinUser.lastName ?? '',
      preferred_locale: lupinUser.locale ?? '',
      locale: lupinUser.locale ?? '',
      timezone: lupinUser.timezone ?? '',
      mauticId: lupinUser.mauticId,

      last_active: new Date().toISOString(),
    };
    
    // Process user across all services
    const [mauticUser, stripeUser] = await Promise.all([
      mauticClient.getOrCreateMauticUser(contactData as MauticUserData),
      stripeClient.getOrCreateStripeCustomer(contactData, { lupinId: lupinUser.id, mauticId: lupinUser.mauticId }),
      lupinDB.awardFreeCredits({ userId: lupinUser.id, credits: 5000, description: 'Free credits for new user' }),
    ]);
  
    // Update cross-service references
    return lupinDB.updateLupinUser(lupinUser.id, {
      timezone: lupinUser.timezone,
      locale: lupinUser.locale,
      firstName: lupinUser.firstName, 
      lastName: lupinUser.lastName,
      stripeId: stripeUser?.id ?? null,
      mauticId: mauticUser?.contact?.id ?? null
    });
  } catch (error) {
    commonHandleError(error);
  }
}


