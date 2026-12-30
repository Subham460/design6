// Renders the A4 counter posters to PDF and preview images using headless Chromium.
// Outputs:
//   assets/downloads/awadh-counter-poster-a4.pdf      (English, 1 page A4)
//   assets/downloads/awadh-counter-poster-a4-hi.pdf   (Hindi, 1 page A4)
//   assets/img/poster-preview.webp                    (English preview)
//   assets/img/poster-preview-hi.webp                 (Hindi preview)
// Run: npm run poster   (after `npm run build` and `npm run qr`)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { createStaticServer, listen } from './serve.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4181;
const BASE = `http://127.0.0.1:${PORT}`;

const VARIANTS = [
  { lang: 'en', route: '/poster/', pdf: 'assets/downloads/awadh-counter-poster-a4.pdf', preview: 'assets/img/poster-preview.webp' },
  { lang: 'hi', route: '/hi/poster/', pdf: 'assets/downloads/awadh-counter-poster-a4-hi.pdf', preview: 'assets/img/poster-preview-hi.webp' },
];

fs.mkdirSync(path.join(ROOT, 'assets/downloads'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'assets/img'), { recursive: true });

const server = createStaticServer(ROOT);
await listen(server, PORT);

const browser = await chromium.launch();
const tmpDir = path.join(ROOT, '.poster-tmp');
fs.mkdirSync(tmpDir, { recursive: true });

try {
  for (const variant of VARIANTS) {
    const page = await browser.newPage({
      viewport: { width: 1000, height: 1414 },
      deviceScaleFactor: 1.6,
      reducedMotion: 'reduce',
    });

    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    await page.goto(`${BASE}${variant.route}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);

    const sheet = page.locator('#counter-poster');
    await sheet.waitFor();

    // Check the sheet fits its A4 box without clipped content.
    const overflow = await sheet.evaluate((el) => ({
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }));
    if (overflow.scrollHeight > overflow.clientHeight + 1 || overflow.scrollWidth > overflow.clientWidth + 1) {
      throw new Error(`Poster ${variant.lang} content overflows its A4 sheet: ${JSON.stringify(overflow)}`);
    }

    // 1. PDF (exactly one A4 portrait page, colours preserved).
    const pdfPath = path.join(ROOT, variant.pdf);
    await page.emulateMedia({ media: 'print' });
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });
    await page.emulateMedia({ media: 'screen' });

    // 2. Preview image: element screenshot at high DPI, downsampled to 1000×1414 WebP.
    const rawPreview = path.join(tmpDir, `poster-${variant.lang}.png`);
    await sheet.screenshot({ path: rawPreview, animations: 'disabled' });
    const previewPath = path.join(ROOT, variant.preview);
    execFileSync('python3', [
      '-c',
      [
        'import sys',
        'from PIL import Image',
        'src, dst = sys.argv[1], sys.argv[2]',
        'im = Image.open(src).convert("RGB")',
        'im = im.resize((1000, 1414), Image.LANCZOS)',
        'im.save(dst, "WEBP", quality=86, method=6)',
      ].join('\n'),
      rawPreview,
      previewPath,
    ]);

    if (errors.length) throw new Error(`Poster ${variant.lang} page errors: ${errors.join(' | ')}`);
    console.log(`Poster ${variant.lang}: ${path.relative(ROOT, pdfPath)} + ${path.relative(ROOT, previewPath)}`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
