# Multi-Tenant SvelteKit SaaS Platform - Technical Walkthrough

## Introduction (0:00 - 1:00)

**[SCREEN: Repository homepage with README visible]**

"This is a walkthrough of a multi-tenant SaaS application built with SvelteKit 5. The repository contains a complete implementation that serves two distinct products from a single codebase."

**[SCREEN: Split view showing LupinLearn and BSOS logos]**

"LupinLearn is an educational platform with 40+ AI tools for educators. BSOS is a browser extension for AI-powered social media content generation on LinkedIn, Twitter, and Reddit."

"Both applications share core infrastructure - database, authentication, payment processing, and AI services. The implementation uses a tenant registry pattern to handle different feature sets and configurations. Let's look at how this works."

---

## Part 1: Architecture Overview (1:00 - 3:30)

**[SCREEN: VS Code showing project structure]**

### Multi-Tenant Registry Pattern

"The tenant system uses a registry pattern with automatic discovery. Here's the implementation:"

**[SCREEN: Open `src/lib/tenant/registry.ts`]**

"At build time, the registry imports all configuration files from the configs directory. There's no conditional logic in the application code checking which tenant is active - it's determined by the APP environment variable."

**[SCREEN: Show `src/lib/tenant/configs/lupinlearn.ts`]**

"Each tenant configuration is a TypeScript file exporting a TenantConfig object. This includes branding properties, feature flags, domain configuration, and analytics settings. Adding a new tenant means creating a new config file and environment files - no changes to the core application code."

**[SCREEN: Show the feature flags in config]**

"Feature flags control which routes and components are available. For example, `chatbot: true`, `quiz: true`, `socialMediaExtension: false` means LupinLearn includes educational tools but excludes the browser extension features that BSOS uses."

### Tech Stack

**[SCREEN: README.md tech stack section]**

"The stack is:
- **SvelteKit 5** with Runes API for reactive state
- **Tailwind CSS 4 + DaisyUI 5** for styling
- **Prisma ORM with MySQL** for type-safe database access
- **Better Auth** for authentication and OAuth
- **OpenAI and Anthropic APIs** for AI services
- **Stripe and Lemon Squeezy** for payment processing"

---

## Part 2: LupinLearn - The Educational Platform (3:30 - 8:00)

**[SCREEN: LupinLearn homepage - marketing site]**

### Authentication Flow

"The marketing site content comes from Strapi CMS with multi-language support and Redis caching. Let's look at the authentication implementation."

**[SCREEN: Click 'Sign Up']**

"Better Auth handles the authentication flow. Supports email/password and Google OAuth. The system captures timezone and locale during registration for i18n defaults."

**[SCREEN: After sign-up, show dashboard]**

### Tools Dashboard Implementation

"The dashboard queries the database for available AI tools, filtered by tenant configuration and user role. Tools are organized by category using a filtering system."

**[SCREEN: Hover over different tool categories]**

"The UI includes favorites (stored per-user), recommendations (based on usage patterns), and search functionality. Role-based access control determines which tools appear for teachers versus students."

### Feature Deep Dive: Auto-Grader

**[SCREEN: Click on Auto-Grader tool]**

"The Auto-Grader demonstrates the spreadsheet-based data management pattern used throughout the application."

**[SCREEN: Show Handsontable spreadsheet interface]**

"Handsontable provides the spreadsheet interface. Teachers can import bulk submissions, and each row represents a grading request to the AI service."

**[SCREEN: Demonstrate grading action]**

"The grading flow:
1. Extract assignment content from the row
2. Send to OpenAI or Anthropic API
3. Parse response and extract grade/feedback
4. Track token counts (input and output)
5. Calculate cost at current pricing rates
6. Write to AiCallLog table
7. Deduct credits from user's transaction balance
8. Update the row with results"

**[SCREEN: Show database schema - AiCallLog table]**

"The AiCallLog table stores every AI request - model provider, token counts, price per 1M tokens for both input and output, and calculated total cost. This enables accurate cost tracking and usage analytics."

### Feature Deep Dive: Quiz Creator

**[SCREEN: Navigate to Quiz Creator]**

"The Quiz Creator demonstrates the platform's versatility. AI generates quiz questions based on topics, difficulty levels, and learning objectives."

**[SCREEN: Show quiz management interface]**

"Questions can be edited, reordered, and exported - again using Handsontable for a familiar spreadsheet-like experience teachers expect."

### Feature Deep Dive: Chatbot Configuration

**[SCREEN: Navigate to Chatbot tool]**

"The chatbot is a configurable widget that teachers can embed on external sites. Let's look at the configuration architecture."

**[SCREEN: Show chatbot configuration page with tabs]**

"Configuration is split into sections:
1. **Settings** - Model parameters (temperature, max tokens), language selection
2. **Prompts** - System prompts stored in the AiPrompt table
3. **Personalize** - Tone and response style customization
4. **Embed** - Generated script tag with user-specific credentials"

**[SCREEN: Show live chatbot widget demo]**

"The widget is a separate SvelteKit build that shares the same API endpoints. It authenticates using the embedded credentials and charges against the user's credit balance."

### Credit System Implementation

**[SCREEN: Show credit balance in UI]**

"The credit system tracks usage with a transaction ledger pattern. Each AI request creates a transaction record with the cost and remaining balance."

**[SCREEN: Navigate to account page, show transaction history]**

"The Transactions table stores every credit purchase and usage event. Each record includes type (purchase/usage), amount, credits changed, and remaining balance after the transaction."

**[SCREEN: Navigate to pricing page]**

"Pricing tiers are tenant-configurable. Purchases create a Stripe checkout session, webhook handles fulfillment by creating a transaction record with the purchased credits."

---

## Part 3: BSOS - The Browser Extension (8:00 - 11:30)

**[SCREEN: Switch to Chrome with BSOS extension installed]**

### Extension Architecture

"BSOS is a Manifest V3 browser extension that injects UI into social media platforms and calls the same backend API as the web application."

**[SCREEN: Navigate to LinkedIn]**

"Content scripts run on LinkedIn, Twitter, Reddit, Threads, and Facebook. They detect posts and inject an action button using DOM manipulation."

**[SCREEN: Click BSOS extension icon on a LinkedIn post]**

### Content Generation Flow

"Clicking the button injects a Svelte component into the page. It extracts post content from the DOM and sends it to the backend API along with the selected persona."

**[SCREEN: Demonstrate persona selection]**

"The API uses the same OpenAI/Anthropic integration as LupinLearn. Prompts are pulled from the AiPrompt table filtered by persona. The response is optimized for short-form content."

**[SCREEN: Show generated response]**

"Character limits are enforced in the API based on platform constraints (280 for Twitter). Response is returned to the content script and displayed in the injected UI."

### Prompt Management System

**[SCREEN: Open extension settings/prompts]**

"The prompt management UI allows CRUD operations on the AiPrompt table. Each prompt has a persona field, order value, and selection flag."

**[SCREEN: Show prompt editing interface]**

"Prompts are fetched from the API and rendered with the same components used in the web app. Updates are sent via PUT requests to the `/api/prompts` endpoint. The UI handles sorting and visual state locally, persisting changes to the database."

### Credit Tracking in Extension

**[SCREEN: Show credit counter in extension]**

"The extension authenticates using the same Better Auth session. Credit balance is fetched from the `/api/user/credits` endpoint and displayed in real-time. Each generation creates a transaction record that updates the balance."

---

## Part 4: Payment & Billing Infrastructure (11:30 - 13:30)

**[SCREEN: Code view of Stripe integration]**

### Payment Processor Integration

"Payment processing supports both Stripe and Lemon Squeezy. The implementation is in `src/lib/services/stripe.ts`."

**[SCREEN: Show pricing packages configuration]**

"Pricing packages are defined in the tenant config. The checkout flow:
1. Create Stripe checkout session with line items
2. Store session ID with user record
3. Redirect to Stripe hosted checkout
4. Webhook receives payment confirmation
5. Verify webhook signature
6. Create transaction record with purchased credits
7. Send confirmation email via Mautic API"

**[SCREEN: Database view of Transactions table]**

"The Transactions table logs every credit change. Each record has type (purchase/usage), amount in USD, credits changed, remaining balance, status, and timestamps. This provides a complete audit trail."

### Referral Program

**[SCREEN: Show referral page in UI]**

"The referral system generates unique URLs with user IDs. New signups from referral links create a transaction record crediting the referrer's account. The credit amount (50,000) is configurable."

---

## Part 5: AI Integration Architecture (13:30 - 16:00)

**[SCREEN: Show `src/lib/services/openai.ts`]**

### Dual Provider Implementation

"AI services are abstracted behind a common interface. Both `openai.ts` and `anthropic.ts` implement the same function signatures."

**[SCREEN: Show service function signatures]**

"Each service function:
- Accepts system prompt, user prompt, and model parameters
- Returns structured output validated with Zod schemas
- Counts tokens using tiktoken for OpenAI or character approximation for Anthropic
- Calculates cost based on model-specific pricing
- Handles errors with retry logic
- Falls back to alternate models on failure"

**[SCREEN: Show cost calculation logic]**

"Cost calculation reads pricing from a constant table - each model has input and output prices per 1M tokens. The function multiplies token counts by the rates and divides by 1,000,000 to get the cost in USD."

**[SCREEN: Show AiCallLog database schema]**

"Every AI request creates an AiCallLog record:
- `runId` groups related calls in a single user action
- `aiToolId` and `userId` for filtering
- `inputTokens` and `outputTokens` actual counts
- `price1MInputTokens` and `price1MOutputTokens` pricing at time of call
- `costInputTokens`, `costOutputTokens`, `costTotal` calculated costs
- `aiModelProvider` and `aiModel` for analytics
- `origin` URL for tracking where requests come from"

### Prompt Management

**[SCREEN: Show AiPrompt management]**

"The AiPrompt table stores user-customizable prompts. Schema includes `userId`, `promptPersona`, `promptValue`, `promptSelected`, and `promptOrder`. API endpoints handle CRUD operations. The UI fetches prompts filtered by persona and renders them in order."

---

## Part 6: Content Management & Internationalization (16:00 - 18:00)

**[SCREEN: Show Strapi CMS integration code]**

### Headless CMS Integration

"Strapi provides the content API. The integration at `src/lib/services/strapi.ts` handles:
- Authentication using JWT token from environment
- Multi-language queries with locale parameter
- Tenant filtering using query parameters
- Redis caching with 30s TTL in dev, 5min in production
- SEO metadata extraction from content types"

**[SCREEN: Show different content types]**

"Content types are defined in Strapi:
- `Page` - markdown content with SEO fields
- `Faq` - question/answer pairs filtered by tenant
- `Testimonial` - user quotes with attribution
- `PricingPlan` - tier definitions
- `Alert` - homepage banners
- `Feature` - product highlights

Each type returns localized content based on the request's locale header."

### Paraglide i18n

**[SCREEN: Show language switcher in UI]**

"Paraglide generates message functions from translation files. The middleware at `src/lib/paraglide/server.js`:
- Detects locale from URL path or Accept-Language header
- Sets a cookie to persist user preference
- Provides i18n context to all routes
- Handles locale routing automatically"

**[SCREEN: Show generated Paraglide messages]**

"Translation keys are defined in `messages/en.json` and compiled to type-safe functions. Strapi content is merged with these static translations at request time."

---

## Part 7: Email & CRM Integration (18:00 - 19:30)

**[SCREEN: Show Mautic integration code]**

### Mautic CRM Integration

"Mautic handles email automation. The service at `src/lib/services/mautic.ts` implements:
- Basic auth with configured credentials
- Contact CRUD operations via REST API
- Email template management
- Campaign sending with token replacement
- Multi-language content support through Mautic's segment system"

**[SCREEN: Show contact sync logic]**

"On user registration, the auth hook calls `mautic.createContact()`:
1. Extract user data from the signup form
2. POST to `/api/contacts/new` with email, name, locale
3. Store returned Mautic ID in user record
4. Optionally trigger welcome email campaign
5. Handle errors gracefully if Mautic is unavailable"

---

## Part 8: Developer Experience & Code Quality (19:30 - 21:30)

**[SCREEN: Show TypeScript interfaces]**

### Type Safety

"The codebase is TypeScript with strict mode. Prisma generates types from the database schema at `prisma/schema.prisma`. These types flow through the entire stack - database queries, API responses, and UI components."

**[SCREEN: Show Zod schemas]**

"Zod provides runtime validation. API endpoints define schemas for request bodies and validate them before processing. AI service responses are validated to ensure the model returned the expected structure. Environment variables are validated at startup."

### Testing Infrastructure

**[SCREEN: Show test files]**

"Testing setup:
- **Vitest** for unit tests of services and utilities
- **Playwright** for E2E tests of critical user flows
- **svelte-check** for Svelte component type checking
- **ESLint** for code quality rules
- **Prettier** for consistent formatting"

### Svelte 5 Runes API

**[SCREEN: Show component with Runes]**

"Components use Svelte 5's Runes API for reactive state:"

```svelte
let { credits } = $props();
let isLoading = $state(false);
let totalCost = $derived(credits * 0.001);

$effect(() => {
  console.log('Credits updated:', credits);
});
```

"$props() for component props, $state() for local state, $derived() for computed values, $effect() for side effects. This replaces Svelte 4's $: syntax with explicit reactive declarations."

### Development Workflow

**[SCREEN: Show package.json scripts]**

"Development commands:
- `npm run dev:lupin` - Start LupinLearn dev server (APP=lupinlearn)
- `npm run dev:bsos` - Start BSOS dev server (APP=bsos)
- `npm run build:lupin` - Production build for LupinLearn
- `npm test` - Run Vitest and Playwright tests
- `npm run check` - TypeScript and Svelte type checking"

**[SCREEN: Show environment files structure]**

"Environment files follow the pattern `.env.[tenant].[environment]`. The build scripts set APP environment variable, vite.config.ts loads the corresponding env file. This keeps tenant-specific configuration separate."

---

## Part 9: Security & Best Practices (21:30 - 23:00)

**[SCREEN: Show authentication flow]**

### Authentication Security

"Security implementation:
- **Password hashing** using bcrypt in Better Auth
- **Session tokens** stored in database with expiration
- **OAuth** via Google provider configured in Better Auth
- **HTTPS** enforced in production environment
- **Secrets** stored in environment variables, never in code"

**[SCREEN: Show API route protection]**

"API routes use hooks.server.ts middleware to verify sessions. The handle function checks for valid session tokens on protected routes. Missing or expired tokens return 401. The middleware also handles CORS headers for the extension."

### Data Protection

**[SCREEN: Show privacy policy page]**

"GDPR compliance features:
- Privacy policy and terms of service pages
- Student data protection policy for educational use cases
- Account deletion endpoint that cascades deletes
- Data export functionality (planned)
- User consent tracking for marketing emails"

---

## Part 10: Deployment & Production Ready (23:00 - 24:30)

**[SCREEN: Show GitHub Actions workflow]**

### CI/CD Pipeline

"The GitHub Actions workflow at `.github/workflows/deploy-lupinlearn.yml`:
1. Checkout repository
2. Install npm dependencies
3. Install Playwright browsers for E2E tests
4. Generate Prisma client from schema
5. Run database migrations with `prisma migrate deploy`
6. Run type checking with `svelte-check`
7. Build production bundle with `npm run build:lupin`
8. Deploy to server (customizable per deployment target)"

**[SCREEN: Show workflow steps]**

"Additional steps in the workflow:
- `npx svelte-kit sync` - Generate SvelteKit types
- Conditional test execution (can be enabled)
- Asset copying and file permissions
- Environment variable injection
- Service restart after deployment"

### Monitoring & Analytics

**[SCREEN: Show analytics integration]**

"Production monitoring configuration:
- LogRocket session replay (optional, ID in tenant config)
- Google Tag Manager via Partytown for performance
- Custom analytics events for AI usage
- Error boundaries in UI components
- API error logging to database"

---

## Part 11: Extensibility & Future Proof (24:30 - 26:00)

**[SCREEN: Show tenant registry system]**

### Adding New Tenants

"Adding a tenant requires only configuration, no code changes:"

**[SCREEN: Live demo creating new tenant config]**

"1. Create `src/lib/tenant/configs/newtenant.ts` implementing TenantConfig interface
2. Export a config object with id, name, domain, features flags, etc.
3. Create `.env.newtenant.development` with database URL and API keys
4. Add npm script: `"dev:newtenant": "APP=newtenant npm run dev"`
5. Build with `npm run build` - registry.ts imports all configs automatically"

"The registry scans the configs directory at build time. No imports to update, no conditionals to add. TypeScript ensures the config matches the interface."

### Component Overrides

**[SCREEN: Show tenant-specific components folder]**

"For tenant-specific UI, create components in `src/lib/tenants/[tenant-id]/`. The component loader checks for tenant-specific versions first, then falls back to shared components. This is handled at the route level with dynamic imports."

---

## Part 12: Key Takeaways & Architecture Decisions (26:00 - 28:00)

**[SCREEN: Architecture diagram or code highlights]**

### Architecture Summary

"Key architectural patterns in this implementation:

**1. Multi-Tenancy via Registry Pattern**
- Tenant discovery happens at build time, not runtime
- Feature flags control route and component availability
- Configuration over code for new tenants
- Single codebase, multiple deployments possible

**2. Payment Processing**
- Stripe and Lemon Squeezy integration with webhook handlers
- Transaction ledger pattern for credit accounting
- Webhook signature verification for security
- Idempotency keys prevent double-charging

**3. AI Service Abstraction**
- Provider-agnostic interface for AI calls
- Token counting and cost calculation at the service layer
- Comprehensive logging in AiCallLog table
- Model pricing stored as constants, can be updated

**4. Browser Extension Architecture**
- Manifest V3 with service worker and content scripts
- Shares backend API and authentication with web app
- DOM manipulation for platform-specific injection
- Same credit system as web app

**5. Enterprise Integrations**
- Strapi CMS with Redis caching layer
- Mautic CRM for email automation
- Paraglide for i18n with 30+ languages
- Referral tracking system

**6. Development Patterns**
- TypeScript strict mode throughout
- Zod for runtime validation
- Prisma for type-safe database access
- Runes API for reactive state in Svelte 5
- Modular service layer"

---

## Conclusion (28:00 - 30:00)

**[SCREEN: Repository README with contribution section]**

### Summary

"This walkthrough covered a complete multi-tenant SaaS implementation using SvelteKit."

"Core components reviewed:
- Multi-tenant registry pattern with build-time tenant selection
- Payment processing with Stripe/Lemon Squeezy and transaction ledger
- AI service abstraction with OpenAI and Anthropic
- Browser extension with content scripts and shared backend
- Headless CMS and email automation integrations
- Better Auth for authentication with OAuth support
- Type-safe development with TypeScript, Prisma, and Zod
- Testing setup with Vitest and Playwright
- CI/CD with GitHub Actions"

**[SCREEN: Show codebase statistics]**

"The repository contains the complete implementation - database schema, API endpoints, UI components, browser extension, deployment scripts, and configuration."

**[SCREEN: Contributing section]**

"The code is available for reference. The tenant pattern allows adding new products without modifying core application logic. Each tenant can enable different features through configuration flags."

**[SCREEN: Final shot of both applications running side by side]**

"Questions about the implementation can be directed to the repository's issue tracker."

**[FADE OUT]**

---

## Video Production Notes

### Recommended Runtime
28-30 minutes for comprehensive walkthrough
- Can be split into 3 parts of ~10 minutes each
- Part 1: Architecture + LupinLearn (0:00-11:30)
- Part 2: BSOS + Payments + AI (11:30-21:30)
- Part 3: DevEx + Security + Deployment (21:30-30:00)

### Visual Elements to Prepare
1. **Code Screenshots**
   - Tenant config files with syntax highlighting
   - Key service functions
   - Svelte components with Runes
   - Database schemas

2. **Live Demos**
   - LupinLearn dashboard and tools
   - BSOS extension on real social media
   - Payment checkout flow
   - Admin/configuration panels

3. **Diagrams**
   - Multi-tenant architecture flow
   - AI request lifecycle
   - Authentication flow
   - Payment processing pipeline

4. **Screen Recordings**
   - User signup and onboarding
   - Tool usage and AI generation
   - Extension workflow on social media
   - Credit purchase and fulfillment

### Key Messages to Emphasize

1. **This is production code** - not a tutorial or demo
2. **Multi-tenancy done right** - configuration over code
3. **Real payment processing** - actual Stripe integration
4. **Cost transparency** - every AI call tracked and logged
5. **Modern stack** - SvelteKit 5, TypeScript, Prisma, Better Auth
6. **Extensible architecture** - add tenants without code changes
7. **Enterprise integrations** - CMS, CRM, analytics
8. **Developer experience** - type safety, testing, CI/CD

### Engagement Points

- **0:30** - Show split screen of both products
- **3:00** - Reveal the tenant registry magic
- **8:00** - Live demo of Auto-Grader with AI
- **11:00** - Browser extension in action
- **16:00** - Show cost calculation code
- **24:00** - Live create a new tenant
- **28:00** - Call to action for contributions

---

## Technical Details for Reference

### Database Models
- `User` - Authentication and profile
- `Account` - OAuth provider linking
- `Session` - Active sessions
- `AiCallLog` - Every AI request logged
- `AiPrompt` - User-customizable prompts
- `AiTool` - Available tools registry
- `Transactions` - Payment and credit history

### Key Services
- `/lib/services/openai.ts` - OpenAI integration
- `/lib/services/anthropic.ts` - Anthropic integration
- `/lib/services/stripe.ts` - Payment processing
- `/lib/services/mautic.ts` - Email automation
- `/lib/services/strapi.ts` - CMS integration
- `/lib/services/chatbot.ts` - Chatbot logic

### Route Structure
- `/routes/(marketing)/*` - Public pages
- `/routes/app/*` - Authenticated application
- `/routes/auth/*` - Authentication flows
- `/routes/api/*` - API endpoints

### Extension Files
- `/src/extension/SocialMediaAI.svelte` - Main extension UI
- `/src/extension/manifest.json` - Extension configuration
- `/src/extension/content-script.ts` - Platform injection

---

*This script is designed to showcase the full breadth of the application while maintaining viewer engagement through live demos, code examples, and clear explanations of architectural decisions.*
