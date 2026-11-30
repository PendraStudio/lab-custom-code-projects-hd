// Welke fouten geeft de site zelf in de console, per pagina?
import { chromium } from 'playwright-core';
const BASE = process.env.BASE;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({ viewport: { width: 1512, height: 900 } });
const all = new Map();
for (const path of ['/', '/horeca', '/winkelen', '/cultuur', '/hotspots', '/streetart', '/woonboulevard', '/events', '/citymaps', '/citymap-centrum', '/citymap-woonboulevard', '/streetart-citymap', '/heerlen-centrum-likes', '/plan', '/digitale-kunst', '/de', '/en']) {
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().replace(/\s+/g, ' ').slice(0, 170)); });
  page.on('pageerror', (e) => errs.push('scriptfout: ' + e.message.replace(/\s+/g, ' ').slice(0, 170)));
  page.on('requestfailed', (r) => errs.push('verzoek mislukt: ' + r.url().slice(0, 110) + ' (' + (r.failure()?.errorText || '') + ')'));
  page.on('response', (r) => { if (r.status() >= 400) errs.push('http ' + r.status() + ': ' + r.url().slice(0, 120)); });
  await page.goto(BASE + path, { waitUntil: 'load' }).catch((e) => errs.push('laden: ' + e.message.slice(0, 80)));
  await page.waitForTimeout(5000);
  for (const e of new Set(errs)) { if (!all.has(e)) all.set(e, []); all.get(e).push(path); }
  await page.close();
}
for (const [e, pages] of [...all.entries()].sort((a, b) => b[1].length - a[1].length)) console.log(String(pages.length).padStart(2) + ' pagina(s)  ' + e + '   [' + pages.slice(0, 4).join(' ') + (pages.length > 4 ? ' …' : '') + ']');
console.log('totaal verschillende meldingen:', all.size);
await browser.close();
