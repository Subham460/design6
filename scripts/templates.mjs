// Route helpers and shared page chrome (head, announcement, header, footer).
import path from 'node:path';
import { site, pharmacy, contact, dates } from '../content/data.mjs';
import { copy } from '../content/copy.mjs';
import { esc, fill, dateLong, dateShort, icon, orb } from './helpers.mjs';

export const ROUTES = {
  record: { en: '/', hi: '/hi/' },
  poster: { en: '/poster/', hi: '/hi/poster/' },
  order: { en: '/order/', hi: '/hi/order/' },
};

export function route(kind, lang) {
  return ROUTES[kind][lang];
}

export function otherLang(lang) {
  return lang === 'en' ? 'hi' : 'en';
}

export function relHref(fromRoute, toRoute) {
  let rel = path.posix.relative(fromRoute, toRoute);
  if (!rel) return './';
  if (!rel.endsWith('/')) rel += '/';
  return rel;
}

export function assetPath(fromRoute, asset) {
  return path.posix.relative(fromRoute, `/${asset.replace(/^\/+/, '')}`);
}

export function publicUrl(routePath) {
  return `${site.origin}${site.basePath}${routePath}`;
}

export function head({ lang, kind, pageKey }) {
  const t = copy[lang];
  const current = route(kind, lang);
  const alt = route(kind, otherLang(lang));
  const meta = t.pages[pageKey];
  const title = meta.title;
  const description = meta.description;
  const fontPreload = `<link rel="preload" href="${assetPath(current, 'assets/fonts/inter-latin-var.woff2')}" as="font" type="font/woff2" crossorigin>`;
  const hiPreload = lang === 'hi'
    ? `\n  <link rel="preload" href="${assetPath(current, 'assets/fonts/noto-sans-devanagari-var.woff2')}" as="font" type="font/woff2" crossorigin>`
    : '';
  let css;
  if (kind === 'poster') {
    css = `<link rel="stylesheet" href="${assetPath(current, 'assets/css/poster.css')}">`;
  } else if (kind === 'order') {
    css = `<link rel="stylesheet" href="${assetPath(current, 'assets/css/base.css')}">\n  <link rel="stylesheet" href="${assetPath(current, 'assets/css/pages.css')}">`;
  } else {
    css = [
      `<link rel="stylesheet" href="${assetPath(current, 'assets/css/base.css')}">`,
      `<link rel="stylesheet" href="${assetPath(current, 'assets/css/record.css')}">`,
      `<link rel="stylesheet" href="${assetPath(current, 'assets/css/record-sections.css')}">`,
    ].join('\n  ');
  }
  return `<!doctype html>
<html lang="${t.langTag}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#f9f4f2">
  <meta name="color-scheme" content="light">
  <link rel="canonical" href="${publicUrl(current)}">
  <link rel="alternate" hreflang="en-IN" href="${publicUrl(route(kind, 'en'))}">
  <link rel="alternate" hreflang="hi" href="${publicUrl(route(kind, 'hi'))}">
  <link rel="alternate" hreflang="x-default" href="${publicUrl(route(kind, 'en'))}">
  <link rel="icon" href="${assetPath(current, 'assets/img/favicon.svg')}" type="image/svg+xml">
  ${fontPreload}${hiPreload}
  ${css}
</head>`;
}

export function announcement({ lang, kind, current }) {
  const t = copy[lang];
  const recordBase = relHref(current, route('record', lang));
  const href = kind === 'record' ? '#stock' : `${recordBase}#stock`;
  return `<aside class="announcement" aria-label="${esc(t.announcement.noticeLabel)}">
    <div class="container announcement__inner">
      <span class="announcement__demo">${esc(t.announcement.demo)}</span>
      <div class="announcement__right">
        <span>${esc(t.announcement.public)}</span>
        <a class="announcement__link" href="${href}">${esc(t.announcement.link)}${icon('arrow')}</a>
      </div>
    </div>
  </aside>`;
}

export function siteHeader({ lang, kind, current }) {
  const t = copy[lang];
  const recordHome = relHref(current, route('record', lang));
  const other = otherLang(lang);
  const langHref = relHref(current, route(kind, other));
  const navItems = t.nav.items
    .map((item) => {
      let href;
      if (item.page) href = relHref(current, route(item.page, lang));
      else href = `${recordHome}#${item.key}`;
      return `<li><a href="${href}">${esc(item.label)}</a></li>`;
    })
    .join('\n          ');

  return `<header class="site-header">
  <div class="container header__inner">
    <a class="brand" href="${recordHome}" aria-label="${esc(pharmacy.name)} — ${esc(t.brandSub)}">
      ${orb('saffron', { size: 42, className: 'brand__mark' })}
      <span class="brand__text">
        <span class="brand__name">${esc(pharmacy.name)}</span>
        <span class="brand__sub">${esc(t.brandSub)}</span>
      </span>
    </a>
    <nav class="primary-nav" id="primary-nav" aria-label="${esc(t.nav.label)}">
      <ul class="nav-list">
          ${navItems}
      </ul>
      <div class="nav-extra">
        <a class="btn btn--primary" href="${contact.phoneHref}">${icon('phone')}<span>${esc(t.nav.call)}</span></a>
        <p class="nav-extra__note">${esc(t.nav.menuNote)}</p>
      </div>
    </nav>
    <div class="header__actions">
      <a class="lang-switch" href="${langHref}" hreflang="${copy[other].langTag}" lang="${copy[other].langTag}" aria-label="${esc(t.switchAria)}" data-lang-switch>${icon('translate')}<span>${esc(t.switchLabel)}</span></a>
      <a class="btn btn--primary header__cta" href="${contact.phoneHref}">${icon('phone')}<span>${esc(t.nav.call)}</span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" data-menu-toggle data-open-label="${esc(t.nav.open)}" data-close-label="${esc(t.nav.close)}">
        <span class="sr-only" data-menu-label>${esc(t.nav.open)}</span>
        <span class="menu-toggle__bar"></span>
        <span class="menu-toggle__bar"></span>
        <span class="menu-toggle__bar"></span>
      </button>
    </div>
  </div>
</header>`;
}

export function siteFooter({ lang, current }) {
  const t = copy[lang];
  const recordBase = relHref(current, route('record', lang));
  const anchor = (key) => `${recordBase}#${key}`;
  const enHome = relHref(current, route('record', 'en'));
  const hiHome = relHref(current, route('record', 'hi'));
  const orderHref = relHref(current, route('order', lang));
  const posterHref = relHref(current, route('poster', lang));

  const recordLinks = [
    ['licence', t.nav.items[0].label],
    ['pharmacists', t.nav.items[1].label],
    ['stock', t.nav.items[2].label],
    ['price-list', t.nav.items[3].label],
    ['updates', t.updates.eyebrow],
  ]
    .map(([key, label]) => `<li><a href="${anchor(key)}">${esc(label)}</a></li>`)
    .join('\n          ');

  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand-col">
        <div class="footer-brand">
          ${orb('saffron', { size: 46 })}
          <p class="footer-brand__name">${esc(pharmacy.name)}</p>
        </div>
        <p class="footer-blurb">${esc(t.footer.blurb)}</p>
        <div class="footer-demo">
          <span class="tag tag--saffron">${esc(t.identity.demoTag)}</span>
          <span>${esc(t.footer.demoNotice)}</span>
        </div>
      </div>
      <div>
        <p class="footer-col__title">${esc(t.footer.colRecord)}</p>
        <ul class="footer-links">
          ${recordLinks}
        </ul>
      </div>
      <div>
        <p class="footer-col__title">${esc(t.footer.colHelp)}</p>
        <ul class="footer-links">
          <li><a class="footer-phone" href="${contact.phoneHref}">${esc(contact.phoneDisplay)}</a></li>
          <li><span>${esc(contact.hours[lang])}</span></li>
          <li><a href="${anchor('corrections')}">${esc(t.corrections.phoneLabel)}</a></li>
          <li><a href="mailto:${contact.email}">${esc(contact.email)}</a></li>
          <li><a href="${contact.whatsappUrl}" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
        </ul>
      </div>
      <div>
        <p class="footer-col__title">${esc(t.footer.colLanguage)}</p>
        <ul class="footer-links">
          <li><a href="${enHome}" hreflang="en-IN" lang="en-IN" aria-label="${esc(t.footer.english)} — ${esc(t.footer.switchToEnglish)}">${esc(t.footer.english)}</a></li>
          <li><a href="${hiHome}" hreflang="hi" lang="hi" aria-label="${esc(t.footer.hindi)} — ${esc(t.footer.switchToHindi)}">${esc(t.footer.hindi)}</a></li>
          <li><a href="${posterHref}">${esc(t.nav.items[4].label)}</a></li>
          <li><a href="${orderHref}">${esc(t.pages.order.transcriptTitle)}</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>${esc(t.footer.copyright)}</span>
      <span>${esc(t.footer.noLogin)}</span>
    </div>
  </div>
</footer>`;
}

export function phoneNotice(t, lang) {
  const text = fill(t.stock.noticeText, { phone: contact.phoneDisplay });
  return esc(text).replace(esc(contact.phoneDisplay), `<a href="${contact.phoneHref}">${esc(contact.phoneDisplay)}</a>`);
}

export function dateVars(lang) {
  return {
    stockUpdatedLong: dateLong(dates.stockUpdated, lang),
    stockUpdatedShort: dateShort(dates.stockUpdated, lang),
    nextRefreshLong: dateLong(dates.stockNextRefresh, lang),
    nextRefreshShort: dateShort(dates.stockNextRefresh, lang),
    priceEffectiveLong: dateLong(dates.priceEffective, lang),
    priceReviewedLong: dateLong(dates.priceReviewed, lang),
    priceEffectiveShort: dateShort(dates.priceEffective, lang),
    posterVersion: dateShort(dates.posterVersion, lang),
  };
}
