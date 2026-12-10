import { expect, Locator, Page } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchSubmitButton: Locator;
  readonly searchResetButton: Locator;
  readonly productTitles: Locator;
  readonly noResultsMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByRole('textbox', { name: 'Search' });
    this.searchSubmitButton = page.getByRole('button', { name: 'Search' });
    this.searchResetButton = page.getByRole('button', { name: 'X' });
    this.productTitles = page.getByRole('heading', { level: 5 });
    this.noResultsMessage = page.getByText('There are no products found.');
  }

  async goto() {
    await this.page.goto('https://practicesoftwaretesting.com');
    await expect(this.productTitles.first()).toBeVisible();
  }

  async searchFor(keyword: string) {
    await this.searchInput.fill(keyword);
    const searchResponse = this.page.waitForResponse(
      (res) => res.url().includes('/products/search') && res.status() === 200
    );
    await this.searchSubmitButton.click();
    await searchResponse;
    // Wait for Angular to re-render the product cards with the search result
    await expect(this.productTitles.first()).toContainText(new RegExp(keyword, 'i'));
  }

  async getVisibleProductNames(): Promise<string[]> {
    await expect(this.productTitles.first()).toBeVisible();
    const names = await this.productTitles.allTextContents();
    return names.map((name) => name.trim());
  }

  // Helpers used by search-out-of-stock.spec.ts
  productCardByName(productName: string): Locator {
    return this.page.locator('a.card', { hasText: productName });
  }

  outOfStockBadgeForProduct(productName: string): Locator {
    return this.productCardByName(productName).getByText('Out of stock');
  }
}