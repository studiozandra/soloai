import { PUBLIC_BASE_URL } from "$env/static/public";
import { createAuthClient } from "better-auth/svelte";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "../../auth";

export const authClient = createAuthClient({
  baseURL: PUBLIC_BASE_URL,
  plugins: [
    inferAdditionalFields<typeof auth>()
  ]
});