/**
 * HD Likes voor de Webflow-site (www.heerlendoen.nl).
 *
 * Vervangt de favorieten van Jetboost. Afgeleid van
 * `public/js/hd-likes.js` in de repo live-heerlendoen (de rebuild) en houdt
 * hetzelfde DOM-contract aan, zodat er in de Webflow Designer niets hoeft te
 * veranderen en de bestaande scripts (liquid heart, likes-menu, tellers)
 * blijven werken:
 *  - .jetboost-toggle-favorite-<lijst>   klik = like aan/uit
 *      .item-is-not-favorite / .item-is-favorite   zichtbaar per staat
 *  - .jetboost-user-total-favorites-<lijst>   teller per lijst
 *  - .jetboost-favorites-total   totaalteller (som van alle lijsten)
 *  - op *-likes-pagina's toont de lijst alleen de gelikete items
 *  - input.jetboost-list-item in elk item bevat de slug
 *
 * Lijsten (de oude boost-id's van Jetboost, 1 op 1 met de collecties):
 *   m24n = Heerlen centrum, vwpm = Woonboulevard, vok4 = Streetart, v4dv = Events
 *
 * Verschillen met de rebuild-versie:
 *  - Likes staan in de browser van de bezoeker (localStorage). Bewaren in
 *    Supabase staat standaard UIT en gaat aan met data-sync="supabase" op de
 *    script-tag. Reden: op 30-11-2026 was de database van Heerlen Doen niet
 *    bereikbaar, dus dat deel is niet tegen een echte database getest.
 *  - Staat het aan: Supabase komt van jsDelivr (vaste versie) en er wordt pas
 *    een anonieme sessie gemaakt bij de eerste like. Een bezoeker die niets
 *    liket, raakt Supabase niet.
 *  - Een likes-pagina mag meer dan één collectielijst hebben (Webflow toont
 *    hooguit 100 items per lijst). Gelikete items uit de extra lijsten
 *    verhuizen naar de eerste lijst, zodat het één raster blijft.
 *  - Op een likes-pagina blijven de kaartjes verborgen tot de eerste weergave,
 *    zodat niet eerst alle items in beeld flitsen. Dat werkt alleen als dit
 *    script in de <head> staat.
 *
 * Inhangen: zie docs/LIKES-WEBFLOW.md.
 */
(function () {
  'use strict';

  if (window.HDLikes) return; // staat het script twee keer in de pagina: één keer draaien

  var LISTS = ['m24n', 'vwpm', 'vok4', 'v4dv'];
  var STORAGE_KEY = 'hd:likes:v1';

  // Bewaren in Supabase: alleen met <script ... data-sync="supabase">
  var scriptTag = document.currentScript;
  var SYNC = !!(scriptTag && scriptTag.getAttribute('data-sync') === 'supabase') || window.HD_LIKES_SYNC === true;

  // Supabase: de publishable key is openbaar bedoeld; RLS beschermt de data
  // (elke bezoeker leest en schrijft alleen zijn eigen rijen).
  var SUPABASE_URL = 'https://vgzrfiltlhibjbnoifnx.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_CmY2as4W5N_HGg3qUSSouA_oDHesbZJ';
  var SUPABASE_LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.110.0/dist/umd/supabase.js';
  var SUPABASE_LIB_SRI = 'sha384-3wY11tldQ5+yWqAvmTN4XtQvnjoTva0cV15O/O/O5NTtp0ivVopSzLOzsVXWZse9';
  // boost-id (DOM) <-> lijstnaam in de database
  var LIST_DB_NAMES = { m24n: 'centrum', vwpm: 'woonboulevard', vok4: 'streetart', v4dv: 'events' };
  var DB_LIST_IDS = { centrum: 'm24n', woonboulevard: 'vwpm', streetart: 'vok4', events: 'v4dv' };

  var IS_LIKES_PAGE = /-likes$/.test(location.pathname.replace(/\/$/, '').replace(/\.html$/, ''));

  /* ---------- geen flits van alle kaartjes op een likes-pagina ---------- */
  var pendingStyle = null;
  function hidePending() {
    if (!IS_LIKES_PAGE || !document.head) return;
    pendingStyle = document.createElement('style');
    pendingStyle.textContent = '[class*="jetboost-list-wrapper-"] .w-dyn-item{display:none!important}';
    document.head.appendChild(pendingStyle);
    // vangnet: gaat er iets mis, dan blijft de pagina niet leeg
    setTimeout(showPending, 4000);
  }
  function showPending() {
    if (pendingStyle && pendingStyle.parentNode) pendingStyle.parentNode.removeChild(pendingStyle);
    pendingStyle = null;
  }
  hidePending();

  /* ---------- opslag in de browser ---------- */
  var storage = {
    load: function () {
      var data = {};
      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        data = (raw && JSON.parse(raw)) || {};
      } catch (e) { data = {}; }
      LISTS.forEach(function (id) { if (!Array.isArray(data[id])) data[id] = []; });
      return data;
    },
    save: function (data) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* privémodus */ }
    },
  };

  var likes = storage.load();
  var subscribers = [];

  function isLiked(listId, slug) {
    return !!likes[listId] && likes[listId].indexOf(slug) !== -1;
  }

  function toggle(listId, slug) {
    if (LISTS.indexOf(listId) === -1 || !slug) return;
    var i = likes[listId].indexOf(slug);
    var nowLiked = i === -1;
    if (nowLiked) likes[listId].push(slug); else likes[listId].splice(i, 1);
    storage.save(likes);
    render();
    pushToggleToServer(listId, slug, nowLiked);
    subscribers.forEach(function (fn) { try { fn(likes); } catch (e) {} });
  }

  function totalCount() {
    return LISTS.reduce(function (n, id) { return n + likes[id].length; }, 0);
  }

  /* ---------- DOM-helpers ---------- */
  function boostIdFrom(el, prefix) {
    var cls = typeof el.className === 'string' ? el.className : (el.getAttribute('class') || '');
    var m = cls.match(new RegExp(prefix + '-([a-z0-9]{4})(?![a-z0-9])'));
    return m ? m[1] : null;
  }

  function itemScope(el) {
    return el.closest('.w-dyn-item') || el.closest('[role="listitem"]');
  }

  function slugFor(el) {
    var scope = itemScope(el);
    var input = scope && scope.querySelector('input.jetboost-list-item');
    return input ? input.value : null;
  }

  function setDisplay(el, value) {
    if (el.style.display !== value) el.style.display = value;
  }

  /* ---------- weergave ---------- */
  function renderToggle(container) {
    var listId = boostIdFrom(container, 'jetboost-toggle-favorite');
    var slug = slugFor(container);
    if (!listId || !slug) return;
    var liked = isLiked(listId, slug);
    container.querySelectorAll('.item-is-not-favorite').forEach(function (a) {
      setDisplay(a, liked ? 'none' : 'block');
    });
    container.querySelectorAll('.item-is-favorite').forEach(function (a) {
      setDisplay(a, liked ? 'flex' : 'none');
    });
    container.setAttribute('aria-pressed', liked ? 'true' : 'false');
  }

  function renderCounters() {
    LISTS.forEach(function (id) {
      var n = String(likes[id].length);
      document.querySelectorAll('[class*="jetboost-user-total-favorites-' + id + '"]').forEach(function (el) {
        if (el.textContent !== n) el.textContent = n;
      });
    });
    var total = String(totalCount());
    document.querySelectorAll('.jetboost-favorites-total').forEach(function (el) {
      if (el.textContent !== total) el.textContent = total;
    });
  }

  // Is dit item geliket? De lijst volgt uit het hartje in het item zelf.
  function itemIsLiked(item) {
    var input = item.querySelector('input.jetboost-list-item');
    if (!input) return null; // geen slug: met rust laten
    var t = item.querySelector('[class*="jetboost-toggle-favorite-"]');
    var listId = t && boostIdFrom(t, 'jetboost-toggle-favorite');
    if (listId) return isLiked(listId, input.value);
    return LISTS.some(function (id) { return isLiked(id, input.value); });
  }

  // Op likes-pagina's: alleen gelikete items tonen (Jetboost filterde de lijst).
  function renderLikesLists() {
    if (!IS_LIKES_PAGE) return;
    var wrappers = document.querySelectorAll('[class*="jetboost-list-wrapper-"]');
    if (!wrappers.length) return;
    var main = wrappers[0];
    var mainList = main.querySelector('.w-dyn-items');
    var visible = 0;

    wrappers.forEach(function (wrapper, index) {
      wrapper.querySelectorAll('.w-dyn-item').forEach(function (item) {
        var liked = itemIsLiked(item);
        if (liked === null) return;
        // extra lijst (item 101 en verder): gelikete items naar het eerste raster
        if (index > 0 && liked && mainList) mainList.appendChild(item);
        setDisplay(item, liked ? '' : 'none');
        if (liked) visible++;
      });
      if (index > 0 && mainList) setDisplay(wrapper, 'none');
    });

    // lege staat van Webflow, als die er is
    var empty = main.querySelector('.w-dyn-empty');
    if (empty) setDisplay(empty, visible ? 'none' : 'block');
    // "meer laden" van Jetboost is niet meer nodig: alles staat in de pagina
    document.querySelectorAll('[class*="jetboost-infinite-loader-"]').forEach(function (el) {
      setDisplay(el, 'none');
    });
  }

  var renderQueued = false;
  function renderNow() {
    renderQueued = false;
    document.querySelectorAll('[class*="jetboost-toggle-favorite-"]').forEach(renderToggle);
    renderCounters();
    renderLikesLists();
    showPending();
  }
  function render() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(renderNow);
  }

  /* ---------- klikken ---------- */
  document.addEventListener('click', function (e) {
    var container = e.target.closest && e.target.closest('[class*="jetboost-toggle-favorite-"]');
    if (!container) return;
    // de klik mag alleen de like wisselen: geen navigatie (de links hebben een
    // href als terugval) en niet door naar het script voor paginaovergangen
    e.preventDefault();
    e.stopPropagation();
    var listId = boostIdFrom(container, 'jetboost-toggle-favorite');
    var slug = slugFor(container);
    if (listId && slug) toggle(listId, slug);
  }, true);

  // opnieuw weergeven wanneer de kaart-app of een animatie nieuwe elementen toont
  var observer = new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      if (muts[i].addedNodes.length) { render(); return; }
    }
  });

  // likes in een ander tabblad gewijzigd: hier meenemen
  window.addEventListener('storage', function (e) {
    if (e.key !== STORAGE_KEY) return;
    likes = storage.load();
    render();
  });

  /* ---------- Supabase (naar vermogen; zonder blijft de browseropslag werken) ---------- */
  var sb = null;          // supabase-client
  var sbUser = null;      // (anonieme) gebruiker
  var syncStarted = false;
  var queue = [];         // wissels die binnenkwamen terwijl de sessie nog startte

  function hasSession() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        if (/^sb-.+-auth-token$/.test(localStorage.key(i))) return true;
      }
    } catch (e) {}
    return false;
  }

  function loadSupabaseLib() {
    return new Promise(function (resolve, reject) {
      if (window.supabase && window.supabase.createClient) return resolve(window.supabase);
      var s = document.createElement('script');
      s.src = SUPABASE_LIB;
      s.integrity = SUPABASE_LIB_SRI; // vaste versie: een gewijzigd bestand wordt geweigerd
      s.crossOrigin = 'anonymous';
      s.onload = function () { resolve(window.supabase); };
      s.onerror = function () { reject(new Error('Supabase laadt niet')); };
      document.head.appendChild(s);
    });
  }

  function debug(label, e) {
    if (window.console && console.debug) console.debug('[hd-likes] ' + label, (e && e.message) || e || '');
  }

  function startSync() {
    if (!SYNC || syncStarted) return;
    syncStarted = true;
    loadSupabaseLib().then(function (lib) {
      sb = lib.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { detectSessionInUrl: false } });
      return sb.auth.getSession();
    }).then(function (res) {
      if (res.data && res.data.session) return { data: { user: res.data.session.user } };
      return sb.auth.signInAnonymously();
    }).then(function (res) {
      if (res.error || !res.data.user) throw (res.error || new Error('geen gebruiker'));
      sbUser = res.data.user;
      return sb.from('likes').select('list, slug');
    }).then(function (res) {
      if (res.error) throw res.error;
      // samenvoegen: wat op de server staat plus wat alleen lokaal staat.
      // Wat tijdens het starten is ontliket, telt niet meer mee.
      var removed = {};
      queue.forEach(function (q) { removed[q.listId + '/' + q.slug] = !q.nowLiked; });
      var merged = {};
      LISTS.forEach(function (id) { merged[id] = []; });
      var toDelete = [];
      res.data.forEach(function (row) {
        var id = DB_LIST_IDS[row.list];
        if (!id) return;
        if (removed[id + '/' + row.slug]) { toDelete.push(row); return; }
        if (merged[id].indexOf(row.slug) === -1) merged[id].push(row.slug);
      });
      var toInsert = [];
      LISTS.forEach(function (id) {
        likes[id].forEach(function (slug) {
          if (merged[id].indexOf(slug) === -1) {
            merged[id].push(slug);
            toInsert.push({ user_id: sbUser.id, list: LIST_DB_NAMES[id], slug: slug });
          }
        });
      });
      queue = [];
      likes = merged;
      storage.save(likes);
      render();
      var jobs = [];
      if (toInsert.length) jobs.push(sb.from('likes').upsert(toInsert));
      toDelete.forEach(function (row) {
        jobs.push(sb.from('likes').delete().match({ user_id: sbUser.id, list: row.list, slug: row.slug }));
      });
      return Promise.all(jobs);
    }).catch(function (e) {
      // geen paniek: zonder Supabase (offline, auth uit, tabel mist) werkt de
      // browseropslag gewoon door; bij het volgende bezoek proberen we opnieuw
      sb = null; sbUser = null; queue = [];
      debug('synchroniseren uit:', e);
    });
  }

  function pushToggleToServer(listId, slug, nowLiked) {
    if (!SYNC) return;
    if (!sb || !sbUser) {
      queue.push({ listId: listId, slug: slug, nowLiked: nowLiked });
      startSync();
      return;
    }
    var row = { user_id: sbUser.id, list: LIST_DB_NAMES[listId], slug: slug };
    var op = nowLiked ? sb.from('likes').upsert(row) : sb.from('likes').delete().match(row);
    op.then(function (res) { if (res.error) debug('opslaan mislukt:', res.error); });
  }

  /* ---------- start ---------- */
  function init() {
    renderNow();
    observer.observe(document.body, { childList: true, subtree: true });
    // alleen verbinden als deze bezoeker al likes of een sessie heeft
    if (totalCount() > 0 || hasSession()) startSync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // publieke API (voor andere scripts en om na te kijken)
  window.HDLikes = {
    isLiked: isLiked,
    toggle: toggle,
    getAll: function () { return JSON.parse(JSON.stringify(likes)); },
    subscribe: function (fn) { subscribers.push(fn); },
  };
})();
