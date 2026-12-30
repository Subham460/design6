/* Awadh Hospital Pharmacy public record — progressive enhancement only.
   Every stock row, price row and licence detail is already in the static HTML. */
(function () {
  'use strict';

  var body = document.body;

  /* ---------- Mobile menu ---------- */
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var primaryNav = document.getElementById('primary-nav');

  if (menuToggle && primaryNav) {
    var menuLabel = menuToggle.querySelector('[data-menu-label]');

    var setMenu = function (open, returnFocus) {
      body.classList.toggle('menu-open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      if (menuLabel) {
        menuLabel.textContent = open ? menuToggle.dataset.closeLabel : menuToggle.dataset.openLabel;
      }
      if (!open && returnFocus) menuToggle.focus();
    };

    menuToggle.addEventListener('click', function () {
      setMenu(!body.classList.contains('menu-open'));
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && body.classList.contains('menu-open')) {
        setMenu(false, true);
      }
    });

    primaryNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('click', function (event) {
      if (
        body.classList.contains('menu-open') &&
        !event.target.closest('#primary-nav') &&
        !event.target.closest('[data-menu-toggle]')
      ) {
        setMenu(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1128 && body.classList.contains('menu-open')) setMenu(false);
    });
  }

  /* ---------- Print buttons (poster toolbar + order page) ---------- */
  document.querySelectorAll('[data-print]').forEach(function (button) {
    button.addEventListener('click', function () {
      window.print();
    });
  });

  /* ---------- Language switch keeps the current section/anchor ---------- */
  document.querySelectorAll('[data-lang-switch]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (window.location.hash) link.hash = window.location.hash;
    });
  });

  /* ---------- Helpers ---------- */
  function formatCount(template, shown, total) {
    return String(template || '')
      .replace(/\{shown\}/g, String(shown))
      .replace(/\{total\}/g, String(total));
  }

  /* ---------- Weekly stock: search + status filters + reset + empty state ---------- */
  function initStock() {
    var search = document.querySelector('[data-stock-search]');
    var rows = Array.prototype.slice.call(document.querySelectorAll('[data-stock-row]'));
    var filters = Array.prototype.slice.call(document.querySelectorAll('[data-stock-filter]'));
    var count = document.getElementById('stock-count');
    var empty = document.querySelector('[data-stock-empty]');
    var tableWrap = document.querySelector('#stock-table');
    var resetButtons = Array.prototype.slice.call(document.querySelectorAll('[data-stock-reset]'));
    var resetShort = document.querySelector('[data-reset-short][data-stock-reset]');

    if (!search || !rows.length || !count) return;
    if (tableWrap) tableWrap = tableWrap.closest('.table-wrap');

    var activeStatus = 'all';

    var apply = function () {
      var query = search.value.trim().toLowerCase();
      var shown = 0;

      rows.forEach(function (row) {
        var matchesStatus = activeStatus === 'all' || row.dataset.status === activeStatus;
        var matchesQuery = !query || (row.dataset.search || '').indexOf(query) !== -1;
        var visible = matchesStatus && matchesQuery;
        row.hidden = !visible;
        if (visible) shown += 1;
      });

      count.textContent = formatCount(count.dataset.countTemplate, shown, rows.length);
      if (tableWrap) tableWrap.hidden = shown === 0;
      if (empty) empty.hidden = shown !== 0;
      if (resetShort) resetShort.hidden = !(query || activeStatus !== 'all');

      filters.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.stockFilter === activeStatus));
      });
    };

    search.addEventListener('input', apply);

    filters.forEach(function (button) {
      button.addEventListener('click', function () {
        activeStatus = button.dataset.stockFilter || 'all';
        apply();
      });
    });

    resetButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        search.value = '';
        activeStatus = 'all';
        apply();
        search.focus();
      });
    });

    apply();
  }

  /* ---------- Hospital price list: search + reset + empty state ---------- */
  function initPrices() {
    var search = document.querySelector('[data-price-search]');
    var rows = Array.prototype.slice.call(document.querySelectorAll('[data-price-row]'));
    var count = document.getElementById('price-count');
    var empty = document.querySelector('[data-price-empty]');
    var table = document.querySelector('#price-table');
    var resetButtons = Array.prototype.slice.call(document.querySelectorAll('[data-price-reset]'));
    var resetShort = document.querySelector('[data-reset-short][data-price-reset]');

    if (!search || !rows.length || !count) return;
    if (table) table = table.closest('.table-wrap');

    var apply = function () {
      var query = search.value.trim().toLowerCase();
      var shown = 0;

      rows.forEach(function (row) {
        var visible = !query || (row.dataset.search || '').indexOf(query) !== -1;
        row.hidden = !visible;
        if (visible) shown += 1;
      });

      count.textContent = formatCount(count.dataset.countTemplate, shown, rows.length);
      if (table) table.hidden = shown === 0;
      if (empty) empty.hidden = shown !== 0;
      if (resetShort) resetShort.hidden = query === '';
    };

    search.addEventListener('input', apply);

    resetButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        search.value = '';
        apply();
        search.focus();
      });
    });

    apply();
  }

  /* ---------- Poster screen preview: scale the A4 sheet down to fit small screens ---------- */
  function initPosterPreview() {
    var frame = document.querySelector('.poster-frame');
    if (!frame) return;
    var sheet = frame.querySelector('.poster-sheet');
    var stage = frame.parentElement;
    if (!sheet || !stage) return;

    var MM_TO_PX = 96 / 25.4;
    var NATURAL_WIDTH = 210 * MM_TO_PX;
    var NATURAL_HEIGHT = 297 * MM_TO_PX;

    var fit = function () {
      if (window.matchMedia && window.matchMedia('print').matches) return;
      var styles = window.getComputedStyle(stage);
      var horizontalPadding = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
      var available = Math.max(200, stage.clientWidth - (isFinite(horizontalPadding) ? horizontalPadding : 0));
      var scale = Math.min(1, available / NATURAL_WIDTH);

      if (scale < 0.999) {
        sheet.style.transform = 'scale(' + scale + ')';
        frame.style.width = NATURAL_WIDTH * scale + 'px';
        frame.style.height = NATURAL_HEIGHT * scale + 'px';
      } else {
        sheet.style.transform = '';
        frame.style.width = '';
        frame.style.height = '';
      }
    };

    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('afterprint', fit);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fit).catch(function () {});
    }
  }

  initStock();
  initPrices();
  initPosterPreview();
})();
