# Test Plan: Toolshop Release 2.4 — Product Search, Filter, and Sort

**Release Target:** Toolshop Release 2.4 (Product Search, Category & Price Filtering, and Sorting)  
**Environment Caveat:** Testing runs against the live Toolshop website and API because no separate staging build is available. Our Friday release recommendation assumes the live site matches Release 2.4; if we cannot be sure of that, we will issue a conditional recommendation.

---

## 1. Scope

The following features for Toolshop Release 2.4 are **in scope** across the website (UI) and API:

* **Product Search (UI & `GET /products/search`):**
  * Searching with exact names, partial words anywhere in the product name, and different capitalization (e.g., `"pliers"`, `"PLIERS"`, `"pli"`).
  * Handling spaces at the start or end (`"  pliers  "`), blank searches (restoring the full catalogue), special characters (`"@#$%"`), and searches with no matches (`"zzzzzz"`).
* **Category & Price Filters (UI & `GET /products`):**
  * Filtering by single and multiple categories (`by_category`) and clearing filters.
  * Filtering by a price range (`between=price,min,max`), including both the minimum and maximum price ends.
* **Using Search and Filters Together:**
  * Applying a search keyword, category filter, and price range at the same time so all rules apply together.
* **Sorting Results (UI & `sort=`):**
  * Sorting all matching results by **Name (A – Z)**, **Name (Z – A)**, **Price (Low – High)**, and **Price (High – Low)**.
* **Website vs. API Match & Speed:**
  * Checking that product names, prices, item counts, and `"Out of stock"` labels match between the UI and API, and that results load within **2 seconds**.

---

## 2. Exclusions

The following areas are **excluded** so our test effort stays focused on the core Release 2.4 requirements:

* **Keeping sort order after clearing filters (`Low` Likelihood / `Low` Impact):**
  * *Why excluded:* Ranked lowest on our risk list; re-selecting sort after clearing filters is only a minor annoyance.
* **Mobile layout, accessibility audits, and maximum search character length:**
  * *Why excluded:* Marked *"Not decided"* by the Product Owner for this release.
* **Brand & Eco-Label Filters:**
  * *Why excluded:* The brief only asks for category and price range filters.
* **Shopping Cart, Checkout, Login, and Account Pages:**
  * *Why excluded:* Outside Release 2.4 scope (product search, filter, and sort only).
* **Other Browsers (Firefox/Safari) & Heavy Traffic Testing:**
  * *Why excluded:* CI runs on Chrome in Ubuntu, and heavy load testing is not appropriate on a shared live site.

---

## 3. Assumptions

Where the Product Owner's answers settled a question, the scenario source below now cites **The product owner's answers**. We keep explicit assumptions for items marked *"Not decided"* or not covered:

* **Assumption A1 (Price tie-breaking — Not decided by PO):** When two products have the exact same price, any consistent order between them is acceptable as long as prices are sorted in the right direction.
* **Assumption A2 (Multiple categories):** Checking two or more categories shows products matching **any** selected category (`OR` logic).
* **Assumption A3 (Out-of-stock items):** Out-of-stock products remain visible in search and filter results as long as they show an `"Out of stock"` label.

---

## 4. Risks

Risks are ordered from highest to lowest based on likelihood and shopper/business impact:

| Risk | Likelihood | Impact | Why (Shopper & Business Impact) | A Test Idea |
| :--- | :--- | :--- | :--- | :--- |
| **Search returns no results or wrong products for valid product names** | High | High | Shoppers cannot find items they want to buy and leave the site. | Search `"pliers"`, `"PLIERS"`, and `"pli"` in UI and API and verify matching items return. |
| **Combining search with category or price filters overwrites one filter instead of applying all together** | High | High | Search uses `/products/search` while filters use `/products`; if they overwrite each other, shoppers see wrong results. | Enter a search keyword, pick a category and price range, and check that every shown item matches all three. |
| **UI shows different products, counts, or prices than the API** | Medium | High | Mismatched prices or items between the website and API confuse shoppers and break trust. | Run the same search and price filter in UI and API and compare counts, names, and prices. |
| **Price range filter leaves out boundary items or shows products outside the chosen range** | Medium | High | Shoppers miss valid items priced right on the min/max limit or see items outside their budget. | Filter by `between=price,min,max` using a real product's price as the boundary and check inclusive results. |
| **Sorting by Name or Price orders results wrongly or only sorts the current page** | Medium | Medium | Broken or page-only sorting hides cheaper or matching items on later pages. | Check `sort=` in API and UI dropdown across all 4 options and verify adjacent items follow the chosen order. |
| **Selecting multiple categories uses `AND` instead of `OR` or fails to reset** | Medium | Medium | Checking two categories (e.g., *Pliers* and *Hammers*) could return zero results instead of showing both. | Check two categories at once and verify items from either category appear; uncheck both to reset. |
| **Spaces, special characters, or slow responses (> 2s) break search** | Medium | Medium | Leading/trailing spaces or punctuation can cause server errors or slow pages. | Test `"  pliers  "`, `"@#$%"`, and empty search to confirm `200 OK` and response under 2 seconds. |
| **Out-of-stock items appear without a clear label** | Low | Medium | Shoppers click into an item expecting to buy it only to find it cannot be ordered. | Find an out-of-stock item and confirm the `"Out of stock"` badge appears on its card. |
| **Sort order resets when clearing filters** | Low | Low | Minor annoyance requiring the shopper to re-select sort. *(Excluded per Section 2)* | Apply sort, clear filters, and observe whether sort stays active. |

---

## 5. Scenarios

Scenarios are ordered from riskiest to least risky. Every expected result cites a valid source (**The brief**, **The product owner's answers**, **API documentation**, or a stated **Assumption**), and the final column records whether each scenario was **Automated**, **Tested by hand**, or **Skipped**:

| ID | Scenario | Steps | Expected Result | Source of Expected Result | UI or API | Execution Status (Automated / Tested by hand / Skipped) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Search by valid product keyword (exact, uppercase, partial) | 1. Call `GET /products/search?q=pliers`, `q=PLIERS`, and `q=pli`.<br>2. Search `"pliers"` in the UI search bar. | Returns `HTTP 200` with matching items regardless of capital letters, matching partial words anywhere in the name; UI matches API results. | The brief + The product owner's answers + API documentation | Both (UI & API) | **Automated** (`tests/search-ui.spec.ts` & `tests/search-api.spec.ts`) |
| **TC-03** | Combine search keyword + category filter + price range | 1. In the UI, search `"pliers"`, select a matching category, and set a price range.<br>2. Inspect all displayed product cards. | All three rules apply together: every shown product matches `"pliers"`, the selected category, and the price range. | The brief + The product owner's answers | UI | **Tested by hand** — Executed manually against live site; left out of automation to keep the suite lean and stable. |
| **TC-05** | Filter by price range including both minimum and maximum ends | 1. Fetch a real product price `X` from `GET /products`.<br>2. Call `GET /products?between=price,X,X` and `between=price,10,20`. | Both ends of the price range are included (`price >= min` and `price <= max`), and the product priced at `X` is returned. | The brief + The product owner's answers + API documentation | API | **Automated** (`tests/search-api.spec.ts`) |
| **TC-07** | Sort all results by Name (`A–Z`, `Z–A`) and Price (`Low–High`, `High–Low`) | 1. Call `GET /products?sort=name,asc`, `name,desc`, `price,asc`, `price,desc`.<br>2. Test the UI sort dropdown. | Sorting applies across all results in the right alphabetical or numeric order; equal prices keep a valid non-failing order. | The brief + The product owner's answers + Assumption A1 | Both (UI & API) | **Automated** (`tests/search-ui.spec.ts` & `tests/search-api.spec.ts`) |
| **TC-02** | Search edge cases (spaces, special characters, empty, no match) | 1. Call `GET /products/search` with `"  pliers  "`, `"@#$%"`, `""`, and `"zzzzzz"`.<br>2. Check UI empty/no-match state. | Spaces at start/end are ignored; special characters act as plain text without errors; empty search shows full catalogue; no-match shows a clear message. | The product owner's answers + API documentation | Both (UI & API) | **Automated** (`tests/search-api.spec.ts`) |
| **TC-04** | Full UI vs. API catalogue comparison across search and filters | 1. Compare UI cards against `GET /products` across multiple pages. | UI product names, prices, and totals match API responses. | The brief + API documentation | Both (UI & API) | **Tested by hand** — Verified manually on live search/filter views; `TC-01` already automates core UI/API parity. |
| **TC-06** | Multi-category `OR` filter and filter reset | 1. Fetch two category IDs from `GET /categories` and filter by both. | Products from either category appear (`OR`); unchecking restores full list. | The brief + API documentation + Assumption A2 | API | **Tested by hand** — Verified manually; excluded from automation to keep the suite focused on highest risks. |
| **TC-08** | Out-of-stock label visibility | 1. Find an out-of-stock item and search its name in the UI. | Out-of-stock product displays a clear `"Out of stock"` label. | The brief + Assumption A3 | UI | **Tested by hand** (plus baseline check in `tests/search-out-of-stock.spec.ts`) |
| **TC-09** | Response speed within 2 seconds | 1. Measure response time for search and filter requests. | Responses complete within 2 seconds under normal conditions. | The brief + The product owner's answers | API | **Tested by hand** (and enforced via Playwright assertion timeouts in `TC-01`/`TC-05`) |
| **TC-10** | Keep sort order after clearing filters, mobile layout, & max query length | 1. Apply sort, clear filters, and test mobile viewport / long search strings. | Out of scope for Release 2.4 per Section 2. | The brief + The product owner's answers | UI | **Skipped** — Lowest risk (`Low`/`Low`) or marked *"Not decided"* by the Product Owner. |
---

## 6. Test Data and Environment

* Website (UI): `https://practicesoftwaretesting.com` (Chrome via Playwright).
* API: `https://api.practicesoftwaretesting.com` (`GET /products`, `GET /products/search`, `GET /categories`).
* CI Environment: GitHub Actions (`ubuntu-latest`, Node.js, Chrome, HTML report artifact).
* No Hard-Coded Data: Because the Toolshop catalogue changes during the week, tests never hard-code product IDs or total product counts. Prices and IDs are fetched dynamically from `GET /products` at runtime.

---

## 7. Release Criteria

On Friday, QA will recommend Ship, Ship with known risks, or Hold using these rules:

* Ship: All 5 automated UI and API tests pass in CI (`0` failures), no High/Critical bugs exist in search, filtering, or sorting, responses complete within 2 seconds, and the recommendation states it rests on the live site matching Release 2.4.
* Ship with known risks: Core search, filtering, and sorting work reliably, and any open bugs are Low or Medium severity with clear workarounds documented for the Product Owner.
* Hold: Any core search fails to find valid items or throws server errors, combined search + filters drop active criteria, price filters ignore inclusive boundaries, sorting orders items backwards, or UI prices/items disagree with the API.