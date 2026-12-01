const { chromium } = require('playwright');
const [,, gameFile, out] = process.argv;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 900, height: 600 } });
  await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + gameFile); await p.waitForTimeout(2500);
  await p.screenshot({ path: out + '/splash.png' });
  const r = await p.evaluate(() => { const c = document.createElement('canvas'); logo(c); return c.toDataURL(); });
  require('fs').writeFileSync(out + '/logo_glyph.png', Buffer.from(r.split(',')[1], 'base64'));
  const t = await p.evaluate(() => [...document.querySelectorAll('h1,.brand,.ttl,#s-splash *')].slice(0,12).map(e => e.tagName + '.' + e.className + ':' + (e.textContent||'').trim().slice(0,40) + ' | ' + getComputedStyle(e).fontFamily + ' ' + getComputedStyle(e).color));
  console.log(t.join('\n')); await b.close();
})();
