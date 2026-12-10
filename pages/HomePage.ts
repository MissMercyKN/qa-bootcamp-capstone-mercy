import { expect, Locator, Page } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchSubmitButton: Locator;
  readonly searchResetButton: Locator;
  readonly sortSelect: Locator;
  readonly productTitles: Locator;
  readonly productPrices: Locator;
  readonly noResultsMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByRole('textbox', { name: 'Search' });
    this.searchSubmitButton = page.getByRole('button', { name: 'Search' });
    this.searchResetButton = page.getByRole('button', { name: 'X' });
    this.sortSelect = page.getByRole('combobox'); 
    this.productTitles = page.getByRole('heading', { level: 5 });
    this.productPrices = page.locator('[data-test="product-price"]');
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
    await expect(this.productTitles.first()).toContainText(new RegExp(keyword, 'i'));
  }

  async sortBy(label: 'Name (A - Z)' | 'Name (Z - A)' | 'Price (Low - High)' | 'Price (High - Low)') {
    const firstPriceBefore = (await this.productPrices.first().textContent())?.trim() ?? '';
    await this.sortSelect.selectOption({ label });
    await expect(this.productPrices.first()).not.toHaveText(firstPriceBefore);
  }

  async getVisibleProductNames(): Promise<string[]> {
    await expect(this.productTitles.first()).toBeVisible();
    const names = await this.productTitles.allTextContents();
    return names.map((name) => name.trim());
  }

  async getVisibleProductPrices(): Promise<number[]> {
    await expect(this.productPrices.first()).toBeVisible();
    const rawPrices = await this.productPrices.allTextContents();
    return rawPrices.map((text) => Number(text.replace(/[^0-9.]/g, '')));
  }

  productCardByName(productName: string): Locator {
    return this.page.locator('a.card', { hasText: productName });
  }

  outOfStockBadgeForProduct(productName: string): Locator {
    return this.productCardByName(productName).getByText('Out of stock');
  }
}