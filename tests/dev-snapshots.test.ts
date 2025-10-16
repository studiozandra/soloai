import { expect, test } from '@playwright/test';
import { setupConsoleFilter } from './playwright-setup';  // Adjust the path as needed
import { availableLanguageTags } from "$lib/paraglide/runtime.js";
import sharp from 'sharp';
import fs from 'fs';

const languages: readonly string[] = availableLanguageTags;
const screenSize = { width: 1331, height: 998 };
const screenShotPath = 'static/homepage';

// Create a test suite for each language
languages
  // .filter((lang) => lang === "fr")
  .forEach((lang) => {
    test.describe(`Screenshots for ${lang}`, () => {

      test.beforeEach(async ({ page }) => {
        await setupConsoleFilter(page);
      });
      
      test('Take screenshot of the dashboard', async ({ page }) => {
        const screenSizeDashboard = screenSize;
        await page.setViewportSize(screenSizeDashboard);
        await page.goto(`/${lang}/app/tools`);
        await expect(page.locator('h2').first()).toBeVisible();
        // wait 1 seconds for the page to load
        await page.waitForTimeout(1000);
        await page.evaluate(() => {
          const element = document.getElementById('tools-main');
          element?.setAttribute('style', 'overflow: hidden;');
        });
        await page.screenshot({ path: `${screenShotPath}/dashboard-${lang}.png` });
      });

      test('Take screenshot of the auto grader', async ({ page }) => {
        const screenSizeAutoGrader = { width: Math.round(screenSize.width * 0.85), height: Math.round(screenSize.height * 0.80) };
        await page.setViewportSize(screenSizeAutoGrader);
        await page.goto(`/${lang}/app/tools/grader`);
        // Wait for a div with class name "ht_master handsontable" to be visible
        await expect(page.locator('.ht_master.handsontable').first()).toBeVisible();
        // wait 1 seconds for the page to load
        await page.waitForTimeout(1000);
        // Remove the DOM element with the class name "drawer-side"
        await page.evaluate(() => {
          const element = document.querySelector('.drawer-side');
          element?.parentNode?.removeChild(element);
        });
        await page.screenshot({ path: `${screenShotPath}/autograder-${lang}.png` });
      });

      test('Take screenshot of the quiz', async ({ page }) => {
        const screenSizeAutoGrader = { width: Math.round(screenSize.width * 0.85), height: Math.round(screenSize.height * 0.80) };
        await page.setViewportSize(screenSizeAutoGrader);
        await page.goto(`/${lang}/app/tools/quiz`);
        // Wait for a div with class name "ht_master handsontable" to be visible
        await expect(page.locator('.ht_master.handsontable').first()).toBeVisible();
        // wait 1 seconds for the page to load
        await page.waitForTimeout(1000);
        // Remove the DOM element with the class name "drawer-side"
        await page.evaluate(() => {
          const element = document.querySelector('.drawer-side');
          element?.parentNode?.removeChild(element);
        });
        await page.screenshot({ path: `${screenShotPath}/quiz-${lang}.png` });
      });

      test('Take screenshot of the chatbot', async ({ page }) => {
        const screenSizeAutoGrader = { width: Math.round(screenSize.width * 0.85), height: Math.round(screenSize.height * 0.80) };
        await page.setViewportSize(screenSizeAutoGrader);
        await page.goto(`/${lang}/app/tools/chatbot`);
        // Wait for a div with class name "ht_master handsontable" to be visible
        await expect(page.locator('.lupinlearn-chatbot-header').first()).toBeVisible();
        // wait 1 seconds for the page to load
        await page.waitForTimeout(1000);
        // Remove the DOM element with the class name "drawer-side"
        await page.evaluate(() => {
          const element = document.querySelector('.drawer-side');
          element?.parentNode?.removeChild(element);
        });
        await page.screenshot({ path: `${screenShotPath}/chatbot-${lang}.png` });
      });
    });
})

test.describe(`Convert all images to webp`, async () => {
  test('Take screenshot of the dashboard', async () => {
    // Create a copy of the jpg and png images in the static/homepage folder, name them withe '-mobile' suffix
    // Use NodeJS fs module to copy the files
    // First read the directory 'screenShotPath'
    let files = fs.readdirSync(screenShotPath);
    // Filter out the files that are not images
    let images = files.filter(file => file.endsWith('.png') || file.endsWith('.jpg'));
    // Iterate over the images
    images.forEach((image) => {
      const imageMobile = image.replace(/(\.png|\.jpg)/, '-mobile$1');
      fs.copyFileSync(`${screenShotPath}/${image}`, `${screenShotPath}/${imageMobile}`);      
    });
    // Refresh the list
    files = fs.readdirSync(screenShotPath);
    images = files.filter(file => file.endsWith('.png') || file.endsWith('.jpg'));
    
    const desktopImages = images.filter(image => !image.includes('-mobile'));
    const mobileImages = images.filter(image => image.includes('-mobile'));

    // Convert desktop images to WebP
    for (const image of desktopImages) {
      const outputName = image.replace(/\.(png|jpg)$/, '.webp');
      await sharp(`${screenShotPath}/${image}`)
        .resize(Math.round(screenSize.width * 0.75), Math.round(screenSize.height * 0.75))
        .webp({ quality: 80 })
        .toFile(`${screenShotPath}/${outputName}`);
    }

    // Convert mobile images to WebP
    for (const image of mobileImages) {
      const outputName = image.replace(/\.(png|jpg)$/, '.webp');
      await sharp(`${screenShotPath}/${image}`)
        .resize(Math.round(screenSize.width * 0.45), Math.round(screenSize.height * 0.45))
        .webp({ quality: 80 })
        .toFile(`${screenShotPath}/${outputName}`);
    }
  })
})

