// Shared formatting and small inline-SVG helpers used by the static site generator and poster builder.
import MarkdownIt from 'markdown-it';

export function esc(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function fill(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) => (key in vars ? String(vars[key]) : `{${key}}`));
}

const EN_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const HI_WEEKDAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
const HI_MONTHS = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

function parts(iso) {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid ISO date: ${iso}`);
  return { day: date.getUTCDate(), weekday: date.getUTCDay(), month: date.getUTCMonth(), year: date.getUTCFullYear() };
}

export function dateLong(iso, lang = 'en') {
  const { day, weekday, month, year } = parts(iso);
  if (lang === 'hi') return `${HI_WEEKDAYS[weekday]}, ${day} ${HI_MONTHS[month]} ${year}`;
  return `${EN_WEEKDAYS[weekday]}, ${day} ${EN_MONTHS[month]} ${year}`;
}

export function dateShort(iso, lang = 'en') {
  const { day, month, year } = parts(iso);
  if (lang === 'hi') return `${day} ${HI_MONTHS[month]} ${year}`;
  return `${String(day).padStart(2, '0')} ${EN_MONTHS[month].slice(0, 3)} ${year}`;
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function inr(value) {
  // Intl may insert a no-break space in some ICU builds; the design uses a tight rupee sign.
  return inrFormatter.format(value).replace(/\u00a0/g, '');
}

export function icon(name, className = '') {
  const paths = {
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    phone: '<path d="M7.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 5.7 2 2 0 0 1 5.5 3.5z"/>',
    download: '<path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16"/>',
    printer: '<path d="M7 9V4h10v5M7 18H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    translate: '<path d="M4 5h8M8 3v2m2.5 0A12 12 0 0 1 5 14m2-6a12 12 0 0 0 8 8m3-5-4 10m1.5-4h5m-1-6 3.5 10"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    spark: '<path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8"/>',
  };
  return `<svg class="icon ${className}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name] || paths.arrow}</svg>`;
}

const ORB_FACES = {
  saffron: `
    <circle cx="45" cy="57" r="4.6" fill="#2d2c2b"/><circle cx="75" cy="57" r="4.6" fill="#2d2c2b"/>
    <circle cx="46.6" cy="55.4" r="1.5" fill="#fff"/><circle cx="76.6" cy="55.4" r="1.5" fill="#fff"/>
    <path d="M49 72c6 8 16 8 22 0" fill="none" stroke="#2d2c2b" stroke-width="4" stroke-linecap="round"/>`,
  pink: `
    <path d="M39 58c3.5-5 8.5-5 12 0M69 58c3.5-5 8.5-5 12 0" fill="none" stroke="#2d2c2b" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 72c5.5 7 14.5 7 20 0" fill="none" stroke="#2d2c2b" stroke-width="4" stroke-linecap="round"/>
    <circle cx="35" cy="69" r="5.5" fill="#fff" opacity=".55"/><circle cx="85" cy="69" r="5.5" fill="#fff" opacity=".55"/>`,
  aqua: `
    <circle cx="45" cy="57" r="5.5" fill="#fff"/><circle cx="75" cy="57" r="5.5" fill="#fff"/>
    <circle cx="46" cy="58" r="3" fill="#2d2c2b"/><circle cx="76" cy="58" r="3" fill="#2d2c2b"/>
    <ellipse cx="60" cy="77" rx="4.6" ry="5.4" fill="#2d2c2b"/>`,
  grass: `
    <circle cx="45" cy="57" r="4.6" fill="#2d2c2b"/><circle cx="46.6" cy="55.4" r="1.5" fill="#fff"/>
    <path d="M69 58c3.5-5 8.5-5 12 0" fill="none" stroke="#2d2c2b" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 72c5.5 7 14.5 7 20 0" fill="none" stroke="#2d2c2b" stroke-width="4" stroke-linecap="round"/>`,
  ultraviolet: `
    <path d="M39 57h12M69 57h12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 73c5.5 6 14.5 6 20 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <path d="M88 28l2.2 5.3 5.3 2.2-5.3 2.2L88 43l-2.2-5.3-5.3-2.2 5.3-2.2z" fill="#fff"/>
    <circle cx="36" cy="38" r="2.4" fill="#fff"/>`,
};

export function orb(kind = 'saffron', { size = 44, className = '' } = {}) {
  const face = ORB_FACES[kind] || ORB_FACES.saffron;
  const sizeValue = typeof size === 'number' ? `${size}px` : size;
  return `<svg class="orb-svg orb-svg--${kind} ${className}" style="--orb-size:${sizeValue}" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <path d="M19 78c-8-2-12-8-12-16M101 78c8-2 12-8 12-16" fill="none" stroke="#2d2c2b" stroke-width="5" stroke-linecap="round"/>
    <path d="M49 103l-3 8M71 103l3 8" fill="none" stroke="#2d2c2b" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="60" cy="61" rx="41" ry="40" fill="currentColor" stroke="#2d2c2b" stroke-width="3"/>
    ${face}
  </svg>`;
}

// The order transcript is a frozen reference document. markdown-it renders the Markdown;
// we only demote headings (so the page keeps a single h1), add an anchor and wrap wide tables.
const transcriptRenderer = new MarkdownIt({ html: false, linkify: false, typographer: false });
for (const rule of ['heading_open', 'heading_close']) {
  transcriptRenderer.renderer.rules[rule] = (tokens, idx, options, _env, self) => {
    const token = tokens[idx];
    const level = Math.min(Number(token.tag.slice(1)) + 1, 6);
    token.tag = `h${level}`;
    return self.renderToken(tokens, idx, options);
  };
}

export function markdownToHtml(md) {
  let html = transcriptRenderer.render(md);
  html = html.replace('<p>Paragraph 25', '<p id="dpco-25">Paragraph 25');
  html = html.replace(
    /<table>([\s\S]*?)<\/table>/g,
    '<div class="table-scroll" tabindex="0" role="region" aria-label="Price-list format table in the order"><table>$1</table></div>',
  );
  return html;
}
