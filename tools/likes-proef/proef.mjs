// Proef van de likes op de echte pagina's. Nodig: `npm i playwright-core` en Google Chrome.
//
//   node proef.mjs ../../scripts/hd-likes-webflow.js   het lokale bestand op de plek van jetboost.js
//   node proef.mjs tag                                 de script-tag uit jsDelivr (TAG hieronder) in de head
//   node proef.mjs live                                niets wisselen: test wat de site zelf uitlevert
//   BASE=https://<naam>.webflow.io node proef.mjs live  hetzelfde op het testadres van Webflow
//
// In de eerste twee standen verandert er niets aan Webflow; alleen deze browser krijgt een ander script.
// De proef liket en ontliket als een gewone bezoeker en ruimt na afloop op.
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const SCRIPT = process.argv[2];
const SHOTS = new URL('./shots/', import.meta.url).pathname;
fs.mkdirSync(SHOTS, { recursive: true });
const BASE = (process.env.BASE || 'https://www.heerlendoen.nl').replace(/\/$/, '');
const HOST = new URL(BASE).hostname;
const SB = 'vgzrfiltlhibjbnoifnx.supabase.co';

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass }); console.log((pass ? 'GOED  ' : 'FOUT  ') + name + (detail ? '  | ' + detail : '')); };

const TAG = '<script src="https://cdn.jsdelivr.net/gh/PendraStudio/lab-custom-code-projects-hd@7ab403d94454562f86d7a5ff3840ab8c02f3bdf0/scripts/hd-likes-webflow.js" integrity="sha384-QJLzRz4F8/DZVJoKxWf14nxcxrDWPCLXp94KTgpTUTWn3dn+0cvECm7o5LeatCJX" crossorigin="anonymous"></script>';
const ECHT = SCRIPT === 'tag'; // de echte script-tag uit jsDelivr in de head, zoals hij in Webflow komt
const LIVE = SCRIPT === 'live'; // niets wisselen
let gewisseld = 0;
const swap = (body) => { let n = 0; return body.replace(/<script id="jetboost-script"[\s\S]*?<\/script>/g, () => { gewisseld++; return n++ === 0 ? TAG : ''; }); };
async function newCtx(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1512, height: 900 }, ...opts });
  if (LIVE) return ctx;
  if (ECHT) {
    await ctx.route('**/cdn.jetboost.io/**', (route) => route.abort());
    await ctx.route((url) => url.hostname === HOST, async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const res = await route.fetch();
      await route.fulfill({ response: res, body: swap(await res.text()) });
    });
  } else {
    await ctx.route('**/cdn.jetboost.io/jetboost.js', (route) => route.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(SCRIPT, 'utf8') }));
  }
  return ctx;
}
function watch(page, log) {
  page.on('console', (m) => { if (m.type() === 'error') log.err.push(m.text().slice(0, 160)); if (/hd-likes/.test(m.text())) log.dbg.push(m.text()); });
  page.on('pageerror', (e) => log.err.push('pageerror: ' + e.message.slice(0, 160)));
  page.on('request', (r) => { if (r.url().includes(SB)) log.sb.push(r.method() + ' ' + r.url().replace(/https:\/\/[^/]+/, '').slice(0, 70)); });
}
const go = async (page, path, wait = 4500) => { await page.goto(BASE + path, { waitUntil: 'load' }); await page.waitForTimeout(wait); };

const heartOf = (page, slug) => page.locator('.w-dyn-item, [role="listitem"]').filter({ has: page.locator(`input.jetboost-list-item[value="${slug}"]`) }).locator('[class*="jetboost-toggle-favorite-"]').first();
async function heartState(page, slug) {
  return heartOf(page, slug).evaluate((t) => ({
    leeg: [...t.querySelectorAll('.item-is-not-favorite')].map((e) => getComputedStyle(e).display).join(','),
    vol: [...t.querySelectorAll('.item-is-favorite')].map((e) => getComputedStyle(e).display).join(','),
  }));
}
const counters = (page) => page.evaluate(() => {
  const get = (sel) => [...new Set([...document.querySelectorAll(sel)].map((e) => e.textContent.trim()))].join('/');
  return { totaal: get('.jetboost-favorites-total'), m24n: get('[class*="jetboost-user-total-favorites-m24n"]'), vwpm: get('[class*="jetboost-user-total-favorites-vwpm"]'), vok4: get('[class*="jetboost-user-total-favorites-vok4"]'), v4dv: get('[class*="jetboost-user-total-favorites-v4dv"]') };
});
const visibleSlugs = (page) => page.evaluate(() => [...document.querySelectorAll('[class*="jetboost-list-wrapper-"] .w-dyn-item')].filter((e) => getComputedStyle(e).display !== 'none' && e.offsetParent !== null).map((e) => e.querySelector('input.jetboost-list-item')?.value));
const serverRowsEcht = (page) => page.evaluate(async ({ url, key }) => {
  if (!window.supabase) return 'geen supabase geladen';
  const c = window.supabase.createClient(url, key, { auth: { detectSessionInUrl: false } });
  const { data, error } = await c.from('likes').select('list, slug');
  return error ? 'fout: ' + error.message : data.map((r) => r.list + '/' + r.slug).sort().join(' ');
}, { url: 'https://' + SB, key: 'sb_publishable_CmY2as4W5N_HGg3qUSSouA_oDHesbZJ' });

const SYNC_AAN = process.argv[3] === 'sync';
const serverRows = async (page) => 'nvt';
// ---------------------------------------------------------------- desktop
const ctx = await newCtx();
if (SYNC_AAN) await ctx.addInitScript(() => { window.HD_LIKES_SYNC = true; });
const page = await ctx.newPage();
const log = { err: [], dbg: [], sb: [] };
watch(page, log);

// A. vers bezoek: niets naar Supabase, alles op nul
await go(page, '/horeca');
ok('A1 script draait op de live pagina', await page.evaluate(() => !!window.HDLikes));
ok('A2 vers bezoek: geen verkeer naar Supabase', log.sb.length === 0, log.sb.join(' ; '));
let c = await counters(page);
ok('A3 tellers op 0', c.totaal === '0' && c.m24n === '0', JSON.stringify(c));
let h = await heartState(page, 'akropolis');
ok('A4 hartje leeg', h.leeg === 'block' && h.vol === 'none', JSON.stringify(h));
await page.screenshot({ path: SHOTS + 'a-horeca-vers.png' });

// B. echte muisklik op het hartje
await heartOf(page, 'akropolis').scrollIntoViewIfNeeded();
await heartOf(page, 'akropolis').click();
await page.waitForTimeout(600);
h = await heartState(page, 'akropolis');
ok('B1 na klik: gevuld hart', h.leeg === 'none' && h.vol === 'flex', JSON.stringify(h));
c = await counters(page);
ok('B2 tellers: totaal 1, centrum 1', c.totaal === '1' && c.m24n === '1' && c.vwpm === '0', JSON.stringify(c));
ok('B3 klik navigeert niet weg', page.url() === BASE + '/horeca', page.url());
await heartOf(page, 'akropolis').screenshot({ path: SHOTS + 'b-hartje-vol.png' }).catch(() => {});
await page.waitForTimeout(5000);
let rows = await serverRows(page);

// D. item buiten de eerste 100 van de likes-pagina
await heartOf(page, 'mr-wok').scrollIntoViewIfNeeded();
await heartOf(page, 'mr-wok').click();
await page.waitForTimeout(2500);
rows = await serverRows(page);
await page.screenshot({ path: SHOTS + 'd-horeca-na-likes.png' });

// C. herladen: stand blijft
await go(page, '/horeca');
h = await heartState(page, 'akropolis');
c = await counters(page);
ok('C1 na herladen: hart blijft vol, totaal 2', h.vol === 'flex' && c.totaal === '2', JSON.stringify({ h, c }));

// E2. likes-pagina zoals hij nu in Webflow staat (één lijst van 100)
await go(page, '/heerlen-centrum-likes', 6000);
let vis = await visibleSlugs(page);
ok('E2 likes-pagina (huidige Webflow-lijst): toont alleen akropolis', JSON.stringify(vis) === '["akropolis"]', JSON.stringify(vis));
await page.screenshot({ path: SHOTS + 'e2-likes-huidig.png' });

// E. likes-pagina mét een tweede lijst (wat de aanpassing in de Designer oplevert)
const helper = await ctx.newPage();
await helper.goto(BASE + '/heerlen-centrum-likes', { waitUntil: 'domcontentloaded' });
const mainSlugs = await helper.evaluate(() => [...document.querySelectorAll('input.jetboost-list-item')].map((i) => i.value));
await helper.goto(BASE + '/horeca', { waitUntil: 'domcontentloaded' });
const extraHtml = await helper.evaluate((mainSlugs) => {
  const w = document.querySelector('[class*="jetboost-list-wrapper-"]').cloneNode(true);
  w.querySelectorAll('.w-dyn-item').forEach((it) => { const v = it.querySelector('input.jetboost-list-item')?.value; if (!v || mainSlugs.includes(v)) it.remove(); });
  w.className = 'uitgelicht-cms jetboost-list-wrapper-m3qq w-dyn-list';
  return { html: w.outerHTML, n: w.querySelectorAll('.w-dyn-item').length };
}, mainSlugs);
await helper.close();
await ctx.route(BASE + '/heerlen-centrum-likes', async (route) => {
  const res = await route.fetch();
  let body = await res.text();
  const marker = 'jetboost-list-wrapper-m3qq w-dyn-list">';
  const i = body.indexOf(marker);
  // sluit-tag van de hoofdlijst zoeken: de lijst eindigt vóór het eerstvolgende <script of </section
  const end = body.indexOf('</div></div></div>', body.lastIndexOf('role="listitem"'));
  body = body.slice(0, end) + '</div></div>' + extraHtml.html + '<div><div>' + body.slice(end + 12);
  if (ECHT) body = swap(body);
  await route.fulfill({ response: res, body });
});
await go(page, '/heerlen-centrum-likes', 6000);
vis = await visibleSlugs(page);
const layout = await page.evaluate(() => {
  const ws = [...document.querySelectorAll('[class*="jetboost-list-wrapper-"]')];
  const main = ws[0].querySelector('.w-dyn-items');
  const cards = [...main.querySelectorAll('.w-dyn-item')].filter((e) => getComputedStyle(e).display !== 'none');
  return { wrappers: ws.length, extraVerborgen: ws.slice(1).every((w) => getComputedStyle(w).display === 'none'), inHoofdraster: cards.map((e) => e.querySelector('input').value), rects: cards.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }) };
});
ok('E1 met tweede lijst (' + extraHtml.n + ' extra items): beide likes zichtbaar', JSON.stringify(vis.sort()) === '["akropolis","mr-wok"]', JSON.stringify(vis));
ok('E3 beide kaartjes in één raster, naast elkaar', layout.wrappers === 2 && layout.extraVerborgen && layout.inHoofdraster.length === 2 && layout.rects[0][1] === layout.rects[1][1] && layout.rects[0][2] === layout.rects[1][2], JSON.stringify(layout));
await page.screenshot({ path: SHOTS + 'e-likes-twee-lijsten.png' });
// omklappen van het verhuisde kaartje
const flip = await page.evaluate(async () => {
  const item = [...document.querySelectorAll('.w-dyn-item')].find((e) => e.querySelector('input.jetboost-list-item')?.value === 'mr-wok');
  const btn = item.querySelector('[data-flip-btn]'); const wrap = item.querySelector('.flipcard-wrapper');
  if (!btn || !wrap) return { knop: !!btn, wrap: !!wrap };
  const before = getComputedStyle(wrap).transform; btn.click(); await new Promise((r) => setTimeout(r, 1500));
  return { voor: before, na: getComputedStyle(wrap).transform };
});
ok('E4 verhuisd kaartje klapt nog om', flip.voor !== undefined && flip.voor !== flip.na, JSON.stringify(flip));
await page.screenshot({ path: SHOTS + 'e4-omgeklapt.png' });

// F. ontliken op de likes-pagina
await go(page, '/heerlen-centrum-likes', 6000);
await heartOf(page, 'akropolis').click();
await page.waitForTimeout(2500);
vis = await visibleSlugs(page);
c = await counters(page);
ok('F1 ontliken op de likes-pagina: kaartje weg, totaal 1', JSON.stringify(vis) === '["mr-wok"]' && c.totaal === '1', JSON.stringify({ vis, c }));
rows = await serverRows(page);
await ctx.unroute(BASE + '/heerlen-centrum-likes');

// G. de andere drie lijsten
for (const [path, likesPath, key, dbname] of [['/woonboulevard', '/woonboulevard-likes', 'vwpm', 'woonboulevard'], ['/streetart', '/streetart-likes', 'vok4', 'streetart'], ['/events', '/evenementen-likes', 'v4dv', 'events']]) {
  await go(page, path);
  const t = page.locator(`[class*="jetboost-toggle-favorite-${key}"]`).first();
  const n = await page.locator(`[class*="jetboost-toggle-favorite-${key}"]`).count();
  if (!n) { ok(`G ${path}: hartje van lijst ${key} gevonden`, false, 'geen toggle'); continue; }
  const slug = await t.evaluate((el) => (el.closest('.w-dyn-item') || el.closest('[role="listitem"]'))?.querySelector('input.jetboost-list-item')?.value);
  await t.scrollIntoViewIfNeeded();
  await t.click();
  await page.waitForTimeout(2500);
  c = await counters(page);
  ok(`G1 ${path}: like "${slug}" telt in lijst ${key}`, c[key] === '1', JSON.stringify(c));
  await page.screenshot({ path: SHOTS + 'g' + path.replace('/', '-') + '.png' });
  await go(page, likesPath, 5000);
  vis = await visibleSlugs(page);
  ok(`G2 ${likesPath}: toont precies "${slug}"`, JSON.stringify(vis) === JSON.stringify([slug]), JSON.stringify(vis));
  await page.screenshot({ path: SHOTS + 'g' + likesPath.replace('/', '-') + '.png' });
  rows = await serverRows(page);
}

// H. Duits en Engels
for (const lang of ['/de', '/en']) {
  await go(page, lang + '/horeca');
  const has = await heartOf(page, 'mr-wok').count();
  if (!has) { ok(`H ${lang}/horeca: mr-wok gevonden`, false); continue; }
  h = await heartState(page, 'mr-wok');
  c = await counters(page);
  ok(`H ${lang}/horeca: like zichtbaar, totaal 4`, h.vol === 'flex' && c.totaal === '4', JSON.stringify({ h, c }));
}
await go(page, '/de/heerlen-centrum-likes', 5000);
vis = await visibleSlugs(page);
ok('H3 /de/heerlen-centrum-likes filtert (mr-wok valt buiten de eerste 100: leeg verwacht)', vis.length === 0, JSON.stringify(vis));

// I. kaart van het centrum
await go(page, '/citymap-centrum', 9000);
const mapInfo = await page.evaluate(() => {
  const ts = [...document.querySelectorAll('[class*="jetboost-toggle-favorite-m24n"]')];
  const liked = ts.filter((t) => [...t.querySelectorAll('.item-is-favorite')].some((e) => e.style.display === 'flex'));
  return { toggles: ts.length, gevuld: liked.length, totaal: document.querySelector('.jetboost-favorites-total')?.textContent };
});
ok('I citymap-centrum: hartjes aangestuurd, totaal 4', mapInfo.toggles > 0 && mapInfo.totaal === '4', JSON.stringify(mapInfo));
await page.screenshot({ path: SHOTS + 'i-citymap.png' });

// J. likes-menu in de navigatie
await go(page, '/');
const trig = page.locator('.likes-trigger').first();
if (await trig.count()) { await trig.click().catch(() => {}); await page.waitForTimeout(1800); }
await page.screenshot({ path: SHOTS + 'j-likes-menu.png' });
c = await counters(page);
ok('J home: tellers per lijst 1/1/1/1, totaal 4', c.totaal === '4' && c.m24n === '1' && c.vwpm === '1' && c.vok4 === '1' && c.v4dv === '1', JSON.stringify(c));

// L. opruimen: alles ontliken, server leeg
await page.evaluate(() => { const all = window.HDLikes.getAll(); Object.keys(all).forEach((id) => all[id].slice().forEach((s) => window.HDLikes.toggle(id, s))); });
await page.waitForTimeout(4000);
rows = await serverRows(page);
c = await counters(page);
c = await counters(page);
ok('L opgeruimd: tellers terug op 0', c.totaal === '0', JSON.stringify(c));
ok('M bewaren uit: nooit verkeer naar Supabase', SYNC_AAN || log.sb.length === 0, log.sb.length + ' verzoeken');
ok('N geen meldingen van hd-likes in de console', SYNC_AAN || log.dbg.length === 0, log.dbg.slice(0,2).join(' ; '));
console.log('consolefouten (alle scripts, ter info):', [...new Set(log.err)].slice(0, 8));
await ctx.close();

// ---------------------------------------------------------------- telefoon
const m = await newCtx({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
const mp = await m.newPage();
const mlog = { err: [], dbg: [], sb: [] };
watch(mp, mlog);
await go(mp, '/horeca');
await heartOf(mp, 'akropolis').scrollIntoViewIfNeeded();
await heartOf(mp, 'akropolis').tap();
await mp.waitForTimeout(1500);
h = await heartState(mp, 'akropolis');
c = await counters(mp);
ok('K1 telefoon (390 px): tik op hartje werkt', h.vol === 'flex' && c.totaal === '1', JSON.stringify({ h, c }));
await mp.screenshot({ path: SHOTS + 'k-telefoon-horeca.png' });
await go(mp, '/heerlen-centrum-likes', 5000);
vis = await visibleSlugs(mp);
ok('K2 telefoon: likes-pagina toont akropolis', JSON.stringify(vis) === '["akropolis"]', JSON.stringify(vis));
await mp.screenshot({ path: SHOTS + 'k-telefoon-likes.png' });
await mp.evaluate(() => { const all = window.HDLikes.getAll(); Object.keys(all).forEach((id) => all[id].slice().forEach((s) => window.HDLikes.toggle(id, s))); });
await mp.waitForTimeout(4000);
rows = await serverRows(mp);
await m.close();

await browser.close();
if (ECHT) console.log('script-tags gewisseld in', gewisseld / 2, 'paginaladingen');
const bad = results.filter((r) => !r.pass);
console.log(`\n${results.length - bad.length} van ${results.length} goed` + (bad.length ? ' | FOUT: ' + bad.map((b) => b.name).join(' ; ') : ''));
