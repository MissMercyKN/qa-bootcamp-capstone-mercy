# Test Plan: Toolshop Release 2.4 — Product Search, Filter, and Sort

**Release Target:** Toolshop Release 2.4 (Product Search, Category & Price Filtering, and Sorting)  
**Environment Caveat:** Testing is performed against the live Toolshop site and API because no separate staging or release-candidate build is available. Our Friday release recommendation rests explicitly on the live site matching Release 2.4; if parity cannot be confirmed, a conditional recommendation will be issued.

---

## 1. Scope

The following features and behaviors for Toolshop Release 2.4 are **in scope** for testing across the UI and API:

* **Keyword Product Search (UI & `GET /products/search`):**
  * Exact, partial-substring, and case-insensitive product name searches (e.g., `"pliers"`, `"PLIERS"`, `"pli"`).
  * Negative and boundary inputs: empty query, whitespace-only query (`"   "`), special characters, and zero-match keywords (`"zzzzzz"`), plus clearing/resetting active search terms.
* **Category & Price Range Filtering (UI & `GET /products`):**
  * Single-category and multi-category selection (`by_category`), plus unchecking/resetting category filters.
  * Price range filtering (`between=price,min,max`), including inclusive lower and upper boundary checks (`>= min` and `<= max`).
* **Combined Search + Filter Flows:**
  * Applying a keyword search simultaneously with category and/or price range filters to verify whether active criteria narrow results together (`AND`) or overwrite one another.
* **Sorting Controls (UI & `sort=`):**
  * All four sort options: **Name (A – Z)**, **Name (Z – A)**, **Price (Low – High)**, and **Price (High – Low)** on both unfiltered and filtered product lists.
* **UI vs. API Parity & Response Speed:**
  * Cross-checking UI product card counts, titles, prices, and `"Out of stock"` badges against `GET /products` and `GET /products/search` JSON responses, alongside API response latency checks (`< 1,000 ms`).

---

## 2. Exclusions

The following areas are **excluded** from this test plan to keep our three-day test window focused on high-risk product discovery flows:

* **Sort persistence across filter resets (`Low` Likelihood / `Low` Impact):**
  * *Reason:* Ranked lowest in our risk assessment; needing to re-select a sort option after resetting filters is a minor annoyance rather than a blocker to finding or purchasing products.
* **Brand & Eco-Label Filter Combinations:**
  * *Reason:* The Release 2.4 brief specifies narrowing results by **category** and **price range** only; testing brand or eco-label filter combinations adds matrix bloat outside release scope.
* **Downstream Cart, Checkout, User Authentication, and Account Management:**
  * *Reason:* Outside Release 2.4 scope (product search, filter, and sort only).
* **Cross-Browser Matrix (Firefox/WebKit) & High-Volume Load/Stress Testing:**
  * *Reason:* Our CI pipeline executes on Chromium in Ubuntu, and running heavy load tests against a shared live training site is inappropriate without a dedicated staging environment.

---

## 3. Assumptions

Because the Product Owner's responses arrive tomorrow morning, all test scenarios below are written against these explicit working assumptions (to be checked against PO answers tomorrow):

* **Assumption A1 (Search Matching & Whitespace):** Keyword search matches partial substrings case-insensitively across product names, trims leading/trailing whitespace, and resets to the full catalog on empty or whitespace-only input.
* **Assumption A2 (Combined Search + Filters):** Active keyword search, category selections, and price range bounds combine with `AND` logic so returned products satisfy every active filter simultaneously.
* **Assumption A3 (Multi-Category & Price Bounds):** Multiple selected categories combine with `OR` logic (matching any checked category), and min/max price slider values are inclusive (`>= min` and `<= max`).
* **Assumption A4 (Sorting Behavior):** All four sort options (`Name A–Z`, `Name Z–A`, `Price Low–High`, `Price High–Low`) order results strictly by product name or numeric price.
* **Assumption A5 (Out-of-Stock Visibility):** Out-of-stock products remain visible in search and filter results provided they display a clear `"Out of stock"` badge on the product card.
* **Assumption A6 (Performance Threshold):** API search/filter calls returning `HTTP 200` in under `1,000 ms` and UI product grid updates rendering within `2 seconds` satisfy the brief's *"quick"* requirement.

---

## 4. Risks

Risks are rated by **Likelihood** and **Impact** (`Low`, `Medium`, `High`) and ordered from riskiest to least risky:

| Risk | Likelihood | Impact | Why (Shopper & Business Impact) | A Test Idea |
| :--- | :--- | :--- | :--- | :--- |
| **Search returns no results or wrong products for valid product names** | High | High | Shoppers cannot find items they intend to buy and leave the site, directly hurting conversion. | Search for a known keyword in lowercase, uppercase, and partial substring form (`"pliers"`, `"PLIERS"`, `"pli"`) in UI and API. |
| **Combining search with category or price filters overwrites one filter instead of narrowing results** | High | High | Search uses `/products/search` while filters use `/products`; if they overwrite each other, shoppers see unrelated items or empty pages. | Apply a keyword search alongside a category and price range filter and verify every returned item matches all active criteria. |
| **UI displays different products, counts, or prices than the backend API** | Medium | High | Mismatched data between frontend cards and `GET /products` / `GET /products/search` misleads shoppers on price and availability. | Run an identical search and price-range query in both UI and API and compare result counts, product titles, and prices 1-for-1. |
| **Price range filter excludes boundary items or returns products outside the selected min/max range** | Medium | High | Budget-conscious shoppers either miss valid boundary-priced items or see unaffordable items outside their filter. | Filter by `between=price,10,20` and verify every returned product price is `>= 10` and `<= 20`, including exact boundary values. |
| **Sort by Price (Low–High / High–Low) or Name (A–Z / Z–A) orders results incorrectly** | Medium | Medium | Broken sorting frustrates comparison shopping (e.g., expensive tools appearing at the top when sorted cheapest-first). | Select each of the four sort options in UI and `sort=` in API and assert adjacent items in the list are strictly ordered. |
| **Selecting multiple categories uses `AND` instead of `OR` (returning zero results) or fails to clear on reset** | Medium | Medium | Checking two categories (e.g., *Pliers* and *Hammers*) is a common browsing pattern; `AND` logic causes a dead-end empty screen. | Check two category boxes at once and verify items from either category appear; uncheck both and confirm full catalog restores. |
| **Search or filter requests fail under special characters, whitespace-only input, or slow network responses** | Medium | Medium | Accidental spaces (`"   "`), punctuation (`"hammer!"`), or slow API latency (`> 1,000 ms`) can trigger unhandled errors or frozen grids. | Submit empty, whitespace-only, and special-character queries in UI and API to verify graceful `200` responses under `1,000 ms`. |
| **Out-of-stock products appear without clear badges or clutter top results without warning** | Low | Medium | Shoppers click into an item expecting to buy it only to discover it cannot be ordered. | Search for an out-of-stock product and verify the `"Out of stock"` badge is clearly visible on its result card. |
| **Active sort selection resets silently when a shopper applies or clears a filter** | Low | Low | Minor annoyance when a shopper must re-select their sort order after adjusting filters. *(Excluded per Section 2)* | Set sort to `Price (Low - High)`, apply a category filter, and check whether price order remains intact. |

---

## 5. Scenarios

Scenarios are ordered from highest risk to lowest risk and include positive, negative, and boundary cases. Every expected result cites a valid source (**The brief**, **API documentation**, or a stated **Assumption**—never *"what the app does today"*):

| ID | Scenario | Steps | Expected Result | Source of Expected Result | UI or API | Automate? (Yes/No + Why) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Search by valid product keyword (exact, uppercase, and partial substring) | 1. Send `GET /products/search?q=pliers`, `q=PLIERS`, and `q=pli`.<br>2. Enter `"pliers"` in the UI search bar and submit. | API returns `HTTP 200` with non-empty `data[]` where every item name contains `"pliers"` (case-insensitive); `"pli"` returns a superset including `"pliers"` items; UI renders matching cards. | The brief + API documentation + Assumption A1 | Both (UI & API) | **Yes** — Core positive search flow covering our #1 risk; fast and deterministic. |
| **TC-02** | Search negative & boundary inputs (non-existent keyword, empty, whitespace-only, special characters) | 1. Search `"zzzzzz"` in UI and `GET /products/search?q=zzzzzz`.<br>2. Submit whitespace `"   "`, special characters `"@#$%"`, and then clear the search box (`X`). | Non-existent and special-character queries return `HTTP 200` with `total: 0` and `"There are no products found."` in UI (no `500` errors); empty/cleared search restores the full product catalog. | The brief + API documentation + Assumption A1 | Both (UI & API) | **Yes** — Prevents regressions on dead-end empty states and unhandled server errors. |
| **TC-03** | Combine keyword search + category filter + price range filter | 1. In the UI, search `"pliers"`, check a matching category (e.g., *Pliers*), and set a price range (e.g., `10` to `25`).<br>2. Inspect displayed cards and network requests. | Every displayed product satisfies all three active criteria simultaneously: name matches `"pliers"`, category matches selected checkbox, and `10 <= price <= 25`. | The brief + Assumption A2 | UI | **Yes** — Targets our #2 risk (search and filter endpoints overwriting each other). |
| **TC-04** | UI vs. API parity check for search and price-range filter | 1. Query `GET /products/search?q=hammer` and `GET /products?between=price,1,20`.<br>2. Run the exact same search and price filter in the UI. | UI displayed product count, product names, and formatted prices match the API `total` and `data[]` fields 1-for-1. | The brief + API documentation | Both (UI & API) | **Yes** — Automated API/UI cross-check catches frontend mapping bugs immediately. |
| **TC-05** | Filter by price range including exact lower and upper boundaries | 1. Call `GET /products?between=price,10,20` (and test an exact price boundary `between=price,X,X` using a dynamically fetched product price `X`).<br>2. Apply the same range in the UI slider. | API returns `HTTP 200` and every returned product has `price >= min` and `price <= max`; a range where `min == max == X` includes the product priced at `X`. | The brief + API documentation + Assumption A3 | Both (UI & API) | **Yes** — Boundary validation (`>=` / `<=`) is ideal for fast, repeatable API assertions. |
| **TC-06** | Filter by single category, multiple categories (`OR` logic), and reset | 1. Fetch two valid category IDs from `GET /categories`.<br>2. Call `GET /products?by_category={id1}` and `GET /products?by_category={id1},{id2}`.<br>3. Check both categories in UI, then uncheck both. | Single category returns only items in `{id1}`; multi-category returns items belonging to `{id1}` OR `{id2}` (`total >= single total`); unchecking restores unfiltered catalog. | The brief + API documentation + Assumption A3 | Both (UI & API) | **Yes** — Verifies `OR` multi-select logic and filter reset without hard-coding IDs. |
| **TC-07** | Sort results by Name (`A–Z`, `Z–A`) and Price (`Low–High`, `High–Low`) | 1. Call `GET /products?sort=name,asc`, `name,desc`, `price,asc`, and `price,desc`.<br>2. Select all four options in the UI sort dropdown. | Each returned list is strictly ordered: `name,asc` and `name,desc` follow alphabetical order; `price,asc` has `item[i].price <= item[i+1].price` and `price,desc` has `item[i].price >= item[i+1].price`. | The brief + API documentation + Assumption A4 | Both (UI & API) | **Yes** — Adjacent-element sorting assertions are rock-solid and catch swapped sort directions. |
| **TC-08** | Out-of-stock product visibility and badge clarity in search/filter results | 1. Locate an out-of-stock product via `GET /products` (`in_stock: false`) and search its name in the UI. | Out-of-stock product appears in search results with a clearly visible `"Out of stock"` badge on its product card. | The brief + Assumption A5 | UI | **No (Manual Exploratory)** — Dynamic stock availability can fluctuate; fast to verify visually during exploratory sweeps. |
| **TC-09** | API response latency check for search and filtered product queries | 1. Measure response time for `GET /products/search?q=pliers` and `GET /products?between=price,1,50&sort=price,asc`. | Both endpoints return `HTTP 200` in under `1,000 ms`, and UI product grid updates within `2 seconds`. | The brief + Assumption A6 | API | **Yes** — Lightweight timing assertion in API tests flags performance degradation early. |

---

## 6. Test Data and Environment

### Environment
* **UI Under Test:** `https://practicesoftwaretesting.com` (Chromium desktop browser via Playwright `@playwright/test`).
* **API Under Test:** `https://api.practicesoftwaretesting.com` (`GET /products`, `GET /products/search`, `GET /categories`).
* **CI Execution Environment:** GitHub Actions (`ubuntu-latest`, Node.js LTS, Chromium with `--with-deps`, HTML report artifact retained for 7 days).

### Test Data Strategy (Dynamic — Zero Hard-Coded IDs or Counts)
Because the live Toolshop catalog updates during the week, **no test will hard-code total product counts or specific database IDs**:
* **Keyword inputs:** Standard tool terms (`"pliers"`, `"hammer"`), case variations (`"PLIERS"`), partial prefixes (`"pli"`), whitespace (`"   "`), special characters (`"@#$%"`), and guaranteed non-matches (`"zzzzzz"`).
* **Dynamic Category IDs:** Tests fetch live category IDs dynamically at runtime via `GET /categories` before issuing `by_category` filter requests.
* **Dynamic Price Boundaries:** Boundary tests read an actual product's `price` from `GET /products` at runtime and test `between=price,{price},{price}` so the test never breaks if catalog prices change.

---

## 7. Release Criteria

On Friday, QA will issue one of three release recommendations (**Ship**, **Hold**, or **Ship with known risks**) based on the following concrete gates:

### 1. Ship (Recommended for Release)
* **100%** of automated UI and API tests (`TC-01` through `TC-07`, `TC-09`) pass in GitHub Actions CI (`0` failures).
* **Zero** open **High-severity** or **Critical** defects across keyword search, category/price filtering, combined search + filter flows, or sorting.
* UI and API return consistent product names, prices, and counts for identical queries, and API search/filter endpoints respond in `< 1,000 ms` (`HTTP 200`).
* Recommendation explicitly notes that sign-off rests on the live Toolshop site matching Release 2.4.

### 2. Ship with Known Risks (Conditional Release)
* All core search, filter, and sort journeys work accurately (`0` data-loss or blocker bugs), **and** any remaining open defects are strictly **Low** or **Medium** severity with clear user workarounds (for example, sort order resetting when filters are cleared, or minor formatting quirks on empty-state labels).
* Every known risk is documented with reproduction steps, evidence, and impact in the Friday release report so the Product Owner can accept them explicitly.

### 3. Hold (Do Not Release)
QA will recommend **Hold** if **any** of the following conditions occur:
* **Broken Core Search (`TC-01` / `TC-02`):** Searching for valid existing product names returns zero results, wrong products, or `500` server errors.
* **Broken Filtering or Combined Search + Filter (`TC-03` / `TC-05` / `TC-06`):** Price range filtering returns products outside `[min, max]`, category filtering fails to narrow results, or combining search + filters silently drops active criteria.
* **Inverted or Broken Sorting (`TC-07`):** Selecting `Price (Low - High)`, `Price (High - Low)`, `Name (A - Z)`, or `Name (Z - A)` leaves results unsorted or sorted in the opposite direction.
* **UI / API Data Mismatch (`TC-04`):** The UI displays different product prices or items than the backend API for the same query, creating direct customer pricing discrepancies.

---

### Quick Commands to Save & Push `docs/test-plan.md` to GitHub

1. Paste the Markdown above into `docs/test-plan.md` in VS Code and save (`Ctrl + S`).
2. Commit and push to `main` so you have a direct GitHub link to submit:
   ```powershell
   git add docs/test-plan.md
   git commit -m "Add complete Release 2.4 test plan in docs/test-plan.md"
   git push origin main