// Regenerates the QR assets from the single canonical URL in content/data.mjs.
// Run: npm run qr
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { site } from '../content/data.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = site.canonicalRecordUrl;
const options = {
  errorCorrectionLevel: 'H',
  margin: 4,
  color: { dark: '#2d2c2b', light: '#ffffff' },
};

fs.mkdirSync(path.join(ROOT, 'assets/img'), { recursive: true });

const svg = await QRCode.toString(url, { ...options, type: 'svg', width: 600 });
fs.writeFileSync(path.join(ROOT, 'assets/img/qr-pharmacy.svg'), svg, 'utf8');

const png = await QRCode.toBuffer(url, { ...options, type: 'png', width: 1200 });
fs.writeFileSync(path.join(ROOT, 'assets/img/qr-pharmacy.png'), png);

console.log(`QR generated for ${url} (EC level H, 4-module quiet zone).`);
