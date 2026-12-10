# Defect Report: Toolshop Release 2.4 — Product Search, Filter, and Sort

**Date:** 10 December 2026  
**Site Tested:** `https://practicesoftwaretesting.com` and `https://api.practicesoftwaretesting.com`  
**Defects Found:** 0

---

## Confidence & Coverage Summary

No product defects were found during automated and manual testing of Toolshop Release 2.4. I have **moderate-to-high confidence** in the core search, filtering, and sorting flows because our highest-risk scenarios (`TC-01` case-insensitive and partial-word search in both UI and API, `TC-02` leading/trailing space trimming, plain-text special characters, and empty/no-match handling, `TC-05` inclusive price range boundaries using dynamic product prices, and `TC-07` ascending price sorting in the UI) all pass reliably in a fresh clone and in GitHub Actions CI, alongside manual verification of combined search + category + price filters (`TC-03`), multi-category `OR` filtering (`TC-06`), out-of-stock badges (`TC-08`), and sub-2-second response times (`TC-09`). However, confidence is bounded by what we did **not** cover: mobile viewports, screen-reader accessibility, maximum search input length, and other browsers such as Firefox and Safari (all marked *"Not decided"* or out of scope for this release), as well as full automated pagination comparisons across every page of the catalogue and verification of whether the shared live website exactly matches Release 2.4.