# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a dynamic multi-tenant SvelteKit application that supports unlimited brands/tenants through configuration:
- **LupinLearn**: An educational AI platform (current tenant)
- **BSOS (Be Smart On Social)**: A social media AI browser extension (current tenant)
- **Extensible**: Add new tenants without modifying code

The codebase uses environment-based configuration to determine the tenant at build time, with separate build commands and environment files for each tenant. The architecture supports unlimited tenants through a dynamic registry system.

## Tech Stack

- **Framework**: SvelteKit with Svelte 5 (using new Runes API)
- **Styling**: Tailwind CSS 4 + DaisyUI 5
- **Database**: MySQL with Prisma ORM
- **Authentication**: Better Auth
- **AI Services**: OpenAI and Anthropic APIs
- **Payment**: Stripe integration
- **i18n**: Paraglide for internationalization
- **Testing**: Vitest (unit) + Playwright (integration)
- **Build Tools**: Vite

## Key Commands

### Development
```bash
# LupinLearn development
npm run dev:lupin

# BSOS development  
npm run dev:bsos

# Production mode locally
npm run dev:lupin:prod  # Port 3010
npm run dev:bsos:prod   # Port 3030
```

### Building
```bash
# Build LupinLearn
npm run build:lupin

# Build BSOS
npm run build:bsos

# Build chatbot widget
npm run build:chatbot

# Build browser extension
npm run build:extension:dev   # Development
npm run build:extension:prod  # Production
```

### Testing & Quality
```bash
# Run all tests
npm test

# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# Lint and format
npm run lint
npm run format

# Type checking
npm run check
```

### Database
```bash
# Generate Prisma client
prisma generate

# Run migrations
prisma migrate deploy

# Open Prisma Studio
prisma studio
```

### Translations
```bash
# Generate Paraglide translations
npm run translate-paraglide

# Generate Handsontable translations
npm run translate-handsontable
```

## Architecture

### Multi-Tenant Setup
The application dynamically supports unlimited tenants through configuration:
- **Tenant Registry**: `src/lib/tenant/registry.ts` automatically discovers all tenants
- **Tenant Configs**: Each tenant has a config file in `src/lib/tenant/configs/`
- **Environment files**: `.env.[tenant-id].development`, `.env.[tenant-id].production`
- **Tenant components**: Optional custom components in `src/lib/tenants/[tenant-id]/`
- **Dynamic tenant checks**: Use `tenant.isTenant('tenant-id')` for any tenant
- **No hardcoded IDs**: Tenants are strings, not enums - fully extensible

### File Structure
```
src/
├── routes/              # SvelteKit routes
│   ├── (marketing)/    # Public marketing pages
│   ├── app/           # Authenticated app pages
│   ├── auth/          # Authentication flows
│   └── api/           # API endpoints
├── lib/
│   ├── components/    # Shared and brand-specific components
│   ├── services/      # Business logic and external integrations
│   ├── auth/          # Authentication utilities
│   └── paraglide/     # Generated i18n files
├── extension/         # Browser extension code
└── chatbot/          # Embeddable chatbot widget
```

### Key Services
- **AI Integration**: `src/lib/services/anthropic.ts`, `src/lib/services/openai.ts`
- **Database Models**: Defined in `prisma/schema.prisma`
- **Authentication**: `src/auth.ts` (Better Auth configuration)
- **Payment Processing**: `src/lib/services/stripe.ts`
- **Email/CRM**: `src/lib/services/mautic.ts`

## Svelte 5 Guidelines

This project uses Svelte 5 with the new Runes API. Key patterns:

```svelte
<!-- Props -->
<script>
  let { propName } = $props();
</script>

<!-- State -->
<script>
  let count = $state(0);
</script>

<!-- Effects -->
<script>
  $effect(() => {
    // Side effects
  });
</script>

<!-- Derived values -->
<script>
  let doubled = $derived(count * 2);
</script>
```

Avoid legacy Svelte 4 syntax (`$:`, `export let`, etc.).

## Design System

Follow the guidelines in `.github/design-guidelines.md`:
- Primary colors: Blue (#3B82F6)
- Secondary colors: Amber (#F59E0B)
- Use Tailwind utility classes
- Maintain consistent spacing and typography

## Database Considerations

- Uses MySQL with Prisma
- Key models: User, AiTool, AiPrompt, Transactions, AiCallLog
- Implements soft deletes and audit trails
- Credits-based system for AI tool usage

## API Structure

RESTful endpoints under `/api/`:
- `/api/aitools/` - AI tool interactions
- `/api/stripe/webhook` - Payment webhooks
- `/api/mautic/` - Email/CRM operations

## Security Notes

- Environment variables contain sensitive keys (API keys, database credentials)
- Authentication required for `/app/*` routes
- CSRF protection disabled in config (be cautious)
- Implements rate limiting for AI endpoints

## Tenant System Usage

### Checking Current Tenant
```typescript
import { tenant } from '$lib/tenant/store';

// Generic tenant check (works for any tenant)
if (tenant.isTenant('lupinlearn')) { }
if (tenant.isTenant('bsos')) { }
if (tenant.isTenant('newtenant')) { } // Works for any tenant ID

// Get tenant ID
const tenantId = tenant.id; // 'lupinlearn', 'bsos', etc.

// Check features
if (tenant.hasFeature('chatbot')) { }
```

### Adding New Tenants
1. Create config: `src/lib/tenant/configs/newtenant.ts`
2. Add env files: `.env.newtenant.development`
3. Add npm scripts: `"dev:newtenant": "APP=newtenant npm run dev"`
4. Optional: Add custom components in `src/lib/tenants/newtenant/`

## Development Tips

1. Check environment mode before testing features
2. Use the appropriate dev command for the tenant you're working on
3. Database migrations require manual deployment
4. Translations are auto-generated - don't edit `src/lib/paraglide/` directly
5. Browser extension requires separate build process
6. Chatbot can be embedded as standalone widget
7. **Tenant checks**: Always use `tenant.isTenant('id')` - never hardcode checks

## Common Patterns

- Server-side data loading in `+page.server.ts` files
- Form actions for mutations
- Stores for client-side state management
- Progressive enhancement approach
- Mobile-first responsive design