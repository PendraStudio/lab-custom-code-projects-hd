// Flitsen er kaartjes in beeld voordat het filter werkt? Meet het hoogste aantal zichtbare kaartjes per beeldje,
// voor drie plekken van het script. Gebruik: node flits.mjs ../../scripts/hd-likes-webflow.js
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const SCRIPT = fs.readFileSync(process.argv[2], 'utf8');
const BASE = 'https://www.heerlendoen.nl';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
for (const plek of ['zoals jetboost nu (async geladen)', 'in de head, zonder defer', 'in de head, met defer']) {
  const ctx = await browser.newContext({ viewport: { width: 1512, height: 900 } });
  await ctx.route('**/cdn.jetboost.io/jetboost.js', (r) => r.fulfill({ contentType: 'application/javascript', body: SCRIPT }));
  if (plek !== 'zoals jetboost nu (async geladen)') {
    await ctx.route(BASE + '/heerlen-centrum-likes', async (route) => {
      const res = await route.fetch();
      let body = await res.text();
      const re = /<script id="jetboost-script"[\s\S]*?<\/script>/g;
      let n = 0;
      body = body.replace(re, () => (n++ === 0 ? `<script ${plek.includes('met defer') ? 'defer ' : ''}src="https://cdn.jetboost.io/jetboost.js"></script>` : ''));
      await route.fulfill({ response: res, body });
    });
  }
  await ctx.addInitScript(() => {
    try { localStorage.setItem('hd:likes:v1', JSON.stringify({ m24n: ['akropolis'], vwpm: [], vok4: [], v4dv: [] })); } catch (e) {}
    window.__max = 0; window.__frames = 0;
    const tick = () => {
      const items = document.querySelectorAll('[class*="jetboost-list-wrapper-"] .w-dyn-item');
      let v = 0;
      for (const it of items) if (it.offsetParent !== null) v++;
      if (v > window.__max) window.__max = v;
      window.__frames++;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const page = await ctx.newPage();
  await page.goto(BASE + '/heerlen-centrum-likes', { waitUntil: 'load' });
  await page.waitForTimeout(5000);
  const r = await page.evaluate(() => ({ hoogste: window.__max, beeldjes: window.__frames, eind: [...document.querySelectorAll('[class*="jetboost-list-wrapper-"] .w-dyn-item')].filter((e) => e.offsetParent !== null).length }));
  console.log(plek.padEnd(36), '| hoogste aantal zichtbare kaartjes in één beeldje:', r.hoogste, '| aan het eind:', r.eind, '| beeldjes gemeten:', r.beeldjes);
  await ctx.close();
}
await browser.close();
