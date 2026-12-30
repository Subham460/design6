# Awadh Hospital Pharmacy — Public Record

A bilingual (English + हिंदी) public-record website for **Awadh Hospital Pharmacy**, built to satisfy the UP FDA public-disclosure requirements (R1–R10) for retail and hospital pharmacies.

> **Demonstration record.** The pharmacy, licence numbers, licence holder, pharmacists, stock, prices, phone number, WhatsApp number and email on this site are **fictional sample data** for design review. It is not a government publication and is not affiliated with the UP FDA. Replace the values in `content/data.mjs` with the pharmacy's verified record before going live.

**Live site:** https://subham460.github.io/design6/

| Page | English | हिंदी |
| --- | --- | --- |
| Public record | https://subham460.github.io/design6/ | https://subham460.github.io/design6/hi/ |
| Counter poster (A4, print-ready) | https://subham460.github.io/design6/poster/ | https://subham460.github.io/design6/hi/poster/ |
| Order reference transcript | https://subham460.github.io/design6/order/ | https://subham460.github.io/design6/hi/order/ |
| Poster PDF | [`assets/downloads/awadh-counter-poster-a4.pdf`](assets/downloads/awadh-counter-poster-a4.pdf) | [`assets/downloads/awadh-counter-poster-a4-hi.pdf`](assets/downloads/awadh-counter-poster-a4-hi.pdf) |
| Poster preview (WebP) | [`assets/img/poster-preview.webp`](assets/img/poster-preview.webp) | [`assets/img/poster-preview-hi.webp`](assets/img/poster-preview-hi.webp) |

The root `/` serves the English record directly — there is no landing page, login, cookie banner or enquiry form in front of it. The Hindi record is at `/hi/`; every page carries a language switcher that keeps the visitor on the same page and `#anchor`.

## What is on the record

- **Identity above the fold (R2):** pharmacy name, licence holder, all three licence numbers (Form 20, Form 21, Form 20F) and the full licensed premises — visible in the first viewport at 1440×900 and 390×844, with no click or reveal needed, in both languages.
- **Pharmacists (R3):** two appointed pharmacists with name, role, full State Pharmacy Council registration number, photograph, alt text, consent date and an "illustrative stock photo" label.
- **Weekly stock (R4/R5):** 28 medicines, 20 in stock, 6 low stock, 2 out of stock, with last-updated date (Monday 28 December 2026) and next refresh (Monday 4 January 2027). Text statuses (not colour alone), the "Indicative — please call to confirm" notice with the phone number, search, status filters with counts, result count, empty state and reset. Fully readable with JavaScript disabled.
- **Hospital price list (R6):** 20 fictional rows with the required column labels — **Manufacturer name**, **Brand name**, **Generic drug name**, **PTR: Price to Retail (Hospital)**, **PTC: Price to Consumer** — PTR/PTC definitions, effective date, INR prices with two decimals and Indian grouping (`₹18.40`, `₹1,23,456.00`). At narrow widths the table restacks into labelled cards; every label is a real DOM node, not CSS `::before`. Every table has a caption and `<th scope="col">` headers.
- **Counter poster, QR and URL (R7):** A4 portrait, one page, full URL, QR code, pharmacy name, all licence numbers, full address, corrections number and a "what you can check" list. English and Hindi versions, each with its own one-page PDF and preview image.
- **Corrections and updates (R5/R8):** placeholder corrections line **+91 90000 00000** (`tel:+919000000000`) on the record, the poster and the footer, with hours (Monday–Saturday, 9:00 am – 6:00 pm), a WhatsApp link, email and an explanation of when to call. Plain-language "how this page is kept up to date" section.
- **Demo integrity (R9):** "Demonstration record · Sample data" banner at the top of every page and a disclosure in the footer; "Sample data" tag on the licence and stock panels; "fictional sample" disclaimers on the stock and price panels and the poster legal strip.
- **Hindi (R10):** complete Hindi record, poster and order-page chrome; `lang="hi"` / `lang="en-IN"`, localised titles and meta descriptions, Hindi dates, units, statuses and PTR/PTC definitions, self-hosted Noto Sans Devanagari. Official identifiers (pharmacy name and address, licence numbers, pharmacist names and registration numbers, manufacturer/brand/generic names, URLs, phone) stay in their official Latin form, as the order requires.

## Design system

Warm, Headspace-inspired system:

- Canvas `#f9f4f2`, warm charcoal ink `#2d2c2b`, primary blue `#0061ef` (one saturated CTA colour), dark pill `#2d2c2b` with a 3px offset shadow, saffron `#ffce00`, pink `#ffa1cc`, aqua `#00a4ff`, grass `#02873e`, ultraviolet `#3b197f`.
- Primary pills: 32px radius, 48px minimum height. Secondary pills: 800px radius. Cards: 24px outer radius, 16px inner radius. No box shadows except the dark call pill.
- **Inter** (variable, self-hosted) as the Apercu substitute; **Noto Sans Devanagari** (variable, self-hosted) for Hindi, including a Latin subset so mixed strings stay consistent. Font licences are in `assets/fonts/`.
- Mascot orbs are inline SVG characters (saffron, pink, aqua, grass, ultraviolet). The saturated blue surface is used once per record page (the order band); the saffron tile is the corrections block.
- Motion is limited to a slow orb bob and is switched off under `prefers-reduced-motion: reduce`.

## Stack and repository layout

Plain static HTML, CSS and progressive-enhancement JavaScript. No framework, no backend, no cookies, no analytics, no third-party runtime requests. A small Node build turns one data source into every page.

```
content/data.mjs            single source of truth: site, pharmacy, contacts, dates, pharmacists, 28 stock rows, 20 price rows
content/copy.mjs            all English + Hindi strings (record, poster, order)
content/order-transcript.md frozen wording of the UP FDA order (rendered read-only)
scripts/helpers.mjs         formatting (dates, INR), icons, orbs, markdown → HTML
scripts/templates.mjs       shared <head>, announcement, header, footer, route helpers
scripts/build.mjs           renders index.html, hi/, poster/, hi/poster/, order/, hi/order/, 404.html
scripts/generate-qr.mjs     QR SVG + PNG from site.canonicalRecordUrl
scripts/build-posters.mjs   Chromium print-to-PDF + preview screenshots → WebP
scripts/serve.mjs           tiny local static server for QA and poster builds
assets/css/                 base.css, record.css, record-sections.css, pages.css, poster.css
assets/js/app.js            menu, stock/price search + filters, print buttons, poster screen scaling
assets/fonts/, assets/img/  self-hosted fonts, portraits, QR, previews, favicon
assets/downloads/           generated A4 poster PDFs
tests/                      e2e.mjs (Playwright), test_assets.py (zxing-cpp + PyMuPDF), a11y.mjs (axe-core)
```

Pages are pre-rendered: every stock row, price row, licence number and pharmacist is in the HTML. JavaScript only adds the mobile menu, search/filter/empty-state behaviour and print buttons.

## Local development

Requires Node 20+ (tested on Node 22), Python 3 with Pillow and PyMuPDF (`pymupdf`), and `zxing-cpp` for the test suite.

```bash
npm install                         # qrcode, playwright, @axe-core/playwright, markdown-it
npx playwright install chromium     # browser for poster PDFs and tests
pip install pillow pymupdf zxing-cpp

npm run build                       # QR → HTML → poster PDFs + previews
npm run serve                       # http://127.0.0.1:4173/
npm test                            # build + e2e + assets/QR/PDF + axe accessibility
```

Individual steps: `npm run qr`, `npm run build:html`, `npm run poster`, `npm run test:e2e`, `npm run test:assets`, `npm run test:a11y`.

## Changing content, dates, prices or the URL

Everything lives in `content/data.mjs` and `content/copy.mjs`:

- **Pharmacy, holder, address, licence numbers, phone, WhatsApp, email, hours** → `pharmacy` and `contact`.
- **Dates** → `dates` (`stockUpdated`, `stockNextRefresh`, `priceEffective`, `priceReviewed`, `posterVersion`, ISO `YYYY-MM-DD`). The record, poster, PDFs and previews all read these; English and Hindi dates are generated from them.
- **Pharmacists** → `pharmacists` (photo path, alt text, registration, consent date).
- **Stock and prices** → `stock` (status `in` / `low` / `out`) and `prices` (INR per pack). Counts update automatically.
- **Site origin / base path / canonical URL** → `site`. The QR, all posters, PDFs and previews derive from `site.canonicalRecordUrl`.

**If the URL or site location changes**

1. Edit `site.origin`, `site.basePath` and `site.canonicalRecordUrl` in `content/data.mjs` (the canonical URL must end with `/`).
2. Run `npm run build` (or `npm run qr && npm run build:html && npm run poster`).
3. Commit the regenerated `assets/img/qr-pharmacy.{svg,png}`, `assets/img/poster-preview*.webp` and `assets/downloads/*.pdf` together with the HTML.

**Checklist before replacing demo data with a real pharmacy**

- [ ] Confirm every licence number and the premises address against the licence certificate in use.
- [ ] Replace the placeholder phone `+91 90000 00000`, `tel:+919000000000`, WhatsApp number and `records@awadhpharmacy.in`; the demo number is a placeholder and is labelled as one on the page.
- [ ] Use only consented pharmacist photographs; update `photo`, `photoAlt` and `consentDate`, and remove the "illustrative" note only when real, consented photos and the pharmacist's designation are verified. The current images are Unsplash stock placeholders (sources recorded in `content/data.mjs`), labelled illustrative on the page.
- [ ] Replace the fictional manufacturers, brands and generic names, and the fictional stock names.
- [ ] Remove or reword the "Demonstration record" banner/footer notice (`content/copy.mjs`) and re-run `npm run build`.
- [ ] Confirm the total-page count of the record's price list, stock counts and dates; update the "all 28 medicines" / "all 20 rows" empty-state wording if counts change.
- [ ] Re-run `npm test` and re-verify the QR decodes live.

## Order reference page

`/order/` and `/hi/order/` reproduce `content/order-transcript.md` verbatim (only headings are demoted and tables wrapped in a scroll region for the web; `#dpco-25` anchors the DPCO paragraph 25 quote). The page labels itself a convenience transcript, says the signed original prevails, and disclaims government affiliation. On the Hindi page the chrome and the mapping notes are Hindi, the transcript itself remains in English inside `lang="en"`, and a short Hindi summary is clearly marked as informal and not an official translation.

Printing `/order/` (button or browser print) produces clean A4 pages: site chrome, hero, disclaimer and mapping are hidden, a print header is shown, and tables/callouts avoid page breaks. Verified at 3 A4 pages in both languages.

## Placeholder and demo data

| Item | Demo value | Status |
| --- | --- | --- |
| Pharmacy, licence holder, premises, licences | Awadh Hospital Pharmacy / Smt. Meera Srivastava / Gomti Nagar, Lucknow / `LKO/20/2026/01847`, `LKO/21/2026/01848`, `LKO/20F/2026/01849` | Fictional |
| Pharmacists | Dr. Ananya Tripathi (`UP/SPC/2014/04821`), Rohan Srivastava (`UP/SPC/2018/11276`) | Fictional names and registrations |
| Pharmacist photos | Unsplash stock portraits, converted to WebP | Licensed placeholders, labelled illustrative on the page |
| Corrections phone / WhatsApp | `+91 90000 00000` / `wa.me/919000000000` | Placeholder, labelled on the page |
| Email | `records@awadhpharmacy.in` | Placeholder |
| Stock | 28 medicines, 20 in / 6 low / 2 out | Fictional sample, labelled |
| Price list | 20 rows | Fictional sample, labelled; not an offer |
| Order transcript | `content/order-transcript.md` | Supplied source wording, reproduced verbatim |

## Accessibility and QA

`npm test` runs three suites against a local HTTP server; the same e2e and asset checks are repeated against the live URL after deployment.

- **`tests/e2e.mjs`** — 5,295 checks. All six pages at 1440, 1280, 1024, 961, 820, 768, 600, 390, 360 and 320px: no horizontal overflow, no console/page errors, no failed requests, no third-party requests, exactly one `<h1>`, no header-child overlap, no broken images (lazy images forced eager first), stock/price/pharmacist counts and statuses, price row labels and values, caption and `<th scope="col">`, first-viewport licence block at 1440×900 and 390×844 in both languages, poster sheet overflow, order transcript presence. Interactions: mobile menu (open, Escape, link click, focus return) at 390/820/1024; stock search/filter/empty/reset and combined filters; price search/empty/reset; language switcher keeping page and anchor; deep link `#dpco-25` clearing the sticky header; print buttons calling `window.print`; anchor and asset integrity for every internal link; stale URLs returning 404; poster/order print media rules; Inter and Noto Sans Devanagari loading.
- **`tests/test_assets.py`** — 252 checks. QR decoding with `zxing-cpp`: `qr-pharmacy.png`, both poster previews and both PDFs rendered at 150 dpi all decode to `https://subham460.github.io/design6/`. PDFs: exactly 1 page, A4 media box ≈ 595 × 842 pt, required poster text present, legal footer near the page bottom, no text block outside the page. Preview images: WebP, 1000 × 1414. No third-party `href`/`src`/CSS `url()`; every referenced asset exists; fonts and licences present; portraits are real 640 × 800 WebP files; data counts sane.
- **`tests/a11y.mjs`** — axe-core (WCAG 2 A/AA, WCAG 2.1 A/AA and best-practice) on all six pages at 1440 and 390 widths with reduced motion: **0 violations** across 12 scans.

Manual checks done at 1440×900 and 390×844: hero/licence fold, pharmacist cards, stock and price tables on desktop, restacked mobile cards with visible labels, poster preview, corrections tile, footer, order page (EN and HI), printed order PDF, and the two poster PDFs.

**Known deviations and notes**

- **No `assets/js/data.js`.** The brief's checklist mentions the demo price list matching `assets/js/data.js`; this build has no client-side data file. The price list is pre-rendered from `content/data.mjs` and the tests cross-check the rendered values against that source. Nothing is fetched at runtime.
- **No white-on-saturated-button contrast exception.** White `#ffffff` on primary blue `#0061ef` measures 5.2:1, so the v1 Ember exception does not apply. All axe checks pass without exceptions.
- **Hindi digits.** Hindi pages use Latin digits (`28`, `9:00`, `₹18.40`) consistently across dates, times and prices, with Hindi month names and units. This keeps licence numbers, dates and INR amounts unambiguous and consistent with the order's identifiers.
- **Order date and copyright year** ("01 October 2026", "© 2026") are literal strings in `content/copy.mjs` because they refer to the frozen order and the site's publication year, not to the data-snapshot dates in `content/data.mjs`.
- **Order transcript size.** The printed order runs to 3 A4 pages (one page of the source is mostly reference list); nothing is clipped and the print header repeats once at the top.
- **Mobile header.** The primary nav collapses into the menu button below 1128px (wider than the 960px boundary called out in the v1 notes) so that all seven nav items plus the language switcher and call button fit without crowding at 1024px and 961px.

## Deployment

The site is deployed to GitHub Pages from the `main` branch of `Subham460/design6` and mirrored to `gh-pages` so Pages builds either way (the token may lack Pages-admin scope; pushing `gh-pages` auto-enables Pages).

```bash
git init -b main
git add -A && git commit -m "Bilingual public record for Awadh Hospital Pharmacy"
gh repo create Subham460/design6 --public --source=. --remote=origin --push
git push origin main:gh-pages
gh api repos/Subham460/design6/pages --jq '{status, source}'
```

Canonical URL: `https://subham460.github.io/design6/`. `.nojekyll` is present so `assets/` paths are served as-is.

## Credits

- Fonts: [Inter](https://rsms.me/inter/) and [Noto Sans Devanagari](https://fonts.google.com/noto/specimen/Noto+Sans+Devanagari), SIL Open Font License (see `assets/fonts/`).
- Placeholder portraits: Unsplash (photo URLs are recorded beside each pharmacist in `content/data.mjs`); downloaded, cropped to 4:5 and converted to WebP.
- Order wording: transcript supplied by the project owner, reproduced verbatim.
