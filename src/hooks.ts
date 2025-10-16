// file initialized by the Paraglide-SvelteKit CLI - Feel free to edit it
import { deLocalizeUrl } from "$lib/paraglide/runtime.js"
import type { Reroute } from '@sveltejs/kit'

// Use the new deLocalizeUrl function directly
export const reroute: Reroute = (request) => deLocalizeUrl(request.url).pathname

// Export empty transport object to satisfy SvelteKit build requirements
export const transport = {}
