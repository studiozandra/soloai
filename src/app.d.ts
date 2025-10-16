import type { AiTool, User } from "@prisma/client";
import type { AvailableLocale } from "$lib/paraglide/runtime.js";
import type { auth } from "./auth";

// Infer types from our auth instance for type safety
// Note: getSession returns {session, user} but we store them separately in locals
type GetSessionResult = Awaited<ReturnType<typeof auth.api.getSession>>;
type AuthSession = NonNullable<GetSessionResult>["session"];
type AuthUser = NonNullable<GetSessionResult>["user"];

// Merged user type with database fields
type MergedUser = AuthUser & Partial<User>;

// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		interface Locals {
			paraglide?: { locale: AvailableLocale }
			// Better Auth session and user - both defined together
			session: AuthSession | null
			user: MergedUser | null
			// Application-specific data - may be undefined
			aiTool?: AiTool
		}	
		interface Window {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			dataLayer:  Record<string, any>[];
		}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};
