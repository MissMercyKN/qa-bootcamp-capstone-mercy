import { expect, test } from '@playwright/test';

const API_BASE_URL = 'https://api.practicesoftwaretesting.com';

test.describe('Toolshop Release 2.4 - Product Search & Filter API', () => {
  test('TC-01: GET /products/search matches names regardless of case or partial word', async ({ request }) => {
    const lowerRes = await request.get(`${API_BASE_URL}/products/search`, {
      params: { q: 'pliers' },
    });
    expect(lowerRes.status()).toBe(200);
    const lowerBody = await lowerRes.json();
    expect(lowerBody.data.length).toBeGreaterThan(0);

    for (const product of lowerBody.data) {
      expect(product.name.toLowerCase()).toContain('pliers');
    }

    const upperRes = await request.get(`${API_BASE_URL}/products/search`, {
      params: { q: 'PLIERS' },
    });
    expect(upperRes.status()).toBe(200);
    const upperBody = await upperRes.json();

    const lowerNames = lowerBody.data.map((p: { name: string }) => p.name).sort();
    const upperNames = upperBody.data.map((p: { name: string }) => p.name).sort();
    expect(upperNames).toEqual(lowerNames);

    const partialRes = await request.get(`${API_BASE_URL}/products/search`, {
      params: { q: 'pli' },
    });
    expect(partialRes.status()).toBe(200);
    const partialBody = await partialRes.json();
    expect(partialBody.data.length).toBeGreaterThanOrEqual(lowerBody.data.length);
  });

  test('TC-05: GET /products?between=price includes both minimum and maximum ends', async ({ request }) => {
    // Fetch a real product price dynamically at runtime
    const listRes = await request.get(`${API_BASE_URL}/products`);
    expect(listRes.status()).toBe(200);
    const listBody = await listRes.json();
    expect(listBody.data.length).toBeGreaterThan(0);

    const samplePrice = Number(listBody.data[0].price);

    // Filter with min = samplePrice and max = samplePrice to confirm both ends are included
    const exactBoundRes = await request.get(`${API_BASE_URL}/products`, {
      params: { between: `price,${samplePrice},${samplePrice}` },
    });
    expect(exactBoundRes.status()).toBe(200);
    const exactBoundBody = await exactBoundRes.json();
    expect(exactBoundBody.data.length).toBeGreaterThan(0);

    for (const product of exactBoundBody.data) {
      expect(Number(product.price)).toBe(samplePrice);
    }
  });

  test('TC-02: GET /products/search handles leading/trailing spaces, special characters, and no matches', async ({ request }) => {
    // 1. Spaces at start and end are ignored
    const trimmedRes = await request.get(`${API_BASE_URL}/products/search`, {
      params: { q: '  pliers  ' },
    });
    expect(trimmedRes.status()).toBe(200);
    const trimmedBody = await trimmedRes.json();
    expect(trimmedBody.data.length).toBeGreaterThan(0);

    // 2. Special characters act as plain text and do not break the API
    const specialRes = await request.get(`${API_BASE_URL}/products/search`, {
      params: { q: '@#$%' },
    });
    expect(specialRes.status()).toBe(200);
    const specialBody = await specialRes.json();
    expect(Array.isArray(specialBody.data)).toBe(true);

    // 3. Unknown keyword returns an empty list cleanly
    const noMatchRes = await request.get(`${API_BASE_URL}/products/search`, {
      params: { q: 'zzzzzz' },
    });
    expect(noMatchRes.status()).toBe(200);
    const noMatchBody = await noMatchRes.json();
    expect(noMatchBody.data).toEqual([]);
  });
});