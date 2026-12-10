import { expect, test } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

test.describe('Toolshop Release 2.4 - Product Search & Sort UI', () => {
  test('TC-01: search matches product names regardless of case or partial word', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();

    await homePage.searchFor('PLIERS');
    const uppercaseResults = await homePage.getVisibleProductNames();
    expect(uppercaseResults.length).toBeGreaterThan(0);
    for (const title of uppercaseResults) {
      expect(title.toLowerCase()).toContain('pliers');
    }

    await homePage.searchFor('pli');
    const partialResults = await homePage.getVisibleProductNames();
    expect(partialResults.length).toBeGreaterThanOrEqual(uppercaseResults.length);
    for (const title of partialResults) {
      expect(title.toLowerCase()).toContain('pli');
    }
  });

  test('TC-07: sorting by Price (Low - High) orders visible products from lowest to highest', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();

    await homePage.sortBy('Price (Low - High)');
    const prices = await homePage.getVisibleProductPrices();
    expect(prices.length).toBeGreaterThan(1);

    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i + 1]);
    }
  });
});