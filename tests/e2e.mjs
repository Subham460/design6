// End-to-end browser checks: layout widths, overflow, header overlap, content,
// first-viewport licence block, interactions, anchors, third-party requests.
// Run: npm run test:e2e   (build first)
import { chromium } from 'playwright';
import { createStaticServer, listen } from '../scripts/serve.mjs';
import { stock, stockCounts, prices, pharmacists, pharmacy, contact, site, dates } from '../content/data.mjs';
import { copy } from '../content/copy.mjs';

const PORT = 4188;
const BASE = `http://127.0.0.1:${PORT}`;
const WIDTHS = [1440, 1280, 1024, 961, 820, 768, 600, 390, 360, 320];

const PAGES = [
  { key: 'record-en', lang: 'en', kind: 'record', path: '/' },
  { key: 'record-hi', lang: 'hi', kind: 'record', path: '/hi/' },
  { key: 'poster-en', lang: 'en', kind: 'poster', path: '/poster/' },
  { key: 'poster-hi', lang: 'hi', kind: 'poster', path: '/hi/poster/' },
  { key: 'order-en', lang: 'en', kind: 'order', path: '/order/' },
  { key: 'order-hi', lang: 'hi', kind: 'order', path: '/hi/order/' },
];

const failures = [];
let checks = 0;
function check(condition, message) {
  checks += 1;
  if (!condition) failures.push(message);
}
const fmt = (v) => JSON.stringify(v);

const server = createStaticServer();
await listen(server, PORT);
const browser = await chromium.launch();

try {
  /* ---------------- 1. Every page at every width ---------------- */
  for (const spec of PAGES) {
    for (const width of WIDTHS) {
      const height = width <= 390 ? 844 : width <= 768 ? 900 : 900;
      const context = await browser.newContext({
        viewport: { width, height },
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const consoleErrors = [];
      const pageErrors = [];
      const failedRequests = [];
      const thirdParty = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => pageErrors.push(err.message));
      page.on('requestfailed', (req) => failedRequests.push(`${req.url()} (${req.failure()?.errorText})`));
      page.on('response', (res) => {
        if (res.status() >= 400) failedRequests.push(`${res.url()} → ${res.status()}`);
      });
      page.on('request', (req) => {
        const url = req.url();
        if (!url.startsWith(BASE) && !url.startsWith('data:')) thirdParty.push(url);
      });

      const response = await page.goto(`${BASE}${spec.path}`, { waitUntil: 'networkidle' });
      const tag = `${spec.key}@${width}`;
      check(response && response.status() === 200, `${tag}: expected HTTP 200, got ${response?.status()}`);

      await page.evaluate(async () => {
        document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
          img.loading = 'eager';
        });
        await Promise.all(
          Array.from(document.images).map((img) =>
            img.complete ? Promise.resolve() : new Promise((resolve) => { img.onload = img.onerror = resolve; }),
          ),
        );
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
      });
      await page.waitForTimeout(120);

      // Layout: no horizontal overflow.
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        h1Count: document.querySelectorAll('h1').length,
        lang: document.documentElement.lang,
        title: document.title,
      }));
      check(metrics.scrollWidth <= metrics.clientWidth + 1, `${tag}: horizontal overflow ${metrics.scrollWidth} > ${metrics.clientWidth}`);
      check(metrics.h1Count === 1, `${tag}: expected exactly one <h1>, found ${metrics.h1Count}`);
      check(metrics.lang === copy[spec.lang].langTag, `${tag}: html lang is ${fmt(metrics.lang)}`);
      check(metrics.title === copy[spec.lang].pages[spec.kind === 'record' ? 'record' : spec.kind].title, `${tag}: unexpected <title> ${fmt(metrics.title)}`);

      // Header children must not overlap (v1 bug at 961px).
      const headerOverlap = await page.evaluate(() => {
        const host = document.querySelector('.header__inner') || document.querySelector('.poster-toolbar__inner');
        if (!host) return [];
        const kids = Array.from(host.children).filter((el) => {
          const style = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return style.display !== 'none' && style.visibility !== 'hidden' && r.width > 0 && r.height > 0;
        });
        const issues = [];
        for (let i = 0; i < kids.length; i += 1) {
          for (let j = i + 1; j < kids.length; j += 1) {
            const a = kids[i].getBoundingClientRect();
            const b = kids[j].getBoundingClientRect();
            const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            // The open nav is absolutely positioned and intentionally overlays nothing; only flag real intersections.
            if (overlapX > 1 && overlapY > 1) {
              issues.push(`${kids[i].className} ∩ ${kids[j].className} (${Math.round(overlapX)}×${Math.round(overlapY)})`);
            }
          }
        }
        return issues;
      });
      check(headerOverlap.length === 0, `${tag}: header child overlap: ${headerOverlap.join(', ')}`);

      // Broken images.
      const images = await page.evaluate(() =>
        Array.from(document.images).map((img) => ({ src: img.getAttribute('src'), ok: img.complete && img.naturalWidth > 0 })),
      );
      images.forEach((img) => check(img.ok, `${tag}: broken image ${img.src}`));

      check(consoleErrors.length === 0, `${tag}: console errors: ${consoleErrors.join(' | ')}`);
      check(pageErrors.length === 0, `${tag}: page errors: ${pageErrors.join(' | ')}`);
      check(failedRequests.length === 0, `${tag}: failed requests: ${failedRequests.join(' | ')}`);
      check(thirdParty.length === 0, `${tag}: third-party requests: ${thirdParty.join(' | ')}`);

      // Content nodes.
      if (spec.kind === 'record') {
        const data = await page.evaluate(() => {
          const visible = (el) => {
            if (el.hidden) return false;
            const style = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return style.display !== 'none' && style.visibility !== 'hidden' && r.width > 0 && r.height > 0;
          };
          const rows = Array.from(document.querySelectorAll('[data-stock-row]'));
          const priceRows = Array.from(document.querySelectorAll('[data-price-row]'));
          return {
            stockTotal: rows.length,
            stockVisible: rows.filter(visible).length,
            status: rows.reduce((acc, row) => {
              acc[row.dataset.status] = (acc[row.dataset.status] || 0) + 1;
              return acc;
            }, {}),
            stockStatusTexts: rows.map((row) => row.querySelector('.status-badge')?.textContent.trim()),
            priceTotal: priceRows.length,
            priceVisible: priceRows.filter(visible).length,
            pharmacists: document.querySelectorAll('.pharmacist-card').length,
            pharmacistImages: Array.from(document.querySelectorAll('.pharmacist-card img')).map((i) => ({
              alt: i.alt,
              ratio: i.naturalWidth / i.naturalHeight,
              cssRatio: i.getBoundingClientRect().width / i.getBoundingClientRect().height,
            })),
            captions: Array.from(document.querySelectorAll('table')).map((t) => t.querySelector('caption')?.textContent.trim() || ''),
            scopedHeaders: Array.from(document.querySelectorAll('table thead th')).every((th) => th.getAttribute('scope') === 'col'),
            thCount: document.querySelectorAll('table thead th').length,
            priceHeaders: Array.from(document.querySelectorAll('#price-table thead th')).map((th) => th.textContent.trim()),
            priceCells: Array.from(document.querySelectorAll('#price-table tbody tr')).slice(0, 2).map((tr) =>
              Array.from(tr.querySelectorAll('td')).map((td) => ({
                label: td.querySelector('.cell-label')?.textContent.trim() || '',
                value: td.querySelector('.cell-value')?.textContent.trim() || '',
              })),
            ),
            stockCells: Array.from(document.querySelectorAll('#stock-table tbody tr')).slice(0, 1).map((tr) =>
              Array.from(tr.querySelectorAll('td')).map((td) => td.querySelector('.cell-label')?.textContent.trim() || ''),
            ),
            bodyText: document.body.innerText,
            textContent: document.body.textContent,
          };
        });

        const t = copy[spec.lang];
        check(data.stockTotal === 28 && data.stockVisible === 28, `${tag}: expected 28 visible stock rows, got ${data.stockVisible}/${data.stockTotal}`);
        check(data.stockVisible === stockCounts.all, `${tag}: stock counts mismatch`);
        check(data.status.in === 20 && data.status.low === 6 && data.status.out === 2, `${tag}: status distribution ${fmt(data.status)}`);
        const expectedStatuses = { in: t.stock.statuses.in, low: t.stock.statuses.low, out: t.stock.statuses.out };
        data.stockStatusTexts.forEach((text, i) => {
          check(text === expectedStatuses[stock[i].status], `${tag}: stock row ${i + 1} status text ${fmt(text)}`);
        });
        check(data.priceTotal === 20 && data.priceVisible === 20, `${tag}: expected 20 visible price rows, got ${data.priceVisible}/${data.priceTotal}`);
        check(data.pharmacists === 2, `${tag}: expected 2 pharmacist cards, got ${data.pharmacists}`);
        data.pharmacistImages.forEach((img, i) => {
          check(img.alt === pharmacists[i].photoAlt[spec.lang], `${tag}: pharmacist ${i + 1} alt text mismatch`);
          check(Math.abs(img.ratio - 0.8) < 0.02, `${tag}: pharmacist photo ${i + 1} natural aspect ratio ${img.ratio}`);
          check(Math.abs(img.cssRatio - img.ratio) < 0.03, `${tag}: pharmacist photo ${i + 1} distorted on screen (${img.cssRatio} vs ${img.ratio})`);
        });
        check(data.captions.every(Boolean), `${tag}: every table needs a caption`);
        check(data.scopedHeaders, `${tag}: every thead th needs scope="col"`);
        check(data.thCount === 9, `${tag}: expected 9 scoped column headers, got ${data.thCount}`);
        check(
          JSON.stringify(data.priceHeaders) ===
            JSON.stringify([t.prices.columns.manufacturer, t.prices.columns.brand, t.prices.columns.generic, t.prices.columns.ptr, t.prices.columns.ptc]),
          `${tag}: price column labels mismatch: ${fmt(data.priceHeaders)}`,
        );
        check(data.priceCells.every((row) => row.every((c) => c.label && c.value)), `${tag}: price cell labels/values missing`);
        check(JSON.stringify(data.priceCells[0].map((c) => c.value)) === JSON.stringify(['Arogya Labs Pvt. Ltd.', 'Arogya-P 650', 'Paracetamol 650 mg tablet', '₹18.40', '₹24.50']), `${tag}: first price row values ${fmt(data.priceCells[0])}`);
        check(data.stockCells[0].length === 4 && data.stockCells[0].every(Boolean), `${tag}: stock cell labels missing in DOM`);

        // Localised P0 strings.
        const p0 = [
          t.hero.eyebrow,
          t.identity.title,
          t.identity.holder,
          t.identity.licences,
          t.identity.premises,
          pharmacy.holder,
          pharmacy.premises,
          ...pharmacy.licences.map((l) => l.number),
          ...pharmacy.licences.map((l) => l.form),
          ...pharmacists.map((p) => p.name),
          ...pharmacists.map((p) => p.registration),
          t.pharmacists.roles.incharge,
          t.pharmacists.roles.hospital,
          t.pharmacists.regLabel,
          t.stock.title,
          t.stock.lastUpdated,
          t.stock.nextRefresh,
          t.stock.noticeTitle,
          t.stock.statuses.in,
          t.stock.statuses.low,
          t.stock.statuses.out,
          t.prices.title,
          t.prices.ptrTitle,
          t.prices.ptcTitle,
          t.prices.ptrDef,
          t.prices.ptcDef,
          t.prices.effective,
          ...Object.values(t.prices.columns),
          t.corrections.title,
          t.corrections.phoneLabel,
          t.corrections.hoursLabel,
          t.corrections.placeholderNote,
          t.footer.demoNotice,
          t.identity.demoTag,
          t.announcement.demo,
          contact.phoneDisplay,
          contact.hours[spec.lang],
          ...stock.map((s) => s.name),
          ...prices.flatMap((p) => [p.manufacturer, p.brand, p.generic]),
        ];
        p0.forEach((str) => {
          check(data.bodyText.includes(str), `${tag}: missing visible text ${fmt(str)}`);
        });
        check(/indicative — please call to confirm/i.test(data.bodyText) === (spec.lang === 'en'), `${tag}: indicative notice phrase check failed`);
        check(data.textContent.includes(contact.phoneHref.replace('tel:', '')) === false, `${tag}: raw tel value should not be visible text`);

        // First-viewport licence block (R2) and disclosures.
        if ((width === 1440 || width === 390) && height >= 844) {
          const fold = await page.evaluate(() => {
            const pick = (sel) => {
              const el = document.querySelector(sel);
              if (!el) return null;
              const r = el.getBoundingClientRect();
              return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
            };
            return {
              viewportH: window.innerHeight,
              h1: pick('#record-title'),
              holder: pick('.identity-holder'),
              licences: Array.from(document.querySelectorAll('.identity-licences li')).map((el) => {
                const r = el.getBoundingClientRect();
                return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
              }),
              premises: pick('.identity-row:last-child dd'),
              demo: pick('.announcement__demo'),
              demoVisible: !!document.querySelector('.announcement__demo')?.offsetParent,
            };
          });
          const all = [fold.h1, fold.holder, ...fold.licences, fold.premises].filter(Boolean);
          check(all.length === 6, `${tag}: licence block elements not found`);
          all.forEach((r, i) => {
            check(r.top >= 0 && r.bottom <= fold.viewportH, `${tag}: licence element ${i} bottom ${Math.round(r.bottom)} exceeds viewport ${fold.viewportH}`);
          });
          check(fold.demoVisible && fold.demo.bottom <= fold.viewportH, `${tag}: demo label not visible near top`);
          check(fold.h1.bottom <= fold.viewportH, `${tag}: h1 below fold`);
        }
      }

      if (spec.kind === 'poster') {
        const data = await page.evaluate(() => {
          const sheet = document.querySelector('#counter-poster');
          const text = sheet.innerText;
          return {
            text,
            images: Array.from(sheet.querySelectorAll('img')).map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })),
            toolbarVisible: getComputedStyle(document.querySelector('.poster-toolbar')).display !== 'none',
            overflow: { sh: sheet.scrollHeight, ch: sheet.clientHeight, sw: sheet.scrollWidth, cw: sheet.clientWidth },
          };
        });
        const sheet = copy[spec.lang].posterSheet;
        data.text = data.text.replace(/\s+/g, '');
        check(data.images.length === 1 && data.images[0].src.includes('qr-pharmacy.png') && data.images[0].ok, `${tag}: poster QR image missing/broken`);
        check(data.toolbarVisible, `${tag}: poster toolbar should be visible on screen`);
        [pharmacy.name, pharmacy.holder, pharmacy.premises, contact.phoneDisplay, site.canonicalRecordUrl, sheet.kicker, sheet.correctionsTitle, ...pharmacy.licences.map((l) => l.number), ...pharmacy.licences.map((l) => l.form), ...sheet.checks.map((c) => c.title)].forEach((str) => {
          check(data.text.includes(str.replace(/\s+/g, '')), `${tag}: poster missing text ${fmt(str)}`);
        });
        check(data.overflow.sh <= data.overflow.ch + 1 && data.overflow.sw <= data.overflow.cw + 1, `${tag}: poster content overflows A4 sheet ${fmt(data.overflow)}`);
      }

      if (spec.kind === 'order') {
        const data = await page.evaluate(() => ({
          panels: document.querySelectorAll('.order-transcript-panel').length,
          dpco: !!document.querySelector('#dpco-25'),
          text: document.body.innerText,
          transcript: document.querySelector('.order-transcript')?.innerText || '',
        }));
        const o = copy[spec.lang].pages.order;
        check(data.panels === 1 && data.dpco, `${tag}: order transcript panel or #dpco-25 anchor missing`);
        [o.title, o.disclaimerTitle, o.disclaimerText, o.mappingTitle, o.transcriptTitle, o.backToRecord].forEach((str) => {
          check(data.text.includes(str), `${tag}: order page missing ${fmt(str)}`);
        });
        ['It shall be mandatory for every pharmacy (Retail) to set up a public website', 'Every retailer and dealer shall display the price list', 'Office of the Commissioner, Food Safety and Drug Administration, Uttar Pradesh'].forEach((str) => {
          check(data.transcript.includes(str), `${tag}: order transcript missing verbatim snippet ${fmt(str)}`);
        });
      }

      await context.close();
    }
    console.log(`  ✓ ${spec.key}: ${WIDTHS.length} widths checked`);
  }

  /* ---------------- 2. Root route + cookies ---------------- */
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const res = await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    check(res.status() === 200 && new URL(page.url()).pathname === '/', 'root "/" should serve the record directly with 200');
    check((await page.locator('h1').innerText()).includes('Awadh Hospital Pharmacy'), 'root should show the record h1');
    check((await context.cookies()).length === 0, 'site must not set cookies');
    const storage = await page.evaluate(() => ({ ls: localStorage.length, ss: sessionStorage.length }));
    check(storage.ls === 0 && storage.ss === 0, 'site must not write local/session storage');
    await context.close();
    console.log('  ✓ root route, no cookies, no storage');
  }

  /* ---------------- 3. Mobile menu ---------------- */
  for (const width of [390, 820, 1024]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    const toggle = page.locator('[data-menu-toggle]');
    check(await toggle.isVisible(), `menu@${width}: toggle should be visible`);
    check((await toggle.getAttribute('aria-expanded')) === 'false', `menu@${width}: starts closed`);
    check(!(await page.locator('#primary-nav').isVisible()), `menu@${width}: nav starts hidden`);
    await toggle.click();
    check((await toggle.getAttribute('aria-expanded')) === 'true', `menu@${width}: opens`);
    check(await page.locator('#primary-nav').isVisible(), `menu@${width}: nav visible after opening`);
    await page.keyboard.press('Escape');
    check((await toggle.getAttribute('aria-expanded')) === 'false', `menu@${width}: Escape closes`);
    check(!(await page.locator('#primary-nav').isVisible()), `menu@${width}: nav hidden after Escape`);
    check(await page.evaluate(() => document.activeElement?.hasAttribute('data-menu-toggle')), `menu@${width}: focus returns to toggle`);
    await toggle.click();
    await page.locator('#primary-nav a').first().click();
    await page.waitForTimeout(150);
    check((await toggle.getAttribute('aria-expanded')) === 'false', `menu@${width}: link click closes`);
    check(!(await page.locator('#primary-nav').isVisible()), `menu@${width}: nav hidden after link click`);
    await context.close();
  }
  console.log('  ✓ mobile menu (open, Escape, link click) at 390/820/1024');

  /* ---------------- 4. Stock search, filters, empty state, reset ---------------- */
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    const visibleRows = () => page.locator('[data-stock-row]:visible').count();
    const countText = () => page.locator('#stock-count').innerText();
    const search = page.locator('[data-stock-search]');
    const empty = page.locator('[data-stock-empty]');

    check((await visibleRows()) === 28, 'stock: 28 rows visible initially');
    check(!(await empty.isVisible()), 'stock: empty state hidden initially');

    await search.fill('paracetamol');
    const expectedParacetamol = stock.filter((s) => `${s.name}`.toLowerCase().includes('paracetamol')).length;
    check((await visibleRows()) === expectedParacetamol, `stock: search "paracetamol" should show ${expectedParacetamol}, got ${await visibleRows()}`);
    check((await countText()).includes(String(expectedParacetamol)), `stock: result count should include ${expectedParacetamol}: ${await countText()}`);

    await search.fill('zzzz-no-such-medicine');
    check((await visibleRows()) === 0, 'stock: nonsense search hides all rows');
    check(await empty.isVisible(), 'stock: empty state visible for nonsense search');
    check((await countText()).startsWith('0 ') || (await countText()).includes(' 0 '), `stock: count should show 0: ${await countText()}`);

    await empty.locator('[data-stock-reset]').click();
    check((await search.inputValue()) === '', 'stock: empty-state reset clears search');
    check((await visibleRows()) === 28 && !(await empty.isVisible()), 'stock: empty-state reset restores all rows');

    for (const key of ['in', 'low', 'out']) {
      await page.locator(`[data-stock-filter="${key}"]`).click();
      check((await visibleRows()) === stockCounts[key], `stock: filter ${key} shows ${stockCounts[key]}, got ${await visibleRows()}`);
      check((await page.locator(`[data-stock-filter="${key}"]`).getAttribute('aria-pressed')) === 'true', `stock: filter ${key} pressed state`);
      check((await countText()).includes(`${stockCounts[key]} of 28`), `stock: filter ${key} count label ${await countText()}`);
      check((await empty.isVisible()) === (stockCounts[key] === 0), `stock: filter ${key} empty state`);
    }

    await page.locator('[data-stock-filter="all"]').click();
    await search.fill('insulin');
    await page.locator('[data-stock-filter="in"]').click();
    check((await visibleRows()) === 0 && (await empty.isVisible()), 'stock: combined search + filter can reach empty state');
    await page.locator('[data-stock-reset]:visible').first().click();
    check((await visibleRows()) === 28 && !(await empty.isVisible()), 'stock: reset after combined filter restores everything');
    check((await page.locator('[data-stock-filter="all"]').getAttribute('aria-pressed')) === 'true', 'stock: reset restores All filter');

    // Price search + reset.
    const priceSearch = page.locator('[data-price-search]');
    const priceVisible = () => page.locator('[data-price-row]:visible').count();
    const priceEmpty = page.locator('[data-price-empty]');
    check((await priceVisible()) === 20, 'price: 20 rows visible initially');
    await priceSearch.fill('sahyog');
    const expectedSahyog = prices.filter((p) => `${p.manufacturer} ${p.brand} ${p.generic}`.toLowerCase().includes('sahyog')).length;
    check((await priceVisible()) === expectedSahyog, `price: search "sahyog" should show ${expectedSahyog}, got ${await priceVisible()}`);
    await priceSearch.fill('zzzz');
    check((await priceVisible()) === 0 && (await priceEmpty.isVisible()), 'price: nonsense search shows empty state');
    await priceEmpty.locator('[data-price-reset]').click();
    check((await priceVisible()) === 20 && !(await priceEmpty.isVisible()), 'price: reset restores all 20 rows');

    // Price & stock data labels visible as real DOM nodes on mobile cards.
    const labelsVisible = await page.evaluate(() => {
      const labels = Array.from(document.querySelectorAll('#price-table tbody tr:first-child .cell-label'));
      return labels.map((el) => ({ text: el.textContent.trim(), display: getComputedStyle(el).display, rect: el.getBoundingClientRect().width }));
    });
    check(labelsVisible.length === 5 && labelsVisible.every((l) => l.display !== 'none' && l.rect > 0), `price: mobile cell labels visible in DOM: ${fmt(labelsVisible)}`);
    await context.close();
  }
  console.log('  ✓ stock search/filter/empty/reset and price search/empty/reset');

  /* ---------------- 5. Language switch keeps page + anchor ---------------- */
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/#stock`, { waitUntil: 'networkidle' });
    await page.locator('.site-header [data-lang-switch]').click();
    await page.waitForLoadState('networkidle');
    check(new URL(page.url()).pathname === '/hi/' && new URL(page.url()).hash === '#stock', `lang switch record: ${page.url()}`);
    check((await page.locator('html').getAttribute('lang')) === 'hi', 'lang switch record: html lang=hi');
    await page.locator('.site-header [data-lang-switch]').click();
    await page.waitForLoadState('networkidle');
    check(new URL(page.url()).pathname === '/' && new URL(page.url()).hash === '#stock', `lang switch back: ${page.url()}`);

    await page.goto(`${BASE}/hi/poster/`, { waitUntil: 'networkidle' });
    await page.locator('.poster-toolbar [data-lang-switch]').click();
    await page.waitForLoadState('networkidle');
    check(new URL(page.url()).pathname === '/poster/', `lang switch poster: ${page.url()}`);

    await page.goto(`${BASE}/hi/order/`, { waitUntil: 'networkidle' });
    await page.locator('.site-header [data-lang-switch]').click();
    await page.waitForLoadState('networkidle');
    check(new URL(page.url()).pathname === '/order/', `lang switch order: ${page.url()}`);

    // Anchor deep link lands below sticky header.
    await page.goto(`${BASE}/order/#dpco-25`, { waitUntil: 'networkidle' });
    const anchor = await page.evaluate(() => {
      const el = document.querySelector('#dpco-25');
      const header = document.querySelector('.site-header');
      const hb = header ? header.getBoundingClientRect().bottom : 0;
      return { top: el.getBoundingClientRect().top, headerBottom: hb, docTop: el.getBoundingClientRect().top + window.scrollY };
    });
    check(anchor.top >= anchor.headerBottom - 1, `order #dpco-25 hidden under header: top ${anchor.top}, header ${anchor.headerBottom}`);
    await context.close();
  }
  console.log('  ✓ language switcher keeps page and anchor; deep link clears sticky header');

  /* ---------------- 6. Print buttons call window.print ---------------- */
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addInitScript(() => {
      window.__printed = 0;
      window.print = () => { window.__printed += 1; };
    });
    const page = await context.newPage();
    for (const path of ['/poster/', '/hi/poster/', '/order/', '/hi/order/']) {
      await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
      const button = page.locator('[data-print]').first();
      await button.click();
      check((await page.evaluate(() => window.__printed)) === 1, `print button on ${path} should call window.print once`);
      await page.evaluate(() => { window.__printed = 0; });
    }
    await context.close();
  }
  console.log('  ✓ print buttons call window.print');

  /* ---------------- 7. Internal links + anchor integrity ---------------- */
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const htmlCache = new Map();
    const getHtml = async (urlPath) => {
      if (!htmlCache.has(urlPath)) {
        const res = await page.request.get(`${BASE}${urlPath}`);
        htmlCache.set(urlPath, { status: res.status(), text: res.ok() ? await res.text() : '' });
      }
      return htmlCache.get(urlPath);
    };
    const getIds = (html) => new Set(Array.from(html.matchAll(/\sid="([^"]+)"/g)).map((m) => m[1]));

    for (const spec of PAGES) {
      await page.goto(`${BASE}${spec.path}`, { waitUntil: 'networkidle' });
      const links = await page.evaluate(() =>
        Array.from(document.querySelectorAll('a[href], img[src], link[href], script[src], source[srcset]')).map((el) => ({
          raw: el.getAttribute('href') || el.getAttribute('src') || el.getAttribute('srcset') || '',
          tag: el.tagName.toLowerCase(),
          pageUrl: location.href,
        })),
      );
      const ids = getIds((await getHtml(spec.path)).text);
      for (const link of links) {
        const raw = link.raw.trim();
        if (!raw || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('http') || raw.startsWith('data:')) continue;
        const resolved = new URL(raw, link.pageUrl);
        if (resolved.origin !== BASE) continue;
        const targetPath = resolved.pathname;
        const hash = resolved.hash.slice(1);
        if (link.tag === 'a' && raw.startsWith('#') && hash) {
          check(ids.has(hash) || (await page.evaluate((h) => !!document.getElementById(h), hash)), `${spec.key}: missing self anchor #${hash}`);
          continue;
        }
        const target = await getHtml(targetPath);
        check(target.status === 200, `${spec.key}: internal link ${raw} → ${targetPath} returned ${target.status}`);
        if (hash && (targetPath.endsWith('/') || targetPath.endsWith('.html'))) {
          check(getIds(target.text).has(hash), `${spec.key}: anchor #${hash} missing on ${targetPath}`);
        }
      }
    }
    // Known deleted/unknown URLs should 404.
    for (const dead of ['/assets/css/old-styles.css', '/assets/js/data.js', '/en/', '/poster/old.pdf']) {
      const res = await page.request.get(`${BASE}${dead}`);
      check(res.status() === 404, `deleted/unknown URL ${dead} should 404, got ${res.status()}`);
    }
    await context.close();
  }
  console.log('  ✓ every internal href/src and fragment resolves; stale URLs 404');

  /* ---------------- 8. Print media: poster chrome hidden, order chrome hidden ---------------- */
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/poster/`, { waitUntil: 'networkidle' });
    await page.emulateMedia({ media: 'print' });
    const printState = await page.evaluate(() => {
      const tb = document.querySelector('.poster-toolbar');
      const sheet = document.querySelector('#counter-poster');
      const r = sheet.getBoundingClientRect();
      return {
        toolbar: getComputedStyle(tb).display,
        sheetWidth: r.width,
        sheetHeight: r.height,
        bodyBg: getComputedStyle(document.body).backgroundColor,
        colorAdjust: getComputedStyle(sheet).printColorAdjust || getComputedStyle(sheet).webkitPrintColorAdjust,
      };
    });
    check(printState.toolbar === 'none', 'poster print: toolbar hidden');
    check(Math.abs(printState.sheetWidth - 793.7) < 2 && Math.abs(printState.sheetHeight - 1122.5) < 2, `poster print: sheet should be 210×297mm, got ${Math.round(printState.sheetWidth)}×${Math.round(printState.sheetHeight)}`);
    check(printState.colorAdjust === 'exact', `poster print: colours must be preserved (${printState.colorAdjust})`);

    await page.emulateMedia({ media: 'screen' });
    await page.goto(`${BASE}/order/`, { waitUntil: 'networkidle' });
    await page.emulateMedia({ media: 'print' });
    const orderPrint = await page.evaluate(() => ({
      header: getComputedStyle(document.querySelector('.site-header')).display,
      hero: getComputedStyle(document.querySelector('.order-hero')).display,
      side: getComputedStyle(document.querySelector('.order-side')).display,
      disclaimer: getComputedStyle(document.querySelector('.order-disclaimer')).display,
      printHeader: getComputedStyle(document.querySelector('.order-print-header')).display,
      panelRadius: getComputedStyle(document.querySelector('.order-transcript-panel')).borderRadius,
    }));
    check(orderPrint.header === 'none' && orderPrint.hero === 'none' && orderPrint.side === 'none' && orderPrint.disclaimer === 'none', `order print: chrome should be hidden ${fmt(orderPrint)}`);
    check(orderPrint.printHeader !== 'none', 'order print: print header should show');
    check(orderPrint.panelRadius === '0px', 'order print: transcript panel border radius reset');
    await context.close();
  }
  console.log('  ✓ poster and order print media rules');

  /* ---------------- 9. Hindi font + English font actually load ---------------- */
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${BASE}/hi/`, { waitUntil: 'networkidle' });
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return {
        inter: document.fonts.check('16px Inter'),
        noto: document.fonts.check('16px "Noto Sans Devanagari"', 'अ'),
        loaded: Array.from(document.fonts).filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`),
      };
    });
    check(fonts.inter, 'Inter font should load');
    check(fonts.noto, 'Noto Sans Devanagari font should load');
    check(fonts.loaded.some((f) => f.startsWith('Noto Sans Devanagari')), `Devanagari font should be loaded: ${fmt(fonts.loaded)}`);
    await context.close();
  }
  console.log('  ✓ self-hosted Inter + Noto Sans Devanagari fonts load');
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(`\n✗ ${failures.length} failure(s) out of ${checks} checks:`);
  failures.slice(0, 80).forEach((f) => console.error(`  - ${f}`));
  process.exit(1);
}
console.log(`\n✓ e2e: ${checks} checks passed.`);
