# Release Recommendation: Toolshop Release 2.4 - Product Search, Filter, and Sort

**Recommendation:** **Ship with known risks**, conditional on confirming that the live environment (`practicesoftwaretesting.com`) is running the Release 2.4 build.

---

## 1. Release Criteria Comparison (from [`docs/test-plan.md`](test-plan.md))

| Release Criterion | Status | Evidence |
| :--- | :--- | :--- |
| All automated UI and API tests pass in CI (`0` failures) | **Met** | All Playwright tests in [`tests/smoke.spec.ts`](../tests/smoke.spec.ts), [`tests/search-ui.spec.ts`](../tests/search-ui.spec.ts), [`tests/search-api.spec.ts`](../tests/search-api.spec.ts), and [`tests/search-out-of-stock.spec.ts`](../tests/search-out-of-stock.spec.ts) pass locally and in [GitHub Actions CI](https://github.com/MissMercyKN/qa-bootcamp-capstone-mercy/actions) (`0` failures). |
| No High or Critical bugs exist in search, filtering, or sorting | **Met** | `0` open defects recorded in [`docs/defects.md`](defects.md) across automated checks (`TC-01`, `TC-02`, `TC-05`, `TC-07`) and manual checks (`TC-03`, `TC-04`, `TC-06`, `TC-08`). |
| Search and filter responses complete within 2 seconds | **Met (Observed)** | Verified visually during manual runs (`TC-09` in [`docs/test-plan.md`](test-plan.md)) and enforced within Playwright's default assertion timeouts across [`tests/search-api.spec.ts`](../tests/search-api.spec.ts) and [`tests/search-ui.spec.ts`](../tests/search-ui.spec.ts) (no separate load-benchmark log was recorded). |
| Confirmation that the live site matches Release 2.4 | **Not Met (Unverified)** | No staging environment or build-version indicator was provided to confirm whether `practicesoftwaretesting.com` is serving Release 2.4 or an earlier production build. |

---

## 2. Evidence Behind This Recommendation

### Automated Checks (Verified in CI)
- **Live site smoke check:** [`tests/smoke.spec.ts`](../tests/smoke.spec.ts) confirms the home page loads and renders product cards.
- **Keyword search (`TC-01`):** [`tests/search-ui.spec.ts`](../tests/search-ui.spec.ts) and [`tests/search-api.spec.ts`](../tests/search-api.spec.ts) verify that exact (`"pliers"`), uppercase (`"PLIERS"`), and partial-word (`"pli"`) queries return `HTTP 200` with matching items in both the UI and `GET /products/search`.
- **Search edge cases (`TC-02`):** [`tests/search-api.spec.ts`](../tests/search-api.spec.ts) confirms leading/trailing spaces (`"  pliers  "`), special characters (`"@#$%"`), empty queries, and non-matching queries (`"zzzzzz"`) return `HTTP 200` cleanly without server errors.
- **Price range boundaries (`TC-05`):** [`tests/search-api.spec.ts`](../tests/search-api.spec.ts) fetches live product prices and verifies `GET /products?between=price,min,max` includes items priced directly on both the minimum and maximum limits.
- **Sorting (`TC-07`):** [`tests/search-ui.spec.ts`](../tests/search-ui.spec.ts) and [`tests/search-api.spec.ts`](../tests/search-api.spec.ts) verify Name (`A-Z`, `Z-A`) and Price (`Low-High`, `High-Low`) ordering across the API and UI dropdown.
- **Out-of-stock visibility (`TC-08`):** [`tests/search-out-of-stock.spec.ts`](../tests/search-out-of-stock.spec.ts) verifies out-of-stock product cards show the `"Out of stock"` badge.

### Manual Checks (Recorded in [`docs/test-plan.md`](test-plan.md) & [`docs/defects.md`](defects.md))
- Combined keyword + category + price range filtering (`TC-03`), multi-page UI vs. API catalogue parity (`TC-04`), multi-category `OR` filtering and filter reset (`TC-06`), and normal response speed (`TC-09`) were executed by hand on the live site with no defects observed.

### Skipped / Out of Scope
- Retaining sort order after clearing filters (`Low` likelihood / `Low` impact), mobile responsive layouts, accessibility audits, maximum search query character length (marked *"Not decided"* by the Product Owner), non-Chromium browsers, and checkout/account flows (documented in [`docs/test-plan.md`](test-plan.md), Section 2).

---

## 3. Biggest Remaining Risk

1. **Environment and version uncertainty (`live site vs. Release 2.4`):** All tests ran against the shared live site because no dedicated staging build was available. If `practicesoftwaretesting.com` is still running an older production build rather than Release 2.4, Release 2.4 code changes could go live without having been tested directly.
2. **Manual-only coverage on combined filters (`TC-03`) and multi-category `OR` filters (`TC-06`):** Because these interactions are not automated in [GitHub Actions CI](https://github.com/MissMercyKN/qa-bootcamp-capstone-mercy/actions), future updates could break combined filter behavior if they are not rechecked before deploy.

---

## 4. What Would Change My Mind (to Hold)

I would change this recommendation to **Hold** immediately if any of the following happen:
1. Deployment checks show the live test environment was **not** running Release 2.4, and running the suite against the true Release 2.4 staging build reveals failures.
2. Combining a search keyword with category and price filters (`TC-03`) drops one of the active filters or displays wrong products.
3. Price range filtering excludes items priced directly on the minimum or maximum boundary, or UI prices and item counts disagree with `GET /products`.
4. Any search input triggers an `HTTP 500` error or takes longer than 2 seconds under normal load.