# GitHub Copilot Instructions for This Project

This project uses **Svelte 5** with the new Runes API and follows modern Svelte best practices. It also adheres to a custom design system defined in a separate file.

---

## ⚙️ Framework Guidelines

- Use Svelte 5 syntax, including the new reactivity primitives (`$state`, `$effect`, `$derived`).
- Avoid legacy `$:` syntax unless explicitly needed.
- Prefer `@reactive` annotations for reactive assignments.
- Access component props via `const { propName } = $props();`.
- Use `<svelte:component>` for dynamic rendering.

---

## 📦 Component Design

- Keep components small and functionally scoped.
- Use `<slot>` and `{#snippet}` blocks as needed.
- Prefer readable, semantic HTML and accessibility-friendly attributes.

---

## 🎨 Design System

Follow the color palette, typography, and layout rules defined in [design-guidelines.md](./design-guidelines.md). This includes Tailwind color tokens and custom CSS variables.

---

## 🔗 References

- Full LLM-friendly Svelte 5 docs: https://svelte.dev/llms-full.txt
- SvelteKit: https://svelte.dev/docs/kit
- CLI and tooling: https://svelte.dev/docs/cli
- Migration guide: https://svelte.dev/docs/svelte/v5-migration-guide

Make sure all Copilot suggestions conform to these guidelines and do not mix legacy Svelte syntax with the new API.
