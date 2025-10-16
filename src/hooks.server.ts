// Updated for Paraglide JS 2.0 and Better Auth
import { sequence } from "@sveltejs/kit/hooks"
import { redirect, type Handle } from '@sveltejs/kit';
import { building } from "$app/environment";
import { svelteKitHandler } from "better-auth/svelte-kit";
import { paraglideMiddleware } from "$lib/paraglide/server.js";
import { auth } from "./auth";
import { AUTH_HOST, ORIGIN } from '$env/static/private'
import { isRouteAuthorized } from "./routes";
import lupin from "$lib/services/lupin";
import type { AiTool } from "@prisma/client";
import { provisionThirdParty } from "$lib/services/users";
import { nameparse } from "$lib/helpers/nameparse";
import { getLocale, localizeUrl, locales } from "$lib/paraglide/runtime";

let aiTools: AiTool[] = [];

async function newUser(user: any, event: any, profile: any) {
    // Get locale from Paraglide's cookie or locals
    const paraglideCookie = event.cookies.get('PARAGLIDE_LOCALE');
    const locale = event.locals.paraglide?.locale || paraglideCookie || 'en';
    const mauticIdCookie = event.cookies.get('mtc_id');
    const preferredTimezone = event.cookies.get('preferredTimezone');

    if (user.name && (!user.lastName || !user.firstName)) {
        const nameParsed = nameparse(user.name);
        user.lastName = profile?.given_name ?? nameParsed.lastName;
        user.firstName = profile?.family_name ?? nameParsed.firstName;
    }
    user.locale = locale;
    user.timezone = preferredTimezone || 'UTC';
    user.mauticId = mauticIdCookie ? parseInt(mauticIdCookie) : null;

    const updatedUser = await provisionThirdParty(user);
    if (updatedUser && updatedUser.mauticId && updatedUser.mauticId !== user.mauticId) {
        event.cookies.set('mtc_id', updatedUser.mauticId.toString(), { path: '/' });
    }
}

export const corsHostOrigin: Handle = async ({ resolve, event }) => {
  if (AUTH_HOST) {
    event.request.headers.set("host", AUTH_HOST);
  }
  if (ORIGIN) {
    event.request.headers.set("origin", ORIGIN);
  }
  if (event.url.pathname.startsWith('/.well-known/appspecific/com.chrome.devtools')) {
		return new Response(null, { status: 204 }); // Return empty response with 204 No Content
	}
  if (event.url.pathname.startsWith('/api')) {
    // Required for CORS to work
    if(event.request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': "Content-Type, Authorization, Cookie",
        }
      });
    }
  }
  const response = await resolve(event);
  if (event.url.pathname.startsWith('/api')) {
    response.headers.append('Access-Control-Allow-Origin', `*`);
  }
  return response;
};

// Route protection middleware
const protectRoutes: Handle = async ({ resolve, event }) => {
  // Skip protection for certain paths
  if (event.url.pathname.startsWith('/.well-known/') || 
      event.url.pathname.startsWith('/api/auth') ||
      event.url.pathname.startsWith('/auth/')) {
    return resolve(event);
  }

  // Use Better Auth session directly from locals
  const session = event.locals.session;
  const user = event.locals.user;
  const roles = user?.roles || [];
  
  if (session && user && !roles.length) {
    console.log("User has no roles, clearing session");
    // Clear Better Auth cookies
    event.cookies.delete('better-auth.session_token', {path: "/"});
    event.cookies.delete('__Secure-better-auth.session_token', {path: "/"});
    const locale = getLocale();
    const signinUrl = localizeUrl(`/auth/signin?redirectTo=${event.url.pathname}`, { locale });
    throw redirect(303, signinUrl.toString());
  } else {
    // Convert roles to array if it's a string (for compatibility)
    const rolesArray = typeof roles === 'string' ? [roles] : roles;
    const isAuthorized = isRouteAuthorized(event.url.pathname, rolesArray);
    if (!isAuthorized) {
      const locale = getLocale();
      const signinUrl = localizeUrl(`/auth/signin?redirectTo=${event.url.pathname}`, { locale });
      throw redirect(303, signinUrl.toString());
    }
    return resolve(event);
  }
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const authenticateAPI: Handle = async ({ resolve, event }) => {
  if (event.url.pathname.startsWith('/api/auth')) {
    return resolve(event)
  }

  // Set up aiTool first, before authentication check
  if (event.url.pathname.startsWith('/api/aitools')) {
    if (aiTools.length === 0) {
      const lupinClient = new lupin();
      aiTools = await lupinClient.client.aiTool.findMany();
    }
    // the aiToolShortName is part of the url like this: /api/aitools/[aiToolShortName]/...
    let aiToolShortName = event.url.pathname.split('/')[3];

    // Map legacy URL path to database shortName
    if (aiToolShortName === 'besmartonsocial') {
      aiToolShortName = 'socialmedia_extension';
    }

    const aiTool = aiTools.find((tool) => tool.shortName === aiToolShortName);
    if (aiTool) {
      event.locals.aiTool = aiTool;
    }
  }

  if (event.url.pathname.startsWith('/api')) {
    const authorization = event.request.headers.get('Authorization');
    const bearerToken = authorization?.split(' ')[1];

    if (!bearerToken) {
        // Reject the request with access denied
        return resolve(event);
    }

    try {
      // Parse the token if it's a JSON object (from extension)
      let cookieName = 'better-auth.session_token';
      let tokenValue = bearerToken;

      try {
        const parsed = JSON.parse(bearerToken);
        if (parsed && typeof parsed === 'object' && parsed.value) {
          // Extension sends {name: "better-auth.session_token", value: "actual_token"}
          // or {name: "__Secure-better-auth.session_token", value: "actual_token"}
          cookieName = parsed.name || 'better-auth.session_token';
          tokenValue = parsed.value;
        }
      } catch {
        // Not JSON, use as-is
        tokenValue = bearerToken;
      }

      // Use Better Auth to verify the session token
      // Better Auth expects the session token in a cookie-like format
      const sessionResult = await auth.api.getSession({
        headers: new Headers({
          'Cookie': `${cookieName}=${tokenValue}`
        })
      });
      
      if (!sessionResult?.user) {
        // Reject the request with access denied
        return resolve(event);
      }
    
      const lupinClient = new lupin();
    
      // Fetch the account from the database
      const user = await lupinClient.client.user.findFirst({where: {id: sessionResult.user.id}});
      if (user) {
        // Ensure emailVerified is always a boolean to match MergedUser type
        event.locals.user = {
          ...user,
          emailVerified: !!user.emailVerified,
          updatedAt: user.updatedAt || new Date() // Ensure updatedAt is always a Date
        };
      }
    } catch (error) {
      // Token verification failed
      return resolve(event);
    }
  }
  return resolve(event)
}

// Create Paraglide middleware handle
const paraglideHandle: Handle = ({ event, resolve }) => 
  paraglideMiddleware(event.request, ({ request: localizedRequest, locale }) => {
    event.request = localizedRequest;
    // Add locale to locals for access in endpoints/layouts
    event.locals.paraglide = { locale };
    return resolve(event, {
      transformPageChunk: ({ html }) => 
        html.replace('%paraglide.lang%', locale)
            .replace('%paraglide.textDirection%', locale === 'ar' || locale === 'ur' ? 'rtl' : 'ltr')
    });
  });

// Better Auth handler - combines svelteKitHandler with session population
const betterAuthHandle: Handle = async ({ event, resolve }) => {
  // Only pass auth-related routes to Better Auth handler to avoid request body issues
  if (event.url.pathname.startsWith('/api/auth')) {
    return svelteKitHandler({ event, resolve, auth, building });
  }
  
  // For all other routes, just populate session data
  const sessionResult = await auth.api.getSession({
    headers: event.request.headers
  });

  if (sessionResult) {
    // Set session and user directly as per Better Auth best practices
    event.locals.session = sessionResult.session;
    event.locals.user = sessionResult.user;
    
    // Get full user data from database if needed for app-specific fields
    const lupinClient = new lupin();
    const fullUser = await lupinClient.client.user.findFirst({
      where: { id: sessionResult.user.id }
    });
    
    if (fullUser) {
      // Merge database user with Better Auth user
      event.locals.user = { 
        ...sessionResult.user, 
        ...fullUser,
        emailVerified: !!fullUser.emailVerified,
        updatedAt: fullUser.updatedAt || new Date()
      };
      
      // Handle new user provisioning if needed
      if (!(fullUser.mauticId || fullUser.stripeId)) {
        await newUser(sessionResult.user, event, null);
      }
    }
  } else {
    // No session
    event.locals.session = null;
    event.locals.user = null;
  }

  return resolve(event);
};

// Locale preference middleware - redirects authenticated users to their saved locale
const localePreferenceHandle: Handle = async ({ event, resolve }) => {
  // Only check on initial page loads (document requests)
  if (event.request.headers.get('Sec-Fetch-Dest') !== 'document') {
    return resolve(event);
  }
  
  const session = event.locals.session;
  const user = event.locals.user;
  const currentLocale = getLocale();
  
  // If user is authenticated and has a locale preference different from current
  if (session && user?.locale && user.locale !== currentLocale) {
    const path = event.url.pathname;

    // Check if we're already on a localized path for the user's locale
    const isAlreadyLocalized = path.startsWith(`/${user.locale}/`) || path === `/${user.locale}`;

    // Skip API routes and already localized paths to avoid redirect loops
    const shouldSkip = path.startsWith('/api/') || isAlreadyLocalized;

    if (!shouldSkip) {
      // Extract the path without current locale prefix
      let cleanPath = path;
      for (const locale of locales) {
        if (path.startsWith(`/${locale}/`)) {
          cleanPath = path.slice(locale.length + 1);
          break;
        } else if (path === `/${locale}`) {
          cleanPath = '/';
          break;
        }
      }

      // Redirect to the user's preferred locale
      const localizedUrl = localizeUrl(cleanPath, { locale: user.locale });
      throw redirect(303, localizedUrl.pathname);
    }
  }
  
  return resolve(event);
};

// Compose all middleware in the correct order
export const handle = sequence(
  corsHostOrigin,
  paraglideHandle,        // Handles i18n - must be first to set locale
  betterAuthHandle,       // Handles auth routes and populates session
  localePreferenceHandle, // Redirects to user's preferred locale
  protectRoutes,          // Protects routes based on session
  authenticateAPI,
)
