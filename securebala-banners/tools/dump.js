// Dump the game's procedural sprites and backgrounds at native pixel size.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [,, gameFile, outDir] = process.argv;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 700 } });
  await p.route(/^https?:/, r => r.abort());
  p.on('pageerror', e => console.log('pageerror', e.message));
  await p.goto('file://' + gameFile);
  await p.waitForTimeout(1500);
  const out = await p.evaluate(() => {
    const r = {};
    const put = (k, fn) => { try { const c = fn(); r[k] = c.toDataURL(); } catch (e) { r[k + '_err'] = String(e); } };
    CH.forEach((c, i) => { put('hero' + i, () => spr(c, 0, 0)); put('hero' + i + '_run1', () => spr(c, 1, 0)); });
    put('gran', () => sprG(0));
    put('stranger', () => strSpr());
    put('police', () => polSpr());
    put('mom', () => momSpr());
    put('carrot', () => carrotSpr());
    for (let i = 0; i < 12; i++) put('item' + i, () => itemSpr(i));
    for (let i = 0; i < 6; i++) put('bg' + i, () => mkBg(i));
    return r;
  });
  for (const [k, v] of Object.entries(out)) {
    if (k.endsWith('_err')) { console.log(k, v); continue; }
    fs.writeFileSync(path.join(outDir, k + '.png'), Buffer.from(v.split(',')[1], 'base64'));
  }
  console.log(Object.keys(out).join(' '));
  await b.close();
})();
