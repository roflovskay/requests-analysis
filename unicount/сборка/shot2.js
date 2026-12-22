const { chromium, devices } = require('playwright');
(async () => {
  const [site, out] = process.argv.slice(2);
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  const fails = []; p.on('requestfailed', r => fails.push(r.url().slice(0, 60)));
  for (const h of ['top', 'catalog', 'account']) {
    await p.goto('file://' + site + '#' + h); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${out}/m_${h}.png` });
  }
  const d = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const q = await d.newPage(); await q.goto('file://' + site + '#admin'); await q.waitForTimeout(2500);
  await q.screenshot({ path: `${out}/d_admin.png` });
  await q.goto('file://' + site + '#top'); await q.waitForTimeout(2000); await q.screenshot({ path: `${out}/d_top.png` });
  console.log('failed requests:', [...new Set(fails)].slice(0, 8));
  await b.close();
})();
