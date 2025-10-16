import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { sveltekitCookies } from "better-auth/svelte-kit";
import { PrismaClient } from "@prisma/client"
import { GOOGLE_ID, GOOGLE_SECRET } from "$env/static/private";
import { PUBLIC_BASE_URL } from "$env/static/public";
import { getRequestEvent } from "$app/server";

const prisma = new PrismaClient();

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "mysql"
    }),
    baseURL: PUBLIC_BASE_URL,
    emailAndPassword: {  
        enabled: true,
        requireEmailVerification: false
    },
    socialProviders: { 
        google: { 
           clientId: GOOGLE_ID as string, 
           clientSecret: GOOGLE_SECRET as string, 
        }, 
    },
    user: {
        additionalFields: {
            locale: {
                type: "string",
                required: false,
                defaultValue: "en",
            },
            timezone: {
                type: "string", 
                required: false,
                defaultValue: "UTC",
            }
        }
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user, ctx) => {
                    // If locale is not set, get it from Paraglide
                    const event = getRequestEvent();
                    if (!user.locale && event) {
                        const paraglideCookieLocale = event.cookies.get('PARAGLIDE_LOCALE');
                        const paraglideEventLocale = event.locals?.paraglide?.locale;
                        user.locale = paraglideEventLocale || paraglideCookieLocale || "en";
                    }
                    if (!user.timezone && event) {
                        const preferredTimezone = event.cookies.get('preferredTimezone');
                        user.timezone = preferredTimezone || "UTC";
                    }
                    return { data: user };
                }
            }
        }
    },
    plugins: [
        // sveltekitCookies plugin ensures proper cookie handling in server actions
        // This should be the last plugin as per Better Auth docs
        sveltekitCookies(getRequestEvent)
    ]
});