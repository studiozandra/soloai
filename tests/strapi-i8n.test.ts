import { expect, test } from '@playwright/test';
import { setupConsoleFilter } from './playwright-setup';  // Adjust the path as needed
import { availableLanguageTags } from "$lib/paraglide/runtime.js";

const languages: readonly string[] = availableLanguageTags;

// Create a test suite for each language
languages.forEach((lang) => {
  test.describe(`Strapi i8n for ${lang}`, () => {

    test.beforeEach(async ({ page }) => {
      await setupConsoleFilter(page);
    });
    
    test('home page has to have h1 and h2', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('h2').first()).toBeVisible();
    });
  });
})
