# QA report — Awadh Hospital Pharmacy public record

Release gate checked against the **live production site** on 30 December 2026, after GitHub Pages reported `built`.

| Field | Value |
| --- | --- |
| Release / commit | `3545481` on `main` (mirrored to `gh-pages`) |
| Tested URL | https://subham460.github.io/design6/ |
| Tester / date | Automated suites + manual visual review / 30 December 2026 |
| QR decoded string | `https://subham460.github.io/design6/` (from live PNG, both live poster previews, rendered `/poster/`, both PDFs and the live PDFs rendered at 150 dpi) |
| Known deviations (with reason) | See README "Known deviations and notes": no `assets/js/data.js` (pre-rendered from `content/data.mjs` and cross-checked); Latin digits on Hindi pages for unambiguous dates/prices; header nav collapses below 1128px; literal 2026 order date and copyright strings in copy. |

## Automated evidence

| Suite | Result |
| --- | --- |
| `npm run test:e2e` (Playwright, local server) | 5,295 checks passed — 6 pages × 10 widths, first-viewport licence block, interactions, anchors, print media |
| `npm run test:assets` (zxing-cpp, Pillow, PyMuPDF) | 252 checks passed — QR PNG, both poster previews and both PDFs decode to the canonical URL; PDFs are 1 page A4; no third-party runtime assets |
| `npm run test:a11y` (axe-core) | 0 violations across 12 scans (6 pages × 1440 and 390) |
| Production check (Playwright + fetch against live URL) | 146 checks passed — 6 pages × 1440/390: 200, no overflow, no console/page errors, no failed or third-party requests, no broken images, no old/agency wording; all live pages, PDFs, QR, previews, fonts and CSS return 200; stale URLs return 404 |
| GitHub Pages API | `{"status":"built","source":{"branch":"gh-pages","path":"/"}}` |
| Branch sync | `main` and `gh-pages` at the same commit |

Manual review: 1440×900 and 390×844 screenshots of the record (EN + HI), poster pages, order pages, live English/Hindi mobile first viewports, live poster, printed order PDF (3 A4 pages, EN and HI) and both poster PDFs at 150 dpi. Screenshots and generated PDFs are reproducible with the commands in README.

# Acceptance checklist

Release gate for any redesign. Tick every box against the **production URL** before calling the site done. Copy this file into the new repo's issue or PR description and link evidence (screenshots, test logs, decoded QR string).

Test viewports used in v1: `1440×900`, `1280×900`, `1024×768`, `820×900`, `768×900`, `600×900`, `390×844`, `360×800`, `320×700`.

---

## A. Public access and scope (R1)

- [x] Production URL loads the public record in a private window with no login, OTP, prompt or app install.
- [x] No marketing/agency landing page, sales copy or enquiry form sits in front of the record. Root URL leads to the record (redirect is acceptable).
- [x] No patient data, cookies, analytics or third-party tracking scripts are present.
- [x] Viewing the record does not require network calls to third-party domains (fonts/assets self-hosted or same-origin).

## B. Licence details above the fold (R2)

- [x] Pharmacy name exactly matches the name on the licence in use.
- [x] Licence holder's name is visible.
- [x] Every applicable licence number is visible in full and labelled (demo: Forms 20, 21, 20F).
- [x] Full licensed premises address (unit, building, area, city, state, PIN) is visible.
- [x] On a 390 × 844 viewport, all four items are inside the first viewport without scrolling.
- [x] On a 1440 × 900 viewport, all four items are inside the first viewport without scrolling.
- [x] Licence details are not behind a tab, modal, accordion or "show more".

## C. Pharmacists (R3)

- [x] Every appointed pharmacist is listed (demo: 2).
- [x] Each entry shows name, role, full State Pharmacy Council registration number and photograph.
- [x] Photos have appropriate alt text and are not distorted.
- [x] Photos use only consented images; consent dates are recorded.
- [x] Pharmacist block is readable on mobile without horizontal scrolling.

## D. Weekly stock (R4, R5)

- [x] Last-updated date is visible, with day + date.
- [x] Next-refresh date (or explicit weekly cadence) is visible.
- [x] Every item shows a text status: In stock / Low stock / Out of stock (not colour alone).
- [x] Status counts match the data (demo: 28 items = 20 in, 6 low, 2 out).
- [x] The phrase **"indicative — please call to confirm"** (or equivalent) appears next to the list with a phone number.
- [x] Search and status filters work when present; result counts update; empty state is clear; clearing restores the full list.
- [x] Demo stock data is labelled demonstration/sample data.
- [x] All 28 demo rows have a visible status when JS is enabled; full list is shown before any search.

## E. Hospital price list (R6)

- [x] The five columns use the required labels: **Manufacturer name**, **Brand name**, **Generic drug name**, **PTR: Price to Retail (Hospital)**, **PTC: Price to Consumer**.
- [x] The PTR and PTC definitions from the order appear on the page.
- [x] Effective date is visible.
- [x] Demo price list has 20 rows and matches `assets/js/data.js`.
- [x] Prices show in INR with 2 decimals and Indian grouping.
- [x] At 390px the table restacks legibly; each value's label is present **in the DOM** (not only a CSS `::before`).
- [x] Table has a caption (can be visually hidden), column headers use `<th scope="col">`, and any horizontal scroll region is keyboard-focusable and labelled.
- [x] Demo price data is labelled fictional sample data and not an offer.

## F. Counter URL, QR and poster (R7)

- [x] Poster prints on **one A4 portrait page** at 100% with no clipped content.
- [x] Screen toolbar and site chrome are excluded from print (`@media print`).
- [x] Poster shows the full URL, QR code, pharmacy name, all licence numbers, full address, corrections phone and "what you can check" list.
- [x] QR code in the live SVG/PNG decodes to the canonical production record URL (zxing-cpp or phone camera).
- [x] QR code in the rendered poster page decodes to the same URL.
- [x] QR code in the prebuilt PDF (render at 150 dpi) decodes to the same URL.
- [x] Poster PDF is 1 page with A4 media box (~595 × 842 pt).
- [x] Printed poster footer/legal line is legible (not light grey on dark).
- [x] Poster preview image exists and matches the current poster.

## G. Corrections and updates (R5, R8)

- [x] Corrections phone number is visible on the record page, poster and footer, as a `tel:` link.
- [x] Corrections hours are shown.
- [x] Copy explains the number can be used to report wrong details or confirm stock before travelling.
- [x] Placeholder demo number is labelled as placeholder and documented in README.
- [x] Dates on page match the data source; no future or stale date is hard-coded outside the data file.

## H. Demo integrity (R9)

- [x] Demo record carries a visible "Demonstration record / sample data" label near the top and in the footer.
- [x] Fictional pharmacy disclosure is present (not a real pharmacy record).
- [x] Stock photos are labelled illustrative in the page or README.
- [x] Placeholder contacts listed in README.
- [x] Order page (if present) labels itself a reference transcript, says the signed original prevails, and disclaims government affiliation.

## I. Hindi language support (R10)

- [x] A visible, keyboard-accessible language switcher exists on every page and shows the active language.
- [x] Switching to Hindi keeps the visitor on the equivalent page/section; both languages are shareable/bookmarkable; no browser-language trap prevents reaching English.
- [x] All P0 content is present in Hindi: licence/identity labels, pharmacist headings/roles/labels, stock headings/dates/statuses/indicative notice, price-list headings + all five column labels + PTR/PTC definitions, corrections block, demo disclaimers.
- [x] Hindi page `<title>`/meta description are localized; `lang="hi"` is set on Hindi content and `lang="en-IN"` on English content.
- [x] Official identifiers (pharmacy name/address, licence numbers, pharmacist names/registration numbers, manufacturer/brand/generic names, URLs, phone) remain as printed and are not mistranslated or replaced by transliterations.
- [x] Hindi uses a self-hosted Devanagari-capable font; no tofu/missing glyphs; conjuncts, matras, ₹ and digits render in current Chrome/Firefox and Android/iOS mobile.
- [x] No third-party font/CDN request is introduced for Hindi.
- [x] Hindi dates, prices and units are localized consistently (Hindi month names or unambiguous numeric dates; INR 2 decimals; consistent digits).
- [x] Hindi layout has no overflow, clipping or overlap at 320–1440px; Devanagari line-height is sufficient in header, nav, cards, tables/cards, buttons, footer.
- [x] A Hindi (or bilingual) counter poster is available; QR, URL, licence numbers and phone are identical; every poster variant/PDF is 1 page A4 and its QR decodes to the live record.
- [x] Order page (if retained): order wording is still verbatim English; surrounding labels/notes are available in Hindi; any Hindi summary is clearly labelled and not presented as an official translation.
- [x] Automated check/proof exists that Hindi pages contain the required P0 strings and stock/price counts (e.g. Playwright assertions in both languages).

## J. Engineering and quality gates

- [x] No horizontal overflow at any test viewport (`scrollWidth ≤ clientWidth + 1`).
- [x] No console errors or unhandled page errors on any page.
- [x] No failed network requests; no broken images after scrolling lazy images into view.
- [x] Every internal link, anchor, asset, QR, PDF and font URL returns 200 on production; old deleted asset URLs return 404 (no stale references).
- [x] One `<h1>` per page; heading order is sensible; landmarks (`header`, `nav`, `main`, `footer`) present; skip link works.
- [x] Mobile menu opens, closes on Escape and link click, restores `aria-expanded`; no overlap with header at 961px and above.
- [x] Keyboard focus is visible; interactive controls have accessible names.
- [x] Google Lighthouse/axe: no serious/critical issues. If white-on-Ember buttons are kept deliberately at 3.14:1, it is documented in README; secondary text meets 4.5:1.
- [x] `prefers-reduced-motion` disables reveal/animation.
- [x] Print stylesheet for order transcript produces clean A4 pages with hidden site chrome and no clipped badge artifacts.
- [x] QR destination matches the canonical live URL; `README.md` states how to regenerate QR, preview and PDF if the URL changes or the site moves.
- [x] Deployment source (`main` and mirror branch if used) are in sync; production build status is `built` and all pages verified live.

## Sign-off

| Field | Value |
|-------|-------|
| Release / commit | |
| Tested URL | |
| Tester / date | |
| QR decoded string | |
| Known deviations (with reason) | |

---

## Sign-off

| Field | Value |
|-------|-------|
| Release / commit | `3545481` (plus this QA report commit), `main` = `gh-pages` |
| Tested URL | https://subham460.github.io/design6/ |
| Tester / date | Automated test suites + visual review / 30 December 2026 |
| QR decoded string | `https://subham460.github.io/design6/` |
| Known deviations (with reason) | See README → "Known deviations and notes" |
