import type { Page } from '@playwright/test';

// Define a function to set up the console filter
export async function setupConsoleFilter(page: Page): Promise<void> {
  page.on('console', (msg) => {
    if (msg.type() === 'error' && msg.text().includes('hydration_mismatch')) {
      // Ignore hydration mismatch error
      console.log('Ignoring known hydration mismatch error:', msg.text());
    } else if (msg.type() === 'error') {
      console.error('Console Error:', msg.text());
    }
  });
}
