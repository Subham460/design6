// Static site generator: renders every HTML page from content/data.mjs, content/copy.mjs and
// content/order-transcript.md. No runtime framework; output is plain HTML/CSS/JS under the repo root.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, pharmacy, contact, dates, pharmacists, stock, prices, stockCounts } from '../content/data.mjs';
import { copy } from '../content/copy.mjs';
import { esc, fill, dateLong, dateShort, inr, icon, orb, markdownToHtml } from './helpers.mjs';
import {
  route,
  otherLang,
  relHref,
  assetPath,
  head,
  announcement,
  siteHeader,
  siteFooter,
  phoneNotice,
  dateVars,
} from './templates.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const orderMarkdown = fs.readFileSync(path.join(ROOT, 'content/order-transcript.md'), 'utf8');

function writeFile(relativePath, content) {
  const target = path.join(ROOT, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, `${content.trim()}\n`, 'utf8');
}

/* ------------------------------------------------------------------ */
/* Record page                                                         */
/* ------------------------------------------------------------------ */

function recordPage(lang) {
  const t = copy[lang];
  const current = route('record', lang);
  const dv = dateVars(lang);
  const href = (anchor) => `#${anchor}`;

  const hero = `<section class="hero" aria-labelledby="record-title">
    <div class="container">
      <div class="hero__grid">
        <div class="hero__intro">
          <p class="eyebrow">${esc(t.hero.eyebrow)}</p>
          <p class="hero__name-label">${esc(t.hero.nameLabel)}</p>
          <h1 class="hero__title" id="record-title">${esc(pharmacy.name)}</h1>
          <p class="hero__lede">${esc(t.hero.lede)}</p>
          <div class="hero__mascots" aria-hidden="true">
            ${orb('pink', { size: 64 })}
            ${orb('aqua', { size: 48 })}
            ${orb('saffron', { size: 46 })}
            ${orb('grass', { size: 52 })}
            ${orb('ultraviolet', { size: 44 })}
          </div>
        </div>
        <aside class="identity-card" aria-labelledby="identity-title">
          <div class="identity-card__head">
            <h2 class="identity-card__title" id="identity-title">${esc(t.identity.title)}</h2>
            <span class="tag tag--saffron">${esc(t.identity.demoTag)}</span>
          </div>
          <dl class="identity-list">
            <div class="identity-row">
              <dt>${esc(t.identity.holder)}</dt>
              <dd class="identity-holder">${esc(pharmacy.holder)}</dd>
            </div>
            <div class="identity-row">
              <dt>${esc(t.identity.licences)}</dt>
              <dd>
                <ul class="identity-licences">
                  ${pharmacy.licences.map((l) => `<li><span class="licence-form">${esc(l.form)}</span><span class="licence-number">${esc(l.number)}</span></li>`).join('\n                  ')}
                </ul>
              </dd>
            </div>
            <div class="identity-row">
              <dt>${esc(t.identity.premises)}</dt>
              <dd>${esc(pharmacy.premises)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  </section>`;

  const trust = `<section class="trust-strip" aria-label="${esc(t.nav.menuNote)}">
    <div class="container">
      <div class="chip-grid">
        ${t.trust
          .map(
            (chip) => `<a class="feature-chip" href="${chip.href}">
          ${orb(chip.orb, { size: 44, className: 'feature-chip__icon' })}
          <span class="feature-chip__body">
            <span class="feature-chip__title">${esc(chip.title)}</span>
            <span class="feature-chip__text">${esc(chip.text)}</span>
          </span>
          ${icon('arrow', 'feature-chip__arrow')}
        </a>`,
          )
          .join('\n        ')}
      </div>
    </div>
  </section>`;

  const licence = `<section id="licence" class="section" aria-labelledby="licence-title">
    <div class="container">
      <div class="section__head">
        <div class="section__title-row">
          <div>
            <p class="eyebrow">${esc(t.licence.eyebrow)}</p>
            <h2 class="section-title" id="licence-title">${esc(t.licence.title)}</h2>
          </div>
          <span class="section__orb" aria-hidden="true">${orb('grass', { size: 62 })}</span>
        </div>
        <p class="section-lede">${esc(t.licence.lede)}</p>
      </div>
      <div class="licence-grid">
        <article class="card licence-main">
          <div class="licence-main__top">
            ${orb('pink', { size: 52 })}
            <div>
              <p class="licence-main__label">${esc(t.licence.pharmacyLabel)}</p>
              <h3 class="licence-main__name">${esc(pharmacy.name)}</h3>
              <p class="licence-main__note">${esc(t.licence.nameNote)}</p>
            </div>
          </div>
          <dl class="info-pairs">
            <div>
              <dt>${esc(t.licence.holderLabel)}</dt>
              <dd class="info-pairs__strong">${esc(pharmacy.holder)}</dd>
            </div>
            <div>
              <dt>${esc(t.licence.premisesLabel)}</dt>
              <dd>${esc(pharmacy.premises)}</dd>
            </div>
          </dl>
          <div class="licence-main__foot">
            <span class="tag tag--saffron">${esc(t.licence.demoNote)}</span>
          </div>
        </article>
        <div class="licence-stack">
          <div class="licence-stack__head">
            <h3 class="licence-stack__title">${esc(t.licence.licencesLabel)}</h3>
            <p class="licence-stack__note">${esc(t.licence.licenceNote)}</p>
          </div>
          ${pharmacy.licences
            .map(
              (l, i) => `<article class="licence-card">
            <span class="licence-card__index" aria-hidden="true">0${i + 1}</span>
            <div class="licence-card__body">
              <p class="licence-card__form">${esc(l.form)}</p>
              <p class="licence-card__number">${esc(l.number)}</p>
            </div>
            ${i === 1 ? orb('aqua', { size: 34 }) : ''}
          </article>`,
            )
            .join('\n          ')}
        </div>
      </div>
    </div>
  </section>`;

  const pharmacistsSection = `<section id="pharmacists" class="section" aria-labelledby="pharmacists-title">
    <div class="container">
      <div class="section__head">
        <div class="section__title-row">
          <div>
            <p class="eyebrow">${esc(t.pharmacists.eyebrow)}</p>
            <h2 class="section-title" id="pharmacists-title">${esc(t.pharmacists.title)}</h2>
          </div>
          <span class="section__orb section__orb--tilt" aria-hidden="true">${orb('pink', { size: 62 })}</span>
        </div>
        <p class="section-lede">${esc(t.pharmacists.lede)}</p>
      </div>
      <div class="pharmacist-grid">
        ${pharmacists
          .map(
            (ph) => `<article class="pharmacist-card">
          <div class="pharmacist-card__photo">
            <img src="${assetPath(current, ph.photo)}" alt="${esc(ph.photoAlt[lang])}" width="640" height="800" loading="lazy" decoding="async">
          </div>
          <div class="pharmacist-card__info">
            <p class="pharmacist-card__role">${esc(t.pharmacists.roles[ph.roleKey])}</p>
            <h3 class="pharmacist-card__name">${esc(ph.name)}</h3>
            <dl class="reg-box">
              <dt>${esc(t.pharmacists.regLabel)}</dt>
              <dd>${esc(ph.registration)}</dd>
            </dl>
            <div class="pharmacist-card__meta">
              <span class="pharmacist-card__consent">${esc(t.pharmacists.consentLabel)} · ${esc(fill(t.pharmacists.consentTemplate, { date: dateShort(ph.consentDate, lang) }))}</span>
              <span class="tag tag--saffron">${esc(t.pharmacists.illustrativeLabel)}</span>
            </div>
            <p class="pharmacist-card__note">${esc(t.pharmacists.photoNote)}</p>
          </div>
        </article>`,
          )
          .join('\n        ')}
      </div>
    </div>
  </section>`;

  const stockSection = `<section id="stock" class="section" aria-labelledby="stock-title">
    <div class="container">
      <div class="section__head">
        <div class="section__title-row">
          <div>
            <p class="eyebrow">${esc(t.stock.eyebrow)}</p>
            <h2 class="section-title" id="stock-title">${esc(t.stock.title)}</h2>
          </div>
          <span class="section__orb" aria-hidden="true">${orb('aqua', { size: 62 })}</span>
        </div>
        <p class="section-lede">${esc(t.stock.lede)}</p>
      </div>
      <div class="panel">
        <div class="panel__top">
          <div class="date-card">
            <p class="date-card__label">${esc(t.stock.lastUpdated)}</p>
            <p class="date-card__value">${esc(dv.stockUpdatedLong)}</p>
            <p class="date-card__note">${esc(t.stock.weeklyCadence)}</p>
          </div>
          <div class="date-card">
            <p class="date-card__label">${esc(t.stock.nextRefresh)}</p>
            <p class="date-card__value">${esc(dv.nextRefreshLong)}</p>
            <p class="date-card__note">${esc(dv.nextRefreshShort)}</p>
          </div>
        </div>
        <p class="panel__meta"><span class="tag tag--saffron">${esc(t.stock.demoTag)}</span><span>${esc(t.stock.snapshotNote)}</span></p>

        <div class="notice" role="note">
          ${orb('saffron', { size: 46, className: 'notice__icon' })}
          <div class="notice__body">
            <p class="notice__title">${esc(t.stock.noticeTitle)}</p>
            <p class="notice__text">${phoneNotice(t, lang)}</p>
          </div>
          <a class="btn btn--dark" href="${contact.phoneHref}">${icon('phone')}<span>${esc(t.stock.noticeAction)}</span></a>
        </div>

        <div class="toolbar">
          <div class="search-field">
            <label class="search-field__label" for="stock-search">${esc(t.stock.searchLabel)}</label>
            <div class="search-field__control">
              ${icon('search')}
              <input id="stock-search" type="search" inputmode="search" autocomplete="off" placeholder="${esc(t.stock.searchPlaceholder)}" data-stock-search aria-controls="stock-table">
            </div>
          </div>
          <div class="filter-group" role="group" aria-label="${esc(t.stock.filterLabel)}">
            ${['all', 'in', 'low', 'out']
              .map(
                (key) =>
                  `<button type="button" class="filter-btn" data-stock-filter="${key}" aria-pressed="${key === 'all' ? 'true' : 'false'}">${esc(t.stock.filters[key])}<span class="filter-btn__count">${stockCounts[key]}</span></button>`,
              )
              .join('\n            ')}
          </div>
        </div>
        <div class="result-row">
          <p class="result-count" id="stock-count" role="status" aria-live="polite" data-count-template="${esc(t.stock.countTemplate)}">${esc(fill(t.stock.countTemplate, { shown: stockCounts.all, total: stockCounts.all }))}</p>
          <button type="button" class="btn btn--text" data-stock-reset data-reset-short hidden>${esc(t.stock.resetShort)}</button>
        </div>

        <div class="table-wrap">
          <table class="data-table stock-table" id="stock-table">
            <caption class="sr-only">${esc(fill(t.stock.tableCaption, { date: dv.stockUpdatedLong }))}</caption>
            <thead>
              <tr>
                <th scope="col">${esc(t.stock.columns.medicine)}</th>
                <th scope="col">${esc(t.stock.columns.form)}</th>
                <th scope="col">${esc(t.stock.columns.category)}</th>
                <th scope="col">${esc(t.stock.columns.status)}</th>
              </tr>
            </thead>
            <tbody>
              ${stock
                .map((item) => {
                  const form = t.stock.forms[item.formKey];
                  const category = t.stock.categories[item.categoryKey];
                  const statusLabel = t.stock.statuses[item.status];
                  const searchText = [item.name, form, category, statusLabel].join(' ').toLowerCase();
                  return `<tr data-stock-row data-status="${item.status}" data-search="${esc(searchText)}">
                <td><span class="cell-label">${esc(t.stock.columns.medicine)}</span><span class="cell-value cell-value--medicine">${esc(item.name)}</span></td>
                <td><span class="cell-label">${esc(t.stock.columns.form)}</span><span class="cell-value">${esc(form)}</span></td>
                <td><span class="cell-label">${esc(t.stock.columns.category)}</span><span class="cell-value">${esc(category)}</span></td>
                <td><span class="cell-label">${esc(t.stock.columns.status)}</span><span class="cell-value"><span class="status-badge status-badge--${item.status}">${esc(statusLabel)}</span></span></td>
              </tr>`;
                })
                .join('\n              ')}
            </tbody>
          </table>
        </div>

        <div class="empty-state" data-stock-empty hidden>
          <div class="empty-state__orbs" aria-hidden="true">${orb('ultraviolet', { size: 54 })}${orb('pink', { size: 38 })}</div>
          <h3 class="empty-state__title">${esc(t.stock.emptyTitle)}</h3>
          <p class="empty-state__text">${esc(t.stock.emptyText)}</p>
          <button type="button" class="btn btn--secondary" data-stock-reset>${esc(t.stock.reset)}</button>
        </div>
      </div>
    </div>
  </section>`;

  const [ptrBy, ptcBy] = lang === 'hi' ? ['', ''] : ['', ''];

  const priceSection = `<section id="price-list" class="section" aria-labelledby="price-title">
    <div class="container">
      <div class="section__head">
        <div class="section__title-row">
          <div>
            <p class="eyebrow">${esc(t.prices.eyebrow)}</p>
            <h2 class="section-title" id="price-title">${esc(t.prices.title)}</h2>
          </div>
          <span class="section__orb section__orb--tilt" aria-hidden="true">${orb('saffron', { size: 62 })}</span>
        </div>
        <p class="section-lede">${esc(t.prices.lede)}</p>
      </div>
      <div class="panel">
        <div class="panel__top">
          <div class="date-card">
            <p class="date-card__label">${esc(t.prices.effective)}</p>
            <p class="date-card__value">${esc(dv.priceEffectiveLong)}</p>
            <p class="date-card__note">${esc(t.prices.definedBy)}</p>
          </div>
          <div class="date-card">
            <p class="date-card__label">${esc(t.prices.reviewed)}</p>
            <p class="date-card__value">${esc(dv.priceReviewedLong)}</p>
            <p class="date-card__note">${esc(t.prices.perPack)}</p>
          </div>
        </div>

        <div class="price-defs">
          <div class="price-def">
            <span class="price-def__badge" aria-hidden="true">${esc(t.prices.ptrTitle)}</span>
            <div>
              <h3 class="price-def__title">${esc(t.prices.ptrTitle)} — ${esc(t.prices.ptrName)}</h3>
              <p class="price-def__text">${esc(t.prices.ptrDef)}</p>
            </div>
          </div>
          <div class="price-def">
            <span class="price-def__badge" aria-hidden="true">${esc(t.prices.ptcTitle)}</span>
            <div>
              <h3 class="price-def__title">${esc(t.prices.ptcTitle)} — ${esc(t.prices.ptcName)}</h3>
              <p class="price-def__text">${esc(t.prices.ptcDef)}</p>
            </div>
          </div>
        </div>

        <div class="toolbar">
          <div class="search-field">
            <label class="search-field__label" for="price-search">${esc(t.prices.searchLabel)}</label>
            <div class="search-field__control">
              ${icon('search')}
              <input id="price-search" type="search" inputmode="search" autocomplete="off" placeholder="${esc(t.prices.searchPlaceholder)}" data-price-search aria-controls="price-table">
            </div>
          </div>
        </div>
        <div class="result-row">
          <p class="result-count" id="price-count" role="status" aria-live="polite" data-count-template="${esc(t.prices.countTemplate)}">${esc(fill(t.prices.countTemplate, { shown: prices.length, total: prices.length }))}</p>
          <button type="button" class="btn btn--text" data-price-reset data-reset-short hidden>${esc(t.stock.resetShort)}</button>
        </div>

        <div class="table-wrap">
          <table class="data-table price-table" id="price-table">
            <caption class="sr-only">${esc(fill(t.prices.tableCaption, { date: dv.priceEffectiveLong }))}</caption>
            <thead>
              <tr>
                <th scope="col">${esc(t.prices.columns.manufacturer)}</th>
                <th scope="col">${esc(t.prices.columns.brand)}</th>
                <th scope="col">${esc(t.prices.columns.generic)}</th>
                <th scope="col">${esc(t.prices.columns.ptr)}</th>
                <th scope="col">${esc(t.prices.columns.ptc)}</th>
              </tr>
            </thead>
            <tbody>
              ${prices
                .map((row) => {
                  const searchText = [row.manufacturer, row.brand, row.generic].join(' ').toLowerCase();
                  return `<tr data-price-row data-search="${esc(searchText)}">
                <td><span class="cell-label">${esc(t.prices.columns.manufacturer)}</span><span class="cell-value">${esc(row.manufacturer)}</span></td>
                <td><span class="cell-label">${esc(t.prices.columns.brand)}</span><span class="cell-value">${esc(row.brand)}</span></td>
                <td><span class="cell-label">${esc(t.prices.columns.generic)}</span><span class="cell-value">${esc(row.generic)}</span></td>
                <td><span class="cell-label">${esc(t.prices.columns.ptr)}</span><span class="cell-value">${esc(inr(row.ptr))}</span></td>
                <td><span class="cell-label">${esc(t.prices.columns.ptc)}</span><span class="cell-value">${esc(inr(row.ptc))}</span></td>
              </tr>`;
                })
                .join('\n              ')}
            </tbody>
          </table>
        </div>

        <div class="empty-state" data-price-empty hidden>
          <div class="empty-state__orbs" aria-hidden="true">${orb('grass', { size: 54 })}${orb('saffron', { size: 38 })}</div>
          <h3 class="empty-state__title">${esc(t.prices.emptyTitle)}</h3>
          <p class="empty-state__text">${esc(t.prices.emptyText)}</p>
          <button type="button" class="btn btn--secondary" data-price-reset>${esc(t.prices.reset)}</button>
        </div>
        <p class="panel__footnote"><span class="tag tag--saffron">${esc(t.prices.demoTag)}</span><span>${esc(t.prices.demoDisclaimer)} ${esc(t.prices.perPack)}</span></p>
      </div>
    </div>
  </section>`;

  const previewFile = lang === 'hi' ? 'assets/img/poster-preview-hi.webp' : 'assets/img/poster-preview.webp';
  const enPdf = assetPath(current, 'assets/downloads/awadh-counter-poster-a4.pdf');
  const hiPdf = assetPath(current, 'assets/downloads/awadh-counter-poster-a4-hi.pdf');
  const posterPageHref = relHref(current, route('poster', lang));

  const posterSection = `<section id="poster" class="section" aria-labelledby="poster-title">
    <div class="container">
      <div class="poster-spotlight">
        <div class="poster-preview">
          <span class="poster-preview__sticker" aria-hidden="true">${orb('ultraviolet', { size: 58 })}</span>
          <span class="poster-preview__frame">
            <img src="${assetPath(current, previewFile)}" alt="${esc(t.poster.previewAlt)}" width="1000" height="1414" decoding="async">
          </span>
        </div>
        <div class="poster-body">
          <p class="eyebrow">${esc(t.poster.eyebrow)}</p>
          <h2 class="section-title" id="poster-title">${esc(t.poster.title)}</h2>
          <p class="section-lede" style="margin-top:16px">${esc(t.poster.lede)}</p>
          <ul class="poster-checks">
            ${t.poster.bullets.map((b) => `<li><span class="poster-checks__tick">${icon('check')}</span><span>${esc(b)}</span></li>`).join('\n            ')}
          </ul>
          <div class="btn-row">
            <a class="btn btn--primary" href="${lang === 'hi' ? hiPdf : enPdf}" download>${icon('download')}<span>${esc(t.poster.download)}</span></a>
            <a class="btn btn--secondary" href="${posterPageHref}">${icon('printer')}<span>${esc(t.poster.open)}</span></a>
            <a class="btn btn--text" href="${lang === 'hi' ? enPdf : hiPdf}" download>${esc(t.poster.otherDownload)}</a>
          </div>
          <div class="poster-qr">
            <img class="poster-qr__img" src="${assetPath(current, 'assets/img/qr-pharmacy.png')}" alt="${esc(t.poster.qrLabel)}" width="74" height="74">
            <p class="poster-qr__caption">${esc(t.poster.qrCaption)}<span class="poster-qr__url">${esc(site.canonicalRecordUrl)}</span></p>
          </div>
          <p class="panel__footnote" style="margin-top:14px">${esc(fill(t.poster.versionNote, { date: dv.posterVersion }))}</p>
        </div>
      </div>
    </div>
  </section>`;

  const orderBand = `<section class="section" aria-labelledby="order-band-title">
    <div class="container">
      <div class="order-band">
        <div>
          <p class="eyebrow">${esc(t.orderBand.eyebrow)}</p>
          <h2 class="order-band__title" id="order-band-title">${esc(t.orderBand.title)}</h2>
        </div>
        <div class="order-band__side">
          <div class="order-band__orbs" aria-hidden="true">
            ${orb('pink', { size: 58 })}
            ${orb('aqua', { size: 42 })}
            ${orb('saffron', { size: 48 })}
          </div>
          <p class="order-band__text">${esc(t.orderBand.text)}</p>
          <div class="order-band__actions">
            <a class="btn btn--inverse" href="${relHref(current, route('order', lang))}">${icon('arrow')}<span>${esc(t.orderBand.primary)}</span></a>
            <a class="btn btn--ghost-inverse" href="#price-list">${esc(t.orderBand.secondary)}</a>
          </div>
        </div>
      </div>
    </div>
  </section>`;

  const corrections = `<section id="corrections" class="section" aria-labelledby="corrections-title">
    <div class="container">
      <div class="corrections-card">
        <div class="corrections-copy">
          <p class="eyebrow">${esc(t.corrections.eyebrow)}</p>
          <h2 class="corrections-copy__title" id="corrections-title">${esc(t.corrections.title)}</h2>
          <p class="corrections-copy__text">${esc(t.corrections.text)}</p>
          <div class="corrections-copy__mascots" aria-hidden="true">
            ${orb('pink', { size: 72 })}
            ${orb('aqua', { size: 42 })}
            ${orb('ultraviolet', { size: 36 })}
          </div>
          <p class="corrections-copy__note">${esc(t.corrections.placeholderNote)}</p>
        </div>
        <div class="corrections-contact">
          <div class="contact-row">
            <p class="contact-row__label">${esc(t.corrections.phoneLabel)}</p>
            <a class="contact-phone" href="${contact.phoneHref}">${esc(contact.phoneDisplay)}</a>
          </div>
          <div class="contact-row">
            <p class="contact-row__label">${esc(t.corrections.hoursLabel)}</p>
            <p class="contact-row__value">${esc(contact.hours[lang])}</p>
          </div>
          <div class="contact-row">
            <p class="contact-row__label">${esc(t.corrections.emailLabel)}</p>
            <p class="contact-row__value"><a class="contact-email" href="mailto:${contact.email}">${esc(contact.email)}</a></p>
          </div>
          <div class="contact-actions">
            <a class="btn btn--dark" href="${contact.phoneHref}">${icon('phone')}<span>${esc(fill(t.corrections.callButton, { phone: contact.phoneDisplay }))}</span></a>
            <a class="btn btn--secondary" href="${contact.whatsappUrl}" target="_blank" rel="noopener noreferrer">${icon('chat')}<span>${esc(t.corrections.whatsapp)}</span></a>
            <span class="tag">${esc(t.corrections.demoTag)}</span>
          </div>
        </div>
      </div>
    </div>
  </section>`;

  const updates = `<section id="updates" class="section" aria-labelledby="updates-title">
    <div class="container">
      <div class="section__head">
        <div class="section__title-row">
          <div>
            <p class="eyebrow">${esc(t.updates.eyebrow)}</p>
            <h2 class="section-title" id="updates-title">${esc(t.updates.title)}</h2>
          </div>
          <span class="section__orb" aria-hidden="true">${orb('aqua', { size: 62 })}</span>
        </div>
        <p class="section-lede">${esc(t.updates.lede)}</p>
      </div>
      <div class="editorial-list">
        ${t.updates.items
          .map(
            (item, i) => `<article class="editorial-row">
          <span class="editorial-row__index" aria-hidden="true">0${i + 1}</span>
          <h3 class="editorial-row__title">${esc(item.title)}</h3>
          <p class="editorial-row__text">${esc(item.text)}</p>
        </article>`,
          )
          .join('\n        ')}
      </div>
    </div>
  </section>`;

  return `${head({ lang, kind: 'record', pageKey: 'record' })}
<body class="record-page">
  <a class="skip-link" href="#main">${esc(t.skip)}</a>
  ${announcement({ lang, kind: 'record', current })}
  ${siteHeader({ lang, kind: 'record', current })}
  <main id="main">
    ${hero}
    ${trust}
    ${licence}
    ${pharmacistsSection}
    ${stockSection}
    ${priceSection}
    ${posterSection}
    ${orderBand}
    ${corrections}
    ${updates}
  </main>
  ${siteFooter({ lang, current })}
  <script src="${assetPath(current, 'assets/js/app.js')}" defer></script>
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/* Order reference page                                                */
/* ------------------------------------------------------------------ */

function orderPage(lang) {
  const t = copy[lang];
  const o = t.pages.order;
  const current = route('order', lang);
  const recordHome = relHref(current, route('record', lang));
  const transcriptHtml = markdownToHtml(orderMarkdown);
  const mapping = o.mapping
    .map(
      (item) => `<li>
          <span class="order-mapping__tag">${esc(item.tag)}</span>
          <p class="order-mapping__text">${esc(item.text)}</p>
          <p class="order-mapping__links">${item.links
            .map((link) => `<a href="${link.key === 'poster' ? relHref(current, route('poster', lang)) : `${recordHome}#${link.key}`}">${esc(link.label)}${icon('arrowUpRight')}</a>`)
            .join('')}</p>
        </li>`,
    )
    .join('\n        ');

  const summary = lang === 'hi'
    ? `<aside class="order-summary callout callout--paper" aria-labelledby="summary-title">
        <span class="callout__icon" aria-hidden="true">${orb('saffron', { size: 42 })}</span>
        <div>
          <h2 class="callout__title" id="summary-title">${esc(o.summaryTitle)}</h2>
          <p class="callout__text">${esc(o.summaryText)}</p>
        </div>
      </aside>`
    : '';

  return `${head({ lang, kind: 'order', pageKey: 'order' })}
<body class="order-page">
  <a class="skip-link" href="#main">${esc(t.skip)}</a>
  ${announcement({ lang, kind: 'order', current })}
  ${siteHeader({ lang, kind: 'order', current })}
  <main id="main">
    <section class="order-hero" aria-labelledby="order-title">
      <div class="container">
        <div class="order-hero__grid">
          <div>
            <p class="eyebrow">${esc(o.eyebrow)}</p>
            <h1 class="order-hero__title" id="order-title">${esc(o.title)}</h1>
            <p class="order-hero__lede">${esc(o.lede)}</p>
            <div class="btn-row">
              <button class="btn btn--primary" type="button" data-print>${icon('printer')}<span>${esc(o.printButton)}</span></button>
              <a class="btn btn--secondary" href="${recordHome}">${esc(o.backToRecord)}</a>
            </div>
          </div>
          <div class="order-hero__orbs" aria-hidden="true">
            ${orb('pink', { size: 92 })}
            ${orb('aqua', { size: 64 })}
            ${orb('saffron', { size: 70 })}
            ${orb('grass', { size: 58 })}
            ${orb('ultraviolet', { size: 52 })}
          </div>
        </div>
      </div>
    </section>

    <section class="order-section" aria-label="${esc(o.transcriptTitle)}">
      <div class="container order-layout">
        <div class="order-main">
          <div class="order-disclaimer callout">
            <span class="callout__icon" aria-hidden="true">${orb('saffron', { size: 46 })}</span>
            <div>
              <h2 class="callout__title">${esc(o.disclaimerTitle)}</h2>
              <p class="callout__text">${esc(o.disclaimerText)}</p>
            </div>
          </div>
          ${summary}
          <p class="print-only order-print-header">${esc(o.printHeader)}</p>
          <article class="order-transcript-panel" aria-labelledby="transcript-title">
            <div class="order-transcript__head">
              <p class="eyebrow">${esc(o.transcriptTitle)}</p>
              <h2 class="order-transcript__heading" id="transcript-title">${esc(o.transcriptTitle)}</h2>
              <p class="order-transcript__note">${esc(o.transcriptNote)}</p>
            </div>
            <div class="order-transcript" lang="${lang === 'en' ? 'en-IN' : 'en'}">
${transcriptHtml}
            </div>
          </article>
        </div>

        <aside class="order-side order-mapping-panel no-print" aria-labelledby="mapping-title">
          <h2 class="order-side__title" id="mapping-title">${esc(o.mappingTitle)}</h2>
          <p class="order-side__lede">${esc(o.mappingLede)}</p>
          <ol class="order-mapping">
        ${mapping}
          </ol>
        </aside>
      </div>
    </section>
  </main>
  ${siteFooter({ lang, current })}
  <script src="${assetPath(current, 'assets/js/app.js')}" defer></script>
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/* Counter poster page                                                 */
/* ------------------------------------------------------------------ */

function posterPage(lang) {
  const t = copy[lang];
  const sheet = t.posterSheet;
  const o = t.pages.poster;
  const current = route('poster', lang);
  const other = otherLang(lang);
  const dv = dateVars(lang);
  const otherPosterHref = relHref(current, route('poster', other));
  const otherPdf = lang === 'hi' ? assetPath(current, 'assets/downloads/awadh-counter-poster-a4.pdf') : assetPath(current, 'assets/downloads/awadh-counter-poster-a4-hi.pdf');
  const ownPdf = lang === 'hi' ? assetPath(current, 'assets/downloads/awadh-counter-poster-a4-hi.pdf') : assetPath(current, 'assets/downloads/awadh-counter-poster-a4.pdf');
  const recordHome = relHref(current, route('record', lang));
  const qrSrc = assetPath(current, 'assets/img/qr-pharmacy.png');
  const originLine = `${site.origin}/`;
  const pathLine = `${site.basePath.replace(/^\//, '')}/`;

  const orbs = `<span class="orb-pink" aria-hidden="true">${orb('pink', { size: '78pt' })}</span>
        <span class="orb-aqua" aria-hidden="true">${orb('aqua', { size: '46pt' })}</span>
        <span class="orb-saffron" aria-hidden="true">${orb('saffron', { size: '36pt' })}</span>
        <span class="orb-grass" aria-hidden="true">${orb('grass', { size: '48pt' })}</span>
        <span class="orb-uv" aria-hidden="true">${orb('ultraviolet', { size: '34pt' })}</span>`;

  return `${head({ lang, kind: 'poster', pageKey: 'poster' })}
<body class="poster-page">
  <a class="skip-link" href="#counter-poster">${esc(o.back)}</a>
  <header class="poster-toolbar no-print">
    <div class="poster-toolbar__inner">
      <a class="poster-back" href="${recordHome}">${icon('arrow')}<span>${esc(o.back)}</span></a>
      <div class="poster-toolbar__actions">
        <span class="poster-toolbar__hint">${esc(o.hint)}</span>
        <a class="lang-switch" href="${otherPosterHref}" hreflang="${copy[other].langTag}" lang="${copy[other].langTag}" aria-label="${esc(t.switchAria)}" data-lang-switch>${icon('translate')}<span>${esc(t.switchLabel)}</span></a>
        <a class="btn btn--secondary" href="${otherPdf}" download>${esc(o.otherPdf)}</a>
        <button class="btn btn--primary" type="button" data-print>${icon('printer')}<span>${esc(o.print)}</span></button>
      </div>
    </div>
  </header>

  <main class="poster-stage">
    <div class="poster-frame" id="poster-frame">
      <article class="poster-sheet" id="counter-poster" aria-label="${esc(t.poster.previewAlt)}">
        <header class="poster-top">
          <div class="poster-brand">
            ${orb('saffron', { size: '32pt' })}
            <div>
              <p class="poster-brand__name">${esc(pharmacy.name)}</p>
              <p class="poster-brand__sub">${esc(pharmacy.shortLocation)}</p>
            </div>
          </div>
          <span class="poster-label">${esc(sheet.label)}</span>
        </header>

        <section class="poster-hero">
          <div class="poster-hero__copy">
            <p class="poster-kicker">${esc(sheet.kicker)}</p>
            <h1 class="poster-headline">${sheet.headlineLines.map((line) => `<span class="poster-headline__line">${esc(line)}</span>`).join('')}</h1>
            <p class="poster-sub">${esc(sheet.sub)}</p>
          </div>
          <div class="poster-hero__orbs" aria-hidden="true">
        ${orbs}
          </div>
        </section>

        <section class="poster-url-card" aria-label="${esc(sheet.urlLabel)}">
          <div class="poster-url__copy">
            <p class="poster-small-label">${esc(sheet.urlLabel)}</p>
            <p class="poster-url"><span>${esc(originLine)}</span><span>${esc(pathLine)}</span></p>
            <p class="poster-url__note">${esc(sheet.urlNote)}</p>
          </div>
          <figure class="poster-qr">
            <img src="${qrSrc}" alt="${esc(sheet.scan)} — ${esc(site.canonicalRecordUrl)}" width="432" height="432">
            <figcaption>${esc(sheet.scan)}</figcaption>
          </figure>
        </section>

        <div class="poster-columns">
          <section class="poster-checks" aria-labelledby="poster-checks-title">
            <h2 class="poster-section-title" id="poster-checks-title">${esc(sheet.checkTitle)}</h2>
            <ul>
              ${sheet.checks
                .map(
                  (item) => `<li>
                ${orb(item.orb, { size: '26pt' })}
                <div class="poster-checks__body">
                  <p class="poster-checks__title">${esc(item.title)}</p>
                  <p class="poster-checks__text">${esc(item.text)}</p>
                </div>
              </li>`,
                )
                .join('\n              ')}
            </ul>
          </section>

          <section class="poster-licence" aria-labelledby="poster-licence-title">
            <h2 class="poster-section-title" id="poster-licence-title">${esc(sheet.licenceTitle)}</h2>
            <dl>
              <div>
                <dt>${esc(sheet.holderLabel)}</dt>
                <dd class="poster-licence__strong">${esc(pharmacy.holder)}</dd>
              </div>
              <div>
                <dt>${esc(sheet.licencesLabel)}</dt>
                <dd>
                  <ul class="poster-licence__list">
                    ${pharmacy.licences.map((l) => `<li><span class="poster-licence__form">${esc(l.form)}</span><span class="poster-licence__number">${esc(l.number)}</span></li>`).join('\n                    ')}
                  </ul>
                </dd>
              </div>
              <div>
                <dt>${esc(sheet.premisesLabel)}</dt>
                <dd>${esc(pharmacy.premises)}</dd>
              </div>
            </dl>
          </section>
        </div>

        <section class="poster-corrections" aria-labelledby="poster-corrections-title">
          <div class="poster-corrections__copy">
            <h2 class="poster-section-title" id="poster-corrections-title">${esc(sheet.correctionsTitle)}</h2>
            <p class="poster-corrections__text">${esc(sheet.correctionsText)}</p>
            <p class="poster-corrections__hours"><strong>${esc(sheet.hoursLabel)}:</strong> ${esc(contact.hours[lang])}</p>
          </div>
          <div class="poster-phone">
            <span class="poster-phone__label">${esc(t.stock.noticeAction)}</span>
            <a class="poster-phone__number" href="${contact.phoneHref}">${esc(contact.phoneDisplay)}</a>
          </div>
        </section>

        <footer class="poster-legal">
          <p class="poster-legal__line">${esc(sheet.legalLine)}</p>
          <p class="poster-legal__version">${esc(fill(sheet.version, { date: dv.posterVersion, stockDate: dv.stockUpdatedShort, priceDate: dv.priceEffectiveShort }))}</p>
        </footer>
      </article>
    </div>
  </main>
  <script src="${assetPath(current, 'assets/js/app.js')}" defer></script>
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */

writeFile('index.html', recordPage('en'));
writeFile('hi/index.html', recordPage('hi'));
writeFile('order/index.html', orderPage('en'));
writeFile('hi/order/index.html', orderPage('hi'));
writeFile('poster/index.html', posterPage('en'));
writeFile('hi/poster/index.html', posterPage('hi'));

function notFoundPage() {
  const te = copy.en;
  const th = copy.hi;
  const base = `${site.basePath}/`;
  const enHome = `${base}`;
  const hiHome = `${base}hi/`;
  const asset = (file) => `${base}${file}`;
  return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page not found · ${esc(pharmacy.name)}</title>
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#f9f4f2">
  <link rel="icon" href="${asset('assets/img/favicon.svg')}" type="image/svg+xml">
  <link rel="stylesheet" href="${asset('assets/css/base.css')}">
  <link rel="stylesheet" href="${asset('assets/css/pages.css')}">
</head>
<body class="record-page">
  <main id="main" class="container">
    <section class="not-found">
      <div class="not-found__orbs" aria-hidden="true">${orb('saffron', { size: 72 })}${orb('pink', { size: 48 })}${orb('aqua', { size: 42 })}</div>
      <p class="eyebrow">404</p>
      <h1 class="not-found__title">Page not found</h1>
      <p class="not-found__text">The public record lives at <strong>${esc(site.canonicalRecordUrl)}</strong>. This address does not exist — use the link below to open the licence, pharmacists, weekly stock and price list.</p>
      <p class="not-found__text" lang="hi">यह पृष्ठ मौजूद नहीं है। सार्वजनिक रिकॉर्ड खोलने के लिए नीचे दिया लिंक चुनें।</p>
      <div class="btn-row" style="justify-content:center;margin-top:10px">
        <a class="btn btn--primary" href="${enHome}">Open the public record</a>
        <a class="btn btn--secondary" href="${hiHome}" lang="hi" hreflang="hi">हिंदी में खोलें</a>
      </div>
    </section>
  </main>
</body>
</html>`;
}

writeFile('404.html', notFoundPage());

// Root-level no-JS accessibility and crawler helper files.
writeFile('.nojekyll', '');
console.log('Built 6 HTML pages from a single data + copy source.');
console.log(`Demo counts: stock ${stockCounts.all} (in ${stockCounts.in}, low ${stockCounts.low}, out ${stockCounts.out}); price rows ${prices.length}; pharmacists ${pharmacists.length}.`);
