// Real-browser test for /break-the-spell: plays the whole game, checks privacy (no storage, no cookies,
// no network beyond fonts), and screenshots key screens.
//   perl scripts/serve.pl . 8099 &
//   NODE_PATH=$(npm root -g) node scripts/test-break-the-spell.js [outdir]
const { chromium } = require('playwright');
const out = process.argv[2] || '/tmp';
const base = 'http://127.0.0.1:8099';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [], reqs = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', r => reqs.push(r.url()));
  const fail = [];
  const check = (c, m) => { if (!c) { fail.push(m); console.log('FAIL', m); } };
  await page.goto(base + '/break-the-spell');
  await page.screenshot({ path: out + '/bts-1-welcome.png' });
  await page.click('[data-act=solo]');
  for (let i = 0; i < 3; i++) { await page.click('[data-act=meetnext]'); }
  await page.screenshot({ path: out + '/bts-2-rod.png' });
  await page.click('[data-act=cast]');
  await page.click('[data-k=run]'); await page.click('[data-k=fight]'); await page.click('[data-k=look]');
  await page.screenshot({ path: out + '/bts-3-rodwin.png' });
  await page.click('[data-act=tomap]');
  await page.screenshot({ path: out + '/bts-4-map.png' });
  async function playSpell(i, shot) {
    await page.click('[data-act=spell][data-i="' + i + '"]');
    await page.click('[data-act=startspell]');
    // move 1
    for (let k = 0; k < 3; k++) { await page.click('[data-act=breath]'); await page.waitForSelector('[data-act=breath]:not([disabled])', { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(5000); }
    if (shot) { await page.screenshot({ path: out + '/bts-5-move1.png' }); }
    const right = async (key) => { // click the right option: find the button whose index is 0
      await page.click('[data-act=pick][data-key="' + key + '"][data-i="0"]');
    };
    await right('f'); await page.click('[data-act=next]');
    await right('s'); if (shot) { await page.screenshot({ path: out + '/bts-6-gavel.png' }); } await page.click('[data-act=gavel]'); await page.click('[data-act=next]');
    await page.click('[data-act=pick][data-key="t"][data-i="1"]'); await right('t'); await page.click('[data-act=next]');
    await page.click('[data-act=named]');
    const real = await page.evaluate(() => 3);
    for (let c = 0; c < 4; c++) {
      await page.click('.tcard[data-act=tcard]');
      const isReal = (await page.evaluate(() => document.querySelector('.tcard.sel').textContent)).match(/stomach|hurts|want it|disappointed/);
      await page.click(isReal ? '[data-act=honor]' : '[data-act=objection]');
      if (shot && c === 1) { await page.screenshot({ path: out + '/bts-7-testimony.png' }); }
    }
    await page.click('[data-act=next]');
    await right('l');
    for (let p = 0; p < 3; p++) { await page.click('[data-act=hold]'); }
    await page.click('[data-act=next]');
    await page.waitForSelector('.curtain');
    await page.waitForTimeout(2000);
    if (shot) { await page.screenshot({ path: out + '/bts-8-spellwin.png' }); }
    await page.click('[data-act=tomap]');
  }
  await playSpell(0, true);
  await playSpell(1, false);
  await page.screenshot({ path: out + '/bts-9-map2.png' });
  await page.click('[data-act=finale]');
  await page.screenshot({ path: out + '/bts-10-finale.png' });
  for (let h = 0; h < 7; h++) {
    await page.click('.head[data-act=head]');
    const n = await page.evaluate(() => document.querySelector('.head.sel .n').textContent);
    const idx = parseInt(n, 10) - 1;
    await page.click('[data-act=truth][data-i="' + idx + '"]');
  }
  await page.waitForSelector('[data-act=card]');
  await page.click('[data-act=card]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: out + '/bts-11-card.png' });
  const light = await page.textContent('#light');
  console.log('Final Light:', light);
  check(parseInt(light, 10) > 0, 'light counter should be positive');
  // privacy
  const storage = await page.evaluate(() => ({ ls: localStorage.length, ss: sessionStorage.length, ck: document.cookie }));
  check(storage.ls === 0 && storage.ss === 0 && storage.ck === '', 'no storage or cookies');
  const bad = reqs.filter(u => !/127\.0\.0\.1|fonts\.(googleapis|gstatic)\.com|^data:/.test(u));
  check(bad.length === 0, 'unexpected network requests: ' + bad.join(', '));
  check(errors.length === 0, 'page errors: ' + errors.join(' | '));
  await page.click('[data-act=tomap]');
  await page.click('[data-act=teacher]'); await page.screenshot({ path: out + '/bts-12-teacher.png' });
  await browser.close();
  console.log(fail.length ? 'FAILED' : 'OK: break-the-spell test passed');
  process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
