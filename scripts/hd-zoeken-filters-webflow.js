/**
 * HD Zoeken en filters voor de Webflow-site (www.heerlendoen.nl).
 *
 * Vervangt het zoeken en de filters van Jetboost op de overzichtspagina's
 * (horeca, winkelen, cultuur, hotspots, streetart, woonboulevard). Gebruikt de
 * classes die al in de Designer staan:
 *  - input.jetboost-list-search-input-<id>   het zoekveld
 *  - .sub-filter-btn binnen een blok met jetboost-filter-<id>   de filterknoppen
 *      .jetboost-filter-active   de gekozen knop
 *  - [class*="jetboost-list-wrapper-"] .w-dyn-item   de kaartjes
 *
 * Zoeken werkt op de tekst van het kaartje en heeft niets extra's nodig.
 *
 * Filteren heeft de filterwaarde van het kaartje nodig. Die staat in het
 * attribuut data-filter, in de embed met de slug die al in elk kaartje zit:
 *   <input type="hidden" class="jetboost-list-item" value="[slug]" data-filter="[Uitlichten]" />
 * Het veld is "Uitlichten" (centrum), "Uitlichten winkels" (woonboulevard) of
 * "Uitlichten type" (streetart). Zolang een pagina dat attribuut niet heeft,
 * blijven de knoppen daar zoals ze zijn en doen ze niets.
 *
 * Een knop filtert op zijn eigen tekst ("Quick Bites"). Wijkt de waarde in het
 * CMS af van de tekst, zet dan data-filter-value="..." op de knop, of vul
 * ALIAS hieronder aan. Eén knop tegelijk; nog een keer klikken toont alles.
 * Zoeken en filteren werken samen.
 *
 * Inhangen: zie docs/LIKES-WEBFLOW.md.
 */
(function () {
  'use strict';

  if (window.HDFilters) return; // staat het script twee keer in de pagina: één keer draaien

  // op likes-pagina's regelt het like-script welke kaartjes zichtbaar zijn
  if (/-likes$/.test(location.pathname.replace(/\/$/, '').replace(/\.html$/, ''))) return;

  // knoptekst -> waarde in het CMS, waar die twee niet gelijk zijn
  var ALIAS = { beelden: 'sculpturen', murals: 'mural' };

  var state = { query: '', filter: null };
  var textCache = typeof WeakMap === 'function' ? new WeakMap() : null;

  function normalize(s) {
    s = String(s || '').toLowerCase();
    try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) {}
    return s.replace(/\s+/g, ' ').trim();
  }

  function setDisplay(el, value) {
    if (el.style.display !== value) el.style.display = value;
  }

  function items() {
    return document.querySelectorAll('[class*="jetboost-list-wrapper-"] .w-dyn-item');
  }

  function itemText(item) {
    var t = textCache && textCache.get(item);
    if (t === undefined || t === null) {
      t = normalize(item.textContent);
      if (textCache) textCache.set(item, t);
    }
    return t;
  }

  // de filterwaarden van een kaartje (meestal één; komma of | scheidt er meer)
  function itemValues(item) {
    var el = item.querySelector('[data-filter]');
    if (!el) return null;
    return el.getAttribute('data-filter').split(/[,|]/).map(normalize).filter(Boolean);
  }

  function hasFilterData() {
    return !!document.querySelector('[class*="jetboost-list-wrapper-"] .w-dyn-item [data-filter]');
  }

  function apply() {
    var visible = 0;
    items().forEach(function (item) {
      var ok = true;
      if (state.query) ok = itemText(item).indexOf(state.query) !== -1;
      if (ok && state.filter) {
        var values = itemValues(item);
        ok = !!values && values.indexOf(state.filter) !== -1;
      }
      setDisplay(item, ok ? '' : 'none');
      if (ok) visible++;
    });
    // lege staat van Webflow, als die er is
    document.querySelectorAll('[class*="jetboost-list-wrapper-"] .w-dyn-empty').forEach(function (empty) {
      setDisplay(empty, visible ? 'none' : 'block');
    });
    return visible;
  }

  /* ---------- zoeken ---------- */
  function setupSearch(input) {
    var form = input.closest('form');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); }, true);
    var timer = null;
    function run() {
      state.query = normalize(input.value);
      apply();
    }
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(run, 120);
    });
    input.addEventListener('search', run); // het kruisje in het zoekveld
    if (input.value) run(); // de browser vulde het veld weer in na "terug"
  }

  /* ---------- filterknoppen ---------- */
  function filterBlock(el) {
    for (var p = el.parentElement; p; p = p.parentElement) {
      var cls = typeof p.className === 'string' ? p.className : '';
      if (/jetboost-filter-[a-z0-9]{4}(?![a-z0-9])/.test(cls)) return p;
    }
    return null;
  }

  function buttons() {
    return Array.prototype.filter.call(document.querySelectorAll('.sub-filter-btn'), function (b) {
      return !!filterBlock(b);
    });
  }

  function buttonValue(btn) {
    var v = normalize(btn.getAttribute('data-filter-value') || btn.textContent);
    return ALIAS[v] || v;
  }

  function markButtons(active) {
    buttons().forEach(function (b) {
      b.classList.toggle('jetboost-filter-active', b === active);
      b.setAttribute('aria-pressed', b === active ? 'true' : 'false');
    });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.sub-filter-btn');
    if (!btn || !filterBlock(btn)) return;
    // href="#" mag de pagina niet naar boven laten springen
    e.preventDefault();
    e.stopPropagation();
    if (!hasFilterData()) return; // de kaartjes hebben nog geen data-filter
    var value = buttonValue(btn);
    if (state.filter === value) {
      state.filter = null;
      markButtons(null);
    } else {
      state.filter = value;
      markButtons(btn);
    }
    apply();
  }, true);

  /* ---------- start ---------- */
  var started = false;
  function init() {
    if (started) return;
    started = true;
    document.querySelectorAll('input[class*="jetboost-list-search-input-"]').forEach(setupSearch);
    // In de Designer staan alle knoppen op "actief". Kan er gefilterd worden,
    // dan beginnen we neutraal: geen knop gekozen.
    if (hasFilterData()) markButtons(null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // publieke API (voor andere scripts en om na te kijken)
  window.HDFilters = {
    state: function () { return { query: state.query, filter: state.filter, data: hasFilterData() }; },
    apply: apply,
  };
})();
