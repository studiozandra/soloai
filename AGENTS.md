# Repository Guidelines

## Project Structure & Module Organization
The SvelteKit app lives in `src/`, where `routes/` defines pages, `lib/` stores shared UI and utilities, and feature-specific code sits in `chatbot/` and `extension/`. Authentication helpers reside in `auth.ts` and server hooks in `hooks.server.ts`. Static assets are served from `static/`, while localization scripts live in `translate/`. Database models and migrations are maintained under `prisma/`, and browser automation assets live beside Playwright configs in `tests/`.

## Build, Test, and Development Commands
Use `npm run dev:lupinlearn` for the primary learner experience and `npm run dev:bsos` for the business-facing variant. Build assets with `npm run build:lupinlearn` or `npm run build:bsos`, and bundle both targets via `npm run build:all`. `npm run preview` serves the production build locally. Run `npm run check` before committing to ensure type safety, and execute `npm run lint` to enforce formatting and linting rules.

## Coding Style & Naming Conventions
TypeScript and Svelte files use two-space indentation and must stay Prettier-clean. Svelte components and folders adopt PascalCase (`src/lib/components/Modal.svelte`), while utilities and stores use camelCase. Keep environment-specific configs in `vite.config.*.ts` and prefer module-relative imports from `$lib` when available. Run `npm run format` to apply Prettier and let ESLint validate Svelte-specific conventions.

## Testing Guidelines
Write Vitest unit tests alongside related modules (e.g. `src/tests/stripe.test.ts`) and follow the `*.test.ts` suffix. Integration and end-to-end checks live in `tests/` and rely on Playwright; run them with `npm run test:integration`. Full suites can be executed with `npm test`, while `npm run test:unit` targets Vitest only. Update snapshots explicitly with `npx playwright test --update-snapshots` when intentional UI changes occur.

## Commit & Pull Request Guidelines
Commit messages should stay brief, imperative, and focused (e.g. `Tenant simplification`). Group related file changes together, and include context on significant migrations or translation updates in the body when needed. Pull requests must describe the user-facing result, note any env or Prisma migration steps, and attach screenshots for UI changes. Link Jira or GitHub issues when available and ensure `npm run check` and `npm run test` pass before requesting review.
