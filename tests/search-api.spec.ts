import { expect, test } from '@playwright/test';

const API_BASE_URL = 'https://api.practicesoftwaretesting.com';

test.describe('Toolshop Release 2.4 - Product Search API', () => {
  test('TC-01: GET /products/search matches names regardless of case or partial word', async ({ request }) => {
    // 1. Lowercase exact keyword search
    const lowerRes = await request.get(`${API_BASE_URL}/products/search`, {
      params: { q: 'pliers' },
    });
    expect(lowerRes.status()).toBe(200);
    const lowerBody = await lowerRes.json();
    expect(Array.isArray(lowerBody.data)).toBe(true);
    expect(lowerBody.data.length).toBeGreaterThan(0);

    for (const product of lowerBody.data) {
      expect(product.name.toLowerCase()).toContain('pliers');
    }

    // 2. Uppercase keyword search should return the exact same product names
    const upperRes = await request.get(`${API_BASE_URL}/products/search`, {
      params: { q: 'PLIERS' },
    });
    expect(upperRes.status()).toBe(200);
    const upperBody = await upperRes.json();

    const lowerNames = lowerBody.data.map((p: { name: string }) => p.name).sort();
    const upperNames = upperBody.data.map((p: { name: string }) => p.name).sort();
    expect(upperNames).toEqual(lowerNames);

    // 3. Partial word search should return at least all exact matches
    const partialRes = await request.get(`${API_BASE_URL}/products/search`, {
      params: { q: 'pli' },
    });
    expect(partialRes.status()).toBe(200);
    const partialBody = await partialRes.json();
    expect(partialBody.data.length).toBeGreaterThanOrEqual(lowerBody.data.length);

    for (const product of partialBody.data) {
      expect(product.name.toLowerCase()).toContain('pli');
    }
  });
});