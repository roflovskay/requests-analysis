// Build SecureBala carousel banners: HTML per banner/lang/format -> PNG via Playwright.
// Usage: node src/build.js            (from securebala-banners/)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const COPY = require('./copy');

const ROOT = path.resolve(__dirname, '..');
const OUT_HTML = path.join(ROOT, 'html');
const OUT_PNG = path.join(ROOT, 'png');
const QR = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/qr.json'), 'utf8'));

// ---------------- geometry ----------------
const FMT = {
  feed:  { w: 1080, h: 1350, top: 80,  h1: 96,  sub: 42, parkTop: 870,  feet: 1300, foot: 64 },
  story: { w: 1080, h: 1920, top: 250, h1: 96,  sub: 42, parkTop: 1190, feet: 1620, foot: 270 },
};
const PAVE_ROW = 108, PARK_SCALE = 3;      // paving starts at row 108 of the 360x160 park
const ADULT = 15, KID = 10;                // integer sprite scales (28x40 source); adults 1.5x the kid
const CELL = KID;                          // pixel grid of every framed element = one kid-sprite pixel
const LH1 = 1.04, LSUB = 1.28;

const C = { ink: '#0B0D26', lime: '#E8F56B', pink: '#F09AD6', white: '#FFFFFF', cobalt: '#3047A8' };

// ---------------- pixel maps ----------------
const MAP = {
  // "?" for the lime bubble (drawn at 2 cells per map pixel)
  q: ['.####.', '##..##', '....##', '...##.', '..##..', '..##..', '......', '..##..'],
  // candy offered by the stranger: ink outline, lime wrapper ends, pink body
  candy: ['OO.OOOOO.OO', 'OLOPPPPPOLO', 'OLLPPWPPLLO', 'OLOPPPPPOLO', 'OO.OOOOO.OO'],
  // phone in the kid's hand; colours from the game's own phone icon (drawWho 'phone')
  phone: ['#####', '#ggg#', '#www#', '#ppw#', '#www#', '#####'],
  check: ['......##', '.....##.', '##..##..', '.####...', '..##....'],
  arrow: ['....#....', '....##...', '########.', '#########', '########.', '....##...', '....#....'],
};
const mapAttr = (rows, cell, colors) =>
  `data-map="${rows.join('|')}" data-cell="${cell}" data-colors='${JSON.stringify(colors)}'`;

// ---------------- helpers ----------------
// no-break space before an em dash keeps the dash off the start of a line (characters unchanged otherwise)
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/ —/g, '\u00A0—');
// last opaque row of every 28x40 game sprite is row 38, so its bottom edge sits at 39*s
const spriteTop = (s, feet) => feet - 39 * s;
function sprite(file, s, left, feet) {
  return `<img class="px" src="../assets/${file}" alt="" style="width:${28 * s}px;height:${40 * s}px;left:${left}px;top:${spriteTop(s, feet)}px">`;
}
const at = (left, top, attrs) => `<span style="position:absolute;left:${left}px;top:${top}px" ${attrs}></span>`;
const arrow = () => `<span ${mapAttr(MAP.arrow, 4, { '#': C.lime })}></span>`;
const cta = t => `<div class="cta">${esc(t)}${arrow()}</div>`;
function logo(big) {
  const s = big ? 2 : 1;
  return `<div class="logo pf" data-fill="${C.ink}" data-cell="${CELL}" style="${big ? 'flex-direction:column;gap:10px;padding:24px 28px 26px;' : ''}">
    <img class="px" src="../assets/logo_glyph.png" alt="" style="position:static;width:${56 * s}px;height:${74 * s}px">
    <span class="wm" style="${big ? 'font-size:46px' : ''}"><b>Secure</b><i>Bala</i></span></div>`;
}
function scene(f) {
  return `<div class="ground" style="--pave-top:${f.parkTop + PAVE_ROW * PARK_SCALE}px"></div>
  <img class="px park" src="../assets/park_cobalt_shift.png" alt="" style="--park-top:${f.parkTop}px">`;
}
function page(f, lang, body, title) {
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<title>${esc(title)}</title>
<link rel="stylesheet" href="../src/style.css">
<style>:root{--w:${f.w}px;--h:${f.h}px;--top:${f.top}px;--h1:${f.h1}px;--sub:${f.sub}px;--foot:${f.foot}px}
.stamp.pf,.button.pf{position:relative}</style>
</head><body><main class="art">${body}</main>
<script src="../src/pixel.js"></script></body></html>`;
}
const kidLeft = 540 - 14 * KID;                            // sprite centre column is 14
const kidHead = f => f.feet - (39 - 7) * KID;              // first opaque row of the kid sprite is 7

// ---------------- banners ----------------
function b1(t, f, lang) {
  const strL = 0;                                          // silhouette visible x 45..375, kid from 410
  const head = kidHead(f);
  return page(f, lang, `
  ${scene(f)}
  <section class="copy">
    <h1>${esc(t.quote)} <span class="lime">${esc(t.ask)}</span></h1>
    <p class="sub">${esc(t.sub)}</p>
  </section>
  ${sprite('stranger_silhouette.png', ADULT, strL, f.feet)}
  ${at(strL + 20 * ADULT, spriteTop(ADULT, f.feet) + 33 * ADULT - 34, mapAttr(MAP.candy, CELL, { O: C.ink, L: C.lime, P: C.pink, W: C.white }))}
  ${sprite('hero0.png', KID, kidLeft, f.feet)}
  <div class="bubble pf" data-fill="${C.lime}" data-outline="${C.ink}" data-cell="${CELL}" data-tail="0.3,-1"
       style="left:484px;bottom:${f.h - (head - 40)}px;padding:40px 56px">
    <span style="display:block" ${mapAttr(MAP.q, 2 * CELL, { '#': C.ink })}></span></div>
  ${cta(t.cta)}
  ${logo(false)}`, 'SecureBala 1');
}

function b2(t, f, lang) {
  const head = kidHead(f);
  const scale = 1.15, scrW = Math.round(522 * scale), scrH = Math.round(270 * scale);   // crop of the game screen
  const padX = 28, padY = 24, phW = 660;
  const phL = (1080 - phW) / 2;
  const copyEnd = f.top + f.h1 * LH1 * 2 + 36 + f.sub * LSUB * 4;
  const phT = Math.round(Math.max(copyEnd + 56, head - 400 - 18));
  const lng = lang === 'kk' ? 'kk' : 'ru';
  return page(f, lang, `
  ${scene(f)}
  <section class="copy">
    <h1><span class="stamp pf" data-fill="${C.lime}" data-outline="${C.ink}" data-cell="${CELL}">${esc(t.stamp)}</span> ${esc(t.head)}</h1>
    <p class="sub">${esc(t.sub)}</p>
  </section>
  <div class="phone pf" data-fill="${C.ink}" data-cell="${CELL}" style="left:${phL}px;top:${phT}px;padding:${padY}px ${padX}px">
    <div class="screen" style="width:${scrW}px;height:${scrH}px"><img src="../assets/quiz_${lng}.png" alt=""></div>
  </div>
  <div class="badge pf" data-fill="${C.lime}" data-outline="${C.ink}" data-cell="${CELL}"
       style="left:${phL + padX + Math.round(460 * scale) - 40}px;top:${phT + padY + Math.round(147 * scale) - 40}px;padding:22px 16px">
    <span style="display:block" ${mapAttr(MAP.check, 6, { '#': C.ink })}></span></div>
  <div class="toast" style="left:${1000 - 440}px;top:${phT - 44}px;width:440px"><img src="../assets/stars_${lng}.png" alt=""></div>
  ${sprite('hero0.png', KID, kidLeft, f.feet)}
  <div class="bubble pf" data-fill="${C.white}" data-outline="${C.ink}" data-cell="${CELL}" data-tail="0.15,0,l"
       style="left:700px;top:${head - 10}px;width:300px;padding:20px 24px 24px;font-size:28px;line-height:1.2">${esc(t.bubble)}</div>
  ${cta(t.cta)}
  ${logo(false)}`, 'SecureBala 2');
}

function b3(t, f, lang, print) {
  const momL = 5;                                          // mom visible x 50..380, kid from 410
  const qrCell = 6, qrN = QR.length;
  const qr = `<svg width="${qrN * qrCell}" height="${qrN * qrCell}" viewBox="0 0 ${qrN} ${qrN}" shape-rendering="crispEdges" style="display:block">
    <path fill="${C.ink}" d="${QR.map((r, y) => [...r].map((c, x) => c === '1' ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')}"/></svg>`;
  return page(f, lang, `
  ${scene(f)}
  <section class="copy">
    <h1>${esc(t.head)}</h1>
    <p class="sub">${esc(t.sub)}</p>
    <div style="margin-top:76px;display:flex;justify-content:space-between;align-items:flex-start;gap:40px">
      <div style="position:relative;display:inline-block;margin-top:${print ? 24 : 0}px">
        <div class="button pf" data-fill="${C.lime}" data-outline="${C.ink}" data-cell="${CELL}" style="display:inline-block;font-size:38px;padding:30px 40px 34px">${esc(print ? t.buttonPrint : t.button)}</div>
        <span class="stamp pf" data-fill="${C.lime}" data-outline="${C.ink}" data-cell="${CELL}"
              style="position:absolute;right:-36px;top:-60px;font-size:44px;transform:rotate(8deg)">${esc(t.stamp)}</span>
      </div>
      ${print ? `<div class="pf qr" data-fill="${C.white}" data-outline="${C.ink}" data-cell="${CELL}"
        style="position:relative;flex:none;padding:30px 30px 22px;color:${C.ink};text-align:center">
        ${qr}<div style="margin-top:14px;font-weight:800;font-size:20px;line-height:1.25">infosecurebala-eng.github.io<br>/SecureBala</div></div>` : ''}
    </div>
  </section>
  ${sprite('mom.png', ADULT, momL, f.feet)}
  ${sprite('hero0.png', KID, kidLeft, f.feet)}
  ${at(kidLeft + 20 * KID - 4, spriteTop(KID, f.feet) + 30 * KID - 16, mapAttr(MAP.phone, CELL, { '#': C.ink, g: '#7dffb2', w: '#e8f0ff', p: '#ff9ab0' }))}
  ${logo(true)}`, 'SecureBala 3');
}


// ---------------- extra creatives (v2 slides 14 and 17) ----------------
const qrSvg = (cell) => `<svg width="${QR.length * cell}" height="${QR.length * cell}" viewBox="0 0 ${QR.length} ${QR.length}" shape-rendering="crispEdges" style="display:block">
    <path fill="${C.ink}" d="${QR.map((r, y) => [...r].map((c, x) => c === '1' ? `M${x} ${y}h1v1h-1z` : '').join('')).join('')}"/></svg>`;
MAP.pointer = ['........PP', '........PP', '.......#..', '......#...', '.....#....', '....#.....', '...#......', '..#.......', '.#........', '#.........'];

// A/B variant B: the child explains a rule, the parent listens.
function b1B(t, f, lang) {
  const momL = 5, head = kidHead(f);
  const handX = kidLeft + 22 * KID, handY = spriteTop(KID, f.feet) + 31 * KID;
  return page(f, lang, `
  ${scene(f)}
  <section class="copy">
    <h1>${esc(t.head)}</h1>
    <p class="sub">${esc(t.sub)}</p>
    ${cta(t.cta).replace('class="cta"', 'class="cta" style="position:static;margin-top:36px"')}
  </section>
  ${sprite('mom.png', ADULT, momL, f.feet)}
  ${sprite('hero0.png', KID, kidLeft, f.feet)}
  ${at(handX - 10, handY - 10 * CELL + 10, mapAttr(MAP.pointer, CELL, { '#': C.white, P: C.pink }))}
  <span class="stamp pf" data-fill="${C.lime}" data-outline="${C.ink}" data-cell="${CELL}"
        style="position:absolute;left:720px;top:${head - 150}px;font-size:64px">${esc(t.stamp)}</span>
  ${logo(false)}`, 'SecureBala A/B — B');
}

// Sticker "Білемін! Знаю!" for the child.
function sticker(text, f, lang) {
  return page(f, lang, `
  <div class="pf" data-fill="${C.lime}" data-outline="${C.ink}" data-cell="20"
       style="left:120px;top:120px;width:840px;height:840px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px">
    <img class="px" src="../assets/hero0.png" alt="" style="position:static;width:${28 * 14}px;height:${40 * 14}px;margin-top:-80px">
    <div style="font-weight:900;font-size:92px;line-height:1;color:${C.ink};text-align:center;letter-spacing:-0.01em">${esc(text)}</div>
  </div>`, 'SecureBala sticker');
}

// A6 leaflet for the parent after the lesson, with the kindergarten QR.
function leaflet(text, f, lang) {
  return page(f, lang, `
  ${scene(f)}
  <section class="copy"><h1 style="font-size:${f.h1}px">${esc(text)}</h1>
  <div class="pf" data-fill="${C.white}" data-outline="${C.ink}" data-cell="${CELL}"
       style="position:relative;display:inline-block;margin-top:48px;padding:30px 30px 22px;color:${C.ink};text-align:center">
    ${qrSvg(8)}<div style="margin-top:14px;font-weight:800;font-size:22px;line-height:1.25">infosecurebala-eng.github.io<br>/SecureBala</div></div></section>
  ${sprite('hero0.png', KID, 360, f.feet)}
  ${logo(false)}`, 'SecureBala leaflet');
}

// ---------------- jobs ----------------
const jobs = [];
for (const [code, t] of Object.entries(COPY)) {
  if (code === 'extra') continue;
  for (const fmt of ['feed', 'story']) {
    const f = FMT[fmt];
    jobs.push({ name: `b1_${code}_${fmt}`, html: b1(t.b1, f, t.lang), f });
    jobs.push({ name: `b2_${code}_${fmt}`, html: b2(t.b2, f, t.lang), f });
    jobs.push({ name: `b3_${code}_${fmt}`, html: b3(t.b3, f, t.lang, false), f });
  }
  jobs.push({ name: `b3_${code}_print`, html: b3(t.b3, FMT.feed, t.lang, true), f: FMT.feed, dpr: 3 });
}

{
  const X = COPY.extra;
  jobs.push({ name: 'ab_B_ru_feed', html: b1B(X.abB, FMT.feed, 'ru'), f: FMT.feed });
  const SQ = { w: 1080, h: 1080 };
  jobs.push({ name: 'sticker', html: sticker(X.sticker, SQ, 'kk'), f: SQ });
  const A6 = { w: 1080, h: 1528, top: 80, h1: 76, sub: 40, parkTop: 1048, feet: 1478, foot: 64 };
  jobs.push({ name: 'leaflet_ru', html: leaflet(X.leaflet, A6, 'ru'), f: A6 });
}

(async () => {
  fs.mkdirSync(OUT_HTML, { recursive: true }); fs.mkdirSync(OUT_PNG, { recursive: true });
  const only = process.argv[2] ? new RegExp(process.argv[2]) : null;
  const browser = await chromium.launch();
  const report = [];
  for (const j of jobs) {
    if (only && !only.test(j.name)) continue;
    const file = path.join(OUT_HTML, j.name + '.html');
    fs.writeFileSync(file, j.html);
    const ctx = await browser.newContext({ viewport: { width: j.f.w, height: j.f.h }, deviceScaleFactor: j.dpr || 1 });
    const p = await ctx.newPage();
    await p.route(/^https?:/, r => r.abort());
    p.on('pageerror', e => console.log(j.name, 'pageerror', e.message));
    await p.goto('file://' + file);
    await p.waitForFunction(() => window.__ready === true);
    await p.waitForTimeout(100);
    // which fonts actually rendered each text node (catches silent fallback for Kazakh letters)
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'h1, h1 *, .sub, .cta, .bubble, .button, .stamp, .wm b, .wm i, .pf div' });
    const fonts = {};
    for (const id of nodeIds) {
      const { fonts: fl } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId: id });
      for (const x of fl) fonts[x.familyName] = (fonts[x.familyName] || 0) + x.glyphCount;
    }
    // text overflow check: any text box sticking out of the canvas
    const overflow = await p.evaluate(() => [...document.querySelectorAll('h1,.sub,.cta,.bubble,.button,.stamp,.logo,.phone,.toast,.badge')]
      .filter(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight; })
      .map(e => e.className));
    await p.screenshot({ path: path.join(OUT_PNG, j.name + '.png') });
    report.push({ name: j.name, fonts, overflow });
    console.log(j.name.padEnd(16), JSON.stringify(fonts), overflow.length ? 'OVERFLOW ' + overflow.join(',') : '');
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT_PNG, 'font-report.json'), JSON.stringify(report, null, 1));
})();
