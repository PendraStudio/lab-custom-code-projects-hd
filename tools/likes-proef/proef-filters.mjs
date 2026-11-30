// Proef van zoeken en filters. De kaartjes krijgen in deze browser het attribuut data-filter
// (uit de CMS-export), zoals de aanpassing in de Designer dat straks doet. Aan Webflow verandert niets.
//   node proef-filters.mjs <pad naar hd-zoeken-filters-webflow.js>      BASE=... kiest het adres
//   node proef-filters.mjs live      niets wisselen: test het script en de data-filter die het adres zelf uitlevert
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const LIVE = process.argv[2] === 'live'; // niets wisselen: test wat het adres zelf uitlevert
const SCRIPT = LIVE ? '' : fs.readFileSync(process.argv[2], 'utf8');
const MAP = JSON.parse(fs.readFileSync(new URL('./filterwaarden.json', import.meta.url), 'utf8'));
const BASE = (process.env.BASE || 'https://heerlendoenlive.webflow.io').replace(/\/$/, '');
const HOST = new URL(BASE).hostname;
const SHOTS = new URL('./shots-filters/', import.meta.url).pathname;
fs.mkdirSync(SHOTS, { recursive: true });
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const results = [];
const ok = (name, pass, detail = '') => { results.push({ name, pass }); console.log((pass ? 'GOED  ' : 'FOUT  ') + name + (detail ? '  | ' + detail : '')); };
const browser = await chromium.launch({ channel: 'chrome', headless: true });

async function ctxMet({ data = true, ...opts } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1512, height: 900 }, ...opts });
  if (LIVE) return ctx;
  await ctx.route('https://proef.invalid/hd-zoeken-filters-webflow.js', (r) => r.fulfill({ contentType: 'application/javascript', body: SCRIPT }));
  await ctx.route((url) => url.hostname === HOST, async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const res = await route.fetch();
    let body = await res.text();
    if (data) body = body.replace(/class="jetboost-list-item" value="([^"]+)"/g, (m, slug) => `${m} data-filter="${esc(MAP[slug] || '')}"`);
    body = body.replace('</head>', '<script defer src="https://proef.invalid/hd-zoeken-filters-webflow.js"></script></head>');
    await route.fulfill({ response: res, body });
  });
  return ctx;
}
const go = async (page, path, wait = 4500) => { await page.goto(BASE + path, { waitUntil: 'load' }); await page.waitForTimeout(wait); };
const snap = (page) => page.evaluate(() => {
  const all = [...document.querySelectorAll('[class*="jetboost-list-wrapper-"] .w-dyn-item')].filter((e) => e.querySelector('input.jetboost-list-item'));
  const uniq = [...new Set(all)];
  const vis = uniq.filter((e) => getComputedStyle(e).display !== 'none' && e.offsetParent !== null);
  return { totaal: uniq.length, zichtbaar: vis.length, slugs: vis.map((e) => e.querySelector('input.jetboost-list-item').value), waarden: [...new Set(vis.map((e) => e.querySelector('[data-filter]')?.getAttribute('data-filter')))], actief: [...document.querySelectorAll('.sub-filter-btn.jetboost-filter-active')].map((b) => b.textContent.trim()), scrollY: Math.round(scrollY), url: location.href };
});
const knop = (page, tekst) => page.locator('.sub-filter-btn', { hasText: tekst }).first();
const verwacht = async (page, waarde) => page.evaluate((w) => [...new Set([...document.querySelectorAll('[class*="jetboost-list-wrapper-"] .w-dyn-item')])].filter((it) => it.querySelector('input.jetboost-list-item') && (it.querySelector('[data-filter]')?.getAttribute('data-filter') || '').toLowerCase() === w.toLowerCase()).length, waarde);

// ---------------- horeca, desktop
const ctx = await ctxMet();
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message.slice(0, 140)));
await go(page, '/horeca');
let s = await snap(page);
ok('A1 script draait, kaartjes hebben data-filter', await page.evaluate(() => window.HDFilters && window.HDFilters.state().data), JSON.stringify({ totaal: s.totaal }));
ok('A2 start neutraal: geen knop actief, alles zichtbaar', s.actief.length === 0 && s.zichtbaar === s.totaal, JSON.stringify({ actief: s.actief, z: s.zichtbaar, t: s.totaal }));
await page.screenshot({ path: SHOTS + 'a-horeca-neutraal.png' });

// zoeken
const zoek = page.locator('input[class*="jetboost-list-search-input-"]').first();
await zoek.scrollIntoViewIfNeeded();
await zoek.click();
await page.keyboard.type('pizza', { delay: 50 });
await page.waitForTimeout(700);
s = await snap(page);
const allePizza = await page.evaluate(() => [...document.querySelectorAll('[class*="jetboost-list-wrapper-"] .w-dyn-item')].filter((e) => getComputedStyle(e).display !== 'none').every((e) => e.textContent.toLowerCase().includes('pizza')));
ok('B1 zoeken "pizza": minder kaartjes, allemaal met pizza', s.zichtbaar > 0 && s.zichtbaar < s.totaal && allePizza, `${s.zichtbaar} van ${s.totaal}: ${s.slugs.join(', ')}`);
await page.screenshot({ path: SHOTS + 'b-horeca-zoek-pizza.png' });
await page.keyboard.press('Enter');
await page.waitForTimeout(800);
ok('B2 Enter in het zoekveld verstuurt geen formulier', (await snap(page)).url === BASE + '/horeca' && await page.locator('.w-form-done:visible, .w-form-fail:visible').count() === 0, page.url());
await zoek.fill('CAFÉ');
await page.waitForTimeout(700);
s = await snap(page);
ok('B3 hoofdletters en accenten maken niet uit ("CAFÉ")', s.zichtbaar > 0 && s.zichtbaar < s.totaal, `${s.zichtbaar} van ${s.totaal}`);
await zoek.fill('zzzqqq');
await page.waitForTimeout(700);
ok('B4 geen treffer: nul kaartjes', (await snap(page)).zichtbaar === 0);
await zoek.fill('');
await page.waitForTimeout(700);
s = await snap(page);
ok('B5 zoekveld leeg: alles terug', s.zichtbaar === s.totaal, `${s.zichtbaar} van ${s.totaal}`);

// filteren met echte muisklikken
const y0 = (await snap(page)).scrollY;
const nQuick = await verwacht(page, 'Quick Bites');
await knop(page, 'Quick Bites').click();
await page.waitForTimeout(700);
s = await snap(page);
ok('C1 knop "Quick Bites": precies die kaartjes', s.zichtbaar === nQuick && nQuick > 0 && s.waarden.length === 1 && s.waarden[0] === 'Quick Bites', `${s.zichtbaar} zichtbaar, verwacht ${nQuick}: ${s.slugs.join(', ')}`);
ok('C2 alleen die knop is actief', JSON.stringify(s.actief) === '["Quick Bites"]', JSON.stringify(s.actief));
ok('C3 pagina springt niet en adres blijft schoon', s.scrollY === y0 && s.url === BASE + '/horeca', JSON.stringify({ y0, y: s.scrollY, url: s.url }));
await page.screenshot({ path: SHOTS + 'c-horeca-quick-bites.png' });
const nRest = await verwacht(page, 'Restaurant');
await knop(page, 'Restaurant').click();
await page.waitForTimeout(700);
s = await snap(page);
ok('C4 andere knop: wisselt naar "Restaurant"', s.zichtbaar === nRest && JSON.stringify(s.actief) === '["Restaurant"]', `${s.zichtbaar} zichtbaar, verwacht ${nRest}`);
await zoek.fill('pizza');
await page.waitForTimeout(700);
const s2 = await snap(page);
ok('C5 filter en zoeken samen', s2.zichtbaar <= s.zichtbaar && s2.waarden.every((w) => w === 'Restaurant'), `${s2.zichtbaar}: ${s2.slugs.join(', ')}`);
await zoek.fill('');
await page.waitForTimeout(500);
await knop(page, 'Restaurant').click();
await page.waitForTimeout(700);
s = await snap(page);
ok('C6 nog een keer klikken: alles terug, geen knop actief', s.zichtbaar === s.totaal && s.actief.length === 0, JSON.stringify({ z: s.zichtbaar, t: s.totaal, actief: s.actief }));
const nCafe = await verwacht(page, 'Cafés & Bars');
await knop(page, 'Cafés & Bars').click();
await page.waitForTimeout(700);
s = await snap(page);
ok('C7 knop met & en accent ("Cafés & Bars")', s.zichtbaar === nCafe && nCafe > 0, `${s.zichtbaar} zichtbaar, verwacht ${nCafe}`);

// de andere pagina's
for (const [path, label, waarde] of [['/winkelen', 'Fashion', 'Fashion'], ['/cultuur', 'Theater', 'Theater'], ['/hotspots', 'Kerken', 'Kerken'], ['/woonboulevard', 'VERLICHTING', 'VERLICHTING'], ['/woonboulevard', 'WONEN & SLAPEN', 'WONEN & SLAPEN'], ['/streetart', 'MURALS', 'Mural'], ['/streetart', 'BEELDEN', 'Sculpturen'], ['/de/horeca', 'Quick Bites', 'Quick Bites'], ['/en/winkelen', 'Speciaalzaken', 'Speciaalzaken']]) {
  await go(page, path, 3500);
  const n = await verwacht(page, waarde);
  const k = knop(page, label);
  if (!(await k.count())) { ok(`D ${path} knop "${label}"`, false, 'knop niet gevonden'); continue; }
  await k.scrollIntoViewIfNeeded();
  await k.click();
  await page.waitForTimeout(700);
  s = await snap(page);
  ok(`D ${path} knop "${label}": ${n} kaartje(s)`, s.zichtbaar === n && n > 0 && s.actief.length === 1, `${s.zichtbaar} zichtbaar, verwacht ${n}, actief ${JSON.stringify(s.actief)}`);
  if (path === '/woonboulevard' && label === 'VERLICHTING') await page.screenshot({ path: SHOTS + 'd-woonboulevard-verlichting.png' });
}
// knoppen op de kaart mogen niet gekaapt worden
await go(page, '/citymap-centrum', 7000);
ok('E kaartpagina: script kaapt de kaartfilters niet', await page.evaluate(() => { const st = window.HDFilters ? window.HDFilters.state() : null; return !st || st.filter === null; }));
ok('F geen scriptfouten', errs.filter((e) => /HDFilters|hd-zoeken/.test(e)).length === 0, [...new Set(errs)].slice(0, 3).join(' ; '));
await ctx.close();

// ---------------- zonder data-filter (alleen zinvol als de proef zelf het attribuut toevoegt)
if (!LIVE) {
const c2 = await ctxMet({ data: false });
const p2 = await c2.newPage();
await go(p2, '/horeca');
const voor = await snap(p2);
await knop(p2, 'Quick Bites').click();
await p2.waitForTimeout(700);
s = await snap(p2);
ok('G1 zonder data-filter: knop verbergt niets en de knoppen blijven zoals ze zijn', s.zichtbaar === s.totaal && s.actief.length === voor.actief.length && s.scrollY === voor.scrollY, JSON.stringify({ z: s.zichtbaar, t: s.totaal, actief: s.actief.length }));
await p2.locator('input[class*="jetboost-list-search-input-"]').first().fill('pizza');
await p2.waitForTimeout(700);
s = await snap(p2);
ok('G2 zonder data-filter: zoeken werkt wel', s.zichtbaar > 0 && s.zichtbaar < s.totaal, `${s.zichtbaar} van ${s.totaal}`);
await c2.close();
}

// ---------------- telefoon
const c3 = await ctxMet({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const p3 = await c3.newPage();
await go(p3, '/horeca');
const nM = await verwacht(p3, 'Restaurant');
await knop(p3, 'Restaurant').scrollIntoViewIfNeeded();
await knop(p3, 'Restaurant').tap();
await p3.waitForTimeout(800);
s = await snap(p3);
ok('H1 telefoon (390 px): tik op "Restaurant" filtert', s.zichtbaar === nM && s.actief.length === 1, `${s.zichtbaar} zichtbaar, verwacht ${nM}`);
await p3.screenshot({ path: SHOTS + 'h-telefoon-filter.png' });
const heart = p3.locator('[class*="jetboost-toggle-favorite-"]:visible').first();
await heart.scrollIntoViewIfNeeded();
await heart.tap();
await p3.waitForTimeout(800);
ok('H2 liken werkt naast het filter', await p3.evaluate(() => document.querySelector('.jetboost-favorites-total')?.textContent.trim() === '1'));
await p3.evaluate(() => { if (window.HDLikes) { const all = window.HDLikes.getAll(); Object.keys(all).forEach((id) => all[id].slice().forEach((x) => window.HDLikes.toggle(id, x))); } });
await c3.close();

await browser.close();
const bad = results.filter((r) => !r.pass);
console.log(`\n${results.length - bad.length} van ${results.length} goed` + (bad.length ? ' | FOUT: ' + bad.map((b) => b.name).join(' ; ') : ''));
