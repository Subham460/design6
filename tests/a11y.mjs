// Accessibility scan with axe-core (WCAG 2 A/AA + 2.1 A/AA + best practices) on every page,
// at 1440 and 390 widths. Reduced motion is forced so no fade is mid-flight during contrast checks.
// Run: npm run test:a11y
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { createStaticServer, listen } from '../scripts/serve.mjs';

const PORT = 4187;
const BASE = `http://127.0.0.1:${PORT}`;
const PATHS = ['/', '/hi/', '/poster/', '/hi/poster/', '/order/', '/hi/order/'];
const WIDTHS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

const server = createStaticServer();
await listen(server, PORT);
const browser = await chromium.launch();
let totalViolations = 0;
let scanned = 0;

try {
  for (const path of PATHS) {
    for (const viewport of WIDTHS) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
        await Promise.all(Array.from(document.images).map((img) => (img.complete ? Promise.resolve() : new Promise((r) => { img.onload = img.onerror = r; }))));
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
      });
      await page.waitForTimeout(900); // let any transition settle

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();

      scanned += 1;
      const tag = `${path}@${viewport.width}`;
      if (results.violations.length) {
        totalViolations += results.violations.length;
        console.error(`✗ ${tag}: ${results.violations.length} violation type(s)`);
        for (const v of results.violations) {
          console.error(`   [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} node${v.nodes.length === 1 ? '' : 's'})`);
          v.nodes.slice(0, 4).forEach((n) => {
            console.error(`      target: ${n.target.join(' ')}`);
            if (n.failureSummary) console.error(`      ${n.failureSummary.split('\n').slice(1).join(' ').slice(0, 260)}`);
          });
        }
      } else {
        console.log(`  ✓ ${tag}: 0 violations (${results.passes.length} rules passed, ${results.incomplete.length} incomplete)`);
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}

if (totalViolations) {
  console.error(`\n✗ a11y: ${totalViolations} violation type(s) across ${scanned} scans.`);
  process.exit(1);
}
console.log(`\n✓ a11y: ${scanned} scans clean (axe-core WCAG 2 A/AA + 2.1 A/AA + best practices).`);
