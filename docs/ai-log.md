# AI Usage Log — Toolshop Release 2.4 Capstone

I used Gemini as a study and review partner during the capstone while writing, running, and verifying all tests and live observations myself.

## How AI Was Used

- **Test plan and risk review (Day 18):** Checked my initial risk table, exclusions, and assumptions against the Product Owner's answers to make sure every scenario cited a valid source and avoided hard-coded product IDs.
- **Playwright locator and API assertion debugging (Day 19):** Compared role-based UI locator options and dynamic price-boundary lookup logic for `tests/search-api.spec.ts` and `tests/search-ui.spec.ts`, then ran every test locally and in GitHub Actions to verify real pass/fail behavior.
- **Handover and documentation editing (Day 20):** Reviewed `README.md`, `docs/test-plan.md`, and `docs/release-recommendation.md` for clarity, structure, and alignment with the release criteria before running a fresh-clone verification.

## What Was Verified Independently

- Executed all automated Playwright UI and API tests locally and in GitHub Actions CI.
- Performed all manual checks (`TC-03`, `TC-04`, `TC-06`, `TC-08`, `TC-09`) directly against `https://practicesoftwaretesting.com` and `https://api.practicesoftwaretesting.com`.
- Confirmed repository visibility, commit history, and green CI runs before final submission.