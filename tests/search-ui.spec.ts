import { expect, test } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

test.describe('Toolshop Release 2.4 - Product Search UI', () => {
  test('TC-01: search matches product names regardless of case or partial word', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();

    // 1. Search with uppercase letters
    await homePage.searchFor('PLIERS');
    const uppercaseResults = await homePage.getVisibleProductNames();
    expect(uppercaseResults.length).toBeGreaterThan(0);
    for (const title of uppercaseResults) {
      expect(title.toLowerCase()).toContain('pliers');
    }

    // 2. Search with a partial substring
    await homePage.searchFor('pli');
    const partialResults = await homePage.getVisibleProductNames();
    expect(partialResults.length).toBeGreaterThanOrEqual(uppercaseResults.length);
    for (const title of partialResults) {
      expect(title.toLowerCase()).toContain('pli');
    }
  });
});