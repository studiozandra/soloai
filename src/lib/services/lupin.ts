/* eslint-disable @typescript-eslint/no-explicit-any */
import { PrismaClient, type User } from '@prisma/client'
import type { SimplifiedError, UserData } from './datamodel';
import bcrypt from 'bcrypt';
import { nameparse } from '$lib/helpers/nameparse';

const prisma = new PrismaClient();

class lupin {
  public client: PrismaClient;

  constructor() {
    this.client = prisma;
  }

  
  // Helper function to get or create a Lupin user
  public async createLupinUser(contactData: UserData) {
    try {
      let lupinUser = await this.client.user.findFirst({
        where: { email: contactData.email },
      });

      if (lupinUser) {
        throw {code: 'USER_ALREADY_EXISTS', status: 403, message: 'User already exists'};
      } else {
        // Create new Lupin user
        lupinUser = await this.client.user.create({
          data: {
            email: contactData.email,
            name: contactData.name ?? '',
          },
        });

        // If password is provided, create an account with credentials provider
        if (contactData.password) {
          const hashedPassword = await bcrypt.hash(contactData.password, 10);
          await this.client.account.create({
            data: {
              userId: lupinUser.id,
              accountId: lupinUser.email,
              providerId: 'credential',
              password: hashedPassword,
            },
          });
        }

        return lupinUser;
      }
      
    } catch (error: any) {
      this.handleError(error);
    }
  }

  public fullfillCredits(options: {userId: string, amount: number, currency: string, credits: number, type: string, description: string, sessionId: string}) {
    return this.client.transaction.create({
      data: {
        id: crypto.randomUUID(),
        userId: options.userId,
        sessionId: options.sessionId,
        type: options.type,
        credits: options.credits,
        creditsLeft: options.credits,
        amount: options.amount / 100,
        description: options.description,
        currency: options.currency.toUpperCase(),
        status: 'success',
      },
    });
  }

  public awardFreeCredits(options: {userId: string, credits: number, description: string}) {
    return this.client.transaction.create({
      data: {
        id: crypto.randomUUID(),
        userId: options.userId,
        sessionId: `free_${crypto.randomUUID()}`, // Prefix to distinguish from Stripe sessions
        type: 'free',
        credits: options.credits,
        creditsLeft: options.credits,
        amount: 0,
        description: options.description,
        currency: 'USD',
        status: 'success',
      },
    });
  }

  // Helper function to update Lupin user with external IDs
  public async updateLupinUser(lupinId: string, data: Partial<User>) {
    if (data.name && (!data.firstName || !data.lastName)) {
      const nameParsed = nameparse(data.name);
      data.lastName = nameParsed.lastName;
      data.firstName = nameParsed.firstName;
    }
    try {
      return this.client.user.update({
        where: { id: lupinId },
        data: {
          ...data,
          updatedAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      this.handleError(error);
    }
  }

  public async login(email: string, password: string) {
    try {
      const user = await this.client.user.findFirst({
        where: { email },
        include: { accounts: true }
      });
      
      if (!user) {
        throw new Error('User not found');
      }
      
      // Check if user has a credential account with password
      const account = user.accounts;
      if (!account || !account.password) {
        throw new Error('User has no password');
      }
      
      const isValid = await bcrypt.compare(password, account.password);
      if (!isValid) {
        throw new Error('Invalid password');
      }
      
      return user;
    } catch (error) {
      this.handleError(error);
    }
  }

  public async updatePassword(lupinId: string, password: string) {
    try {
      // Hash the password before storing
      const hashedPassword = password ? await bcrypt.hash(password, 10) : '';
      
      // Check if account exists for this user
      const account = await this.client.account.findUnique({
        where: { userId: lupinId },
      });
      
      if (account) {
        // Update existing account password
        await this.client.account.update({
          where: { userId: lupinId },
          data: {
            password: hashedPassword,
            updatedAt: new Date(),
          },
        });
      } else {
        // Create credential account if it doesn't exist
        const user = await this.client.user.findUnique({
          where: { id: lupinId },
        });
        
        if (user) {
          await this.client.account.create({
            data: {
              userId: lupinId,
              accountId: user.email,
              providerId: 'credential',
              password: hashedPassword,
            },
          });
        }
      }
      
      // Update user's updatedAt timestamp
      return this.client.user.update({
        where: { id: lupinId },
        data: {
          updatedAt: new Date(),
        },
      });
    } catch (error) {
      this.handleError(error);
    }
  }

  public async updatePasswordFromToken(token: string, password: string) {
    // Since Better Auth uses the Verification model for password resets,
    // we need to check there instead of passwordResetToken
    const verification = await this.client.verification.findUnique({
      where: { id: token },
    });
    
    if (verification && verification.expiresAt > new Date()) {
      // Extract email from identifier (Better Auth stores email here for password resets)
      const email = verification.identifier;
      const user = await this.client.user.findFirst({
        where: { email },
      });
      
      if (user) {
        // Update password and delete the verification token
        const result = await this.updatePassword(user.id, password);
        await this.client.verification.delete({
          where: { id: token },
        });
        return result;
      }
    }
    
    throw {code: 'TOKEN_NOT_FOUND', status: 404, message: 'Token not found or expired'};
  }

  public async getCredits(userId: string) {
    const credits = await this.client.transaction.findMany({where: {userId, creditsLeft: {gte: 1}}});
    const creditTransactions = credits.filter((c) => 
      (c.creditsLeft >= 1 && c.type === "subscription") 
      || (c.creditsLeft >= 1 && c.type === "one_time")
      || (c.creditsLeft >= 1 && c.type === "free")
    );
    return creditTransactions;
  }

  // Error handler for Prisma errors
  private handleError(error: any) {
    console.error('Prisma error:', error);
    const simplifiedError: SimplifiedError = {
      code: error.code || 'UNKNOWN_PRISMA_ERROR',
      status: error?.status ?? 500, // Prisma errors are server-side errors
      message: error.message,
      errors: [],
    };

    if (error.meta && error.meta.target) {
      simplifiedError.errors.push({
        target: error.meta.target,
        cause: error.meta.cause,
      });
    }

    throw simplifiedError;
  }

}

export default lupin;