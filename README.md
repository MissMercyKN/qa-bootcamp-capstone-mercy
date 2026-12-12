# Toolshop Release 2.4 — Search, Filter & Sort QA Suite

Automated Playwright (UI & API) test suite and QA documentation for **Toolshop Release 2.4** (`[https://practicesoftwaretesting.com](https://practicesoftwaretesting.com)`).

## How to Run the Tests

Run these three commands from a fresh terminal:

```bash
git clone https://github.com/MissMercyKN/qa-bootcamp-capstone-mercy.git && cd qa-bootcamp-capstone-mercy
npm ci && npx playwright install chromium
npx playwright test

What the Suite Covers (and What It Doesn't)
Automated Coverage (tests/)
Smoke check (tests/smoke.spec.ts): Verifies the live home page loads and displays product cards.

UI Search & Sorting (tests/search-ui.spec.ts):

Case-insensitive and partial-word keyword search (TC-01).

Ascending price sorting (Price (Low - High)) via the UI dropdown (TC-07).

API Search, Price Boundaries & Sorting (tests/search-api.spec.ts):

GET /products/search for exact, uppercase, and partial keywords (TC-01).

GET /products/search edge cases: leading/trailing spaces, special characters as plain text, empty query, and no-match searches (TC-02).

GET /products inclusive price range boundaries using live product prices (TC-05).

GET /products sorting across Name (A-Z, Z-A) and Price (Low-High, High-Low) (TC-07).

Out-of-stock badge check (tests/search-out-of-stock.spec.ts): Confirms out-of-stock cards display the "Out of stock" badge (TC-08).

Tested by Hand (Documented in docs/test-plan.md)
Combined search keyword + category + price filter (TC-03).

Multi-page UI vs. API catalogue comparison (TC-04).

Multi-category OR filter and filter reset (TC-06).

Sub-2-second response timing under normal conditions (TC-09).

Not Covered / Skipped
Retaining sort order after clearing filters (ranked lowest risk: Low likelihood / Low impact).

Mobile responsive layouts, accessibility audits, and maximum search query character limits (marked "Not decided" by the Product Owner for Release 2.4).

Shopping cart, checkout, user accounts, brand/eco-label filters, and non-Chromium browsers (out of Release 2.4 scope).

Known Defects & Expected Failures
Open defects: 0 (0 expected failures; all automated tests pass cleanly in CI).

Defect log: See docs/defects.md for the full verification record.

Test plan & execution log: See docs/test-plan.md for risks, assumptions, scenario status, and manual test results.
