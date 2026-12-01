// SecureBala defence deck, direction A "game as stage": v3 slide texts, v2 notes/data/sources.
// Visual language is taken from the game itself (securebala.html): its backgrounds, sprites,
// dialog box (#f4f1ff + #7dffb2 stripe), portrait panel (#1b1f55), answer options (white, #14143a border,
// letter badges #6f78ff / correct #2e8b3e on #7dffb2) and bottom hint bar.
// Usage (from securebala-deck/): node src/build_game.js
const path = require('path');
const pptxgen = require('pptxgenjs');
const React = require('react');
const ReactDOMServer = require('react-dom/server');
const sharp = require('sharp');
const fa = require('react-icons/fa');
const { parse } = require('./parse');
const { T, verify } = require('./v3');
const { applyTheme } = require(process.env.PPTX_SKILL + '/scripts/apply_theme.js');

const ROOT = path.resolve(__dirname, '..');
const A = f => path.join(ROOT, 'assets', f);
verify(path.join(ROOT, 'SecureBala_slides_v3_short.md'));
const V2 = parse(path.join(ROOT, 'SecureBala_presentation_v2.md'));

const THEME = { name: 'SecureBala Game', headFontFace: 'Nunito Black', bodyFontFace: 'Nunito',
  colors: { dk1: '0B0D26', lt1: 'FFFFFF', dk2: '1B1F55', lt2: 'F4F1FF', accent1: 'E8F56B', accent2: '7DFFB2', accent3: '6F78FF', accent4: 'F09AD6', accent5: '3047A8', accent6: '2E8B3E', hlink: '6F78FF', folHlink: 'F09AD6' } };
const C = { cobalt: '3047A8', lime: 'E8F56B', pink: 'F09AD6', ink: '0B0D26', white: 'FFFFFF', ref: 'C3CEFA',
  dlg: 'F4F1FF', mint: '7DFFB2', name: '6F78FF', panel: '1B1F55', dtext: '2A2F6B', opt: '14143A', good: '2E8B3E', soft: 'DCE3FF' };
const F = { body: 'Nunito', semi: 'Nunito SemiBold', xb: 'Nunito ExtraBold', black: 'Nunito Black' };
const W = 13.333, H = 7.5, M = 0.55;
const TOTAL = 21;

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = T[1].title;

// ---------- text ----------
function runs(src, base) {
  src = src.replace(/(\d) (?=\d{3}(\D|$))/g, '$1 ');
  const out = [], re = /(\*\*[^*]+\*\*|\[\d+\](?:,\s*\[\d+\])*|→)/g; let last = 0, m;
  const push = (t, o) => { if (t) out.push({ text: t, options: { ...base, ...o } }); };
  while ((m = re.exec(src))) {
    push(src.slice(last, m.index), {});
    const t = m[0];
    if (t.startsWith('**')) push(t.slice(2, -2), { fontFace: F.xb });
    else if (t === '→') push(t, { fontFace: 'Arial' });
    else push(t, { fontSize: 11, color: base.refColor || C.ref, fontFace: F.body });
    last = m.index + t.length;
  }
  push(src.slice(last), {});
  out.forEach(r => delete r.options.refColor);
  return out;
}
const tx = (s, src, box, o = {}) => s.addText(Array.isArray(src) ? src : runs(src, { fontFace: o.face || F.body, fontSize: o.size || 18, color: o.color || C.white, refColor: o.refColor }),
  { ...box, isTextBox: true, margin: 0, valign: o.valign || 'top', align: o.align || 'left', fit: 'none', lineSpacingMultiple: o.lsm || 1, rotate: o.rotate || 0 });

// ---------- game UI pieces ----------
function pixelPoints(w, h, s, tail) {
  const p = [[2*s,0],[w-2*s,0],[w-2*s,s],[w-s,s],[w-s,2*s],[w,2*s],[w,h-2*s],[w-s,h-2*s],[w-s,h-s],[w-2*s,h-s],[w-2*s,h]];
  if (tail != null) { const t = tail; p.push([t+3*s,h],[t+3*s,h+s],[t+2*s,h+s],[t+2*s,h+2*s],[t+s,h+2*s],[t+s,h+3*s],[t,h+3*s],[t,h]); }
  p.push([2*s,h],[2*s,h-s],[s,h-s],[s,h-2*s],[0,h-2*s],[0,2*s],[s,2*s],[s,s],[2*s,s]);
  return [...p.map(([x, y]) => ({ x, y })), { close: true }];
}
const pbox = (s, x, y, w, h, o = {}) => s.addShape(pres.shapes.CUSTOM_GEOMETRY, { x, y, w, h: h + (o.tail != null ? 3 * (o.step || 0.08) : 0), points: pixelPoints(w, h, o.step || 0.08, o.tail),
  rotate: o.rotate || 0, fill: { color: o.fill || C.dlg, transparency: o.transparency || 0 }, line: o.line ? { color: o.line, width: o.lineW || 2.5 } : { type: 'none' }, objectName: o.name || 'pixel box' });
const stripe = (s, x, y, w) => s.addShape(pres.shapes.RECTANGLE, { x: x + 0.16, y, w: w - 0.32, h: 0.09, fill: { color: C.mint }, line: { type: 'none' } });
function pixelStar(s, x, y, size, color) {
  const g = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '##...##'], c = size / 7;
  g.forEach((row, r) => [...row].forEach((ch, k) => { if (ch === '#') s.addShape(pres.shapes.RECTANGLE, { x: x + k * c, y: y + r * c, w: c + 0.003, h: c + 0.003, fill: { color }, line: { type: 'none' } }); }));
}
function logo(s, x, y, k = 1) {
  s.addImage({ path: A('logo_glyph_x8.png'), x, y, w: 0.3 * k, h: 0.4 * k });
  tx(s, [{ text: 'Secure', options: { fontFace: F.black, fontSize: 18 * k, color: C.pink } }, { text: 'Bala', options: { fontFace: F.black, fontSize: 18 * k, color: C.lime } }], { x: x + 0.38 * k, y, w: 2.4 * k, h: 0.4 * k }, { valign: 'middle' });
}
function scene(s, img, scrim = 55) {
  if (img) s.addImage({ path: A(img), x: 0, y: 0, w: W, h: H });
  else s.background = { color: C.panel };
  if (img && scrim < 100) s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: H, fill: { color: C.ink, transparency: scrim }, line: { type: 'none' } });
}
// top HUD: logo, level label, slide counter
function hud(s, n, label, pos = n) {
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.72, fill: { color: C.ink, transparency: 12 }, line: { type: 'none' } });
  logo(s, M, 0.16);
  if (label) tx(s, `УРОВЕНЬ ${n} · ${label.toUpperCase()}`, { x: 3.2, y: 0.16, w: W - 6.4, h: 0.4 }, { face: F.black, size: 15, align: 'center', valign: 'middle' });
  tx(s, `${String(pos).padStart(2, '0')}/${TOTAL}`, { x: W - M - 1.4, y: 0.16, w: 1.4, h: 0.4 }, { face: F.black, size: 15, color: C.mint, align: 'right', valign: 'middle' });
}
// title in the game's dialog box
function dialogTitle(s, title, o = {}) {
  const x = M, y = 0.95, w = W - 2 * M, len = title.length;
  const h = o.h || (len <= 50 ? 1.0 : len <= 95 ? 1.25 : 1.6);
  pbox(s, x, y, w, h, { fill: C.dlg });
  stripe(s, x, y, w);
  tx(s, title, { x: x + 0.4, y: y + 0.12, w: w - 0.8, h: h - 0.15 }, { face: F.black, size: o.size || (len > 95 ? 27 : 28), color: C.ink, valign: 'middle', lsm: 0.95 });
}
const panel = (s, x, y, w, h) => { pbox(s, x, y, w, h, { fill: C.panel }); stripe(s, x, y, w); };
function quest(s, x, y, w, h, text, size = 20) {
  pbox(s, x, y, w, h, { fill: C.lime, line: C.ink });
  tx(s, text, { x: x + 0.35, y, w: w - 0.7, h }, { face: F.xb, size, color: C.ink, valign: 'middle' });
}
function hint(s, text, size = 18) {
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H - 0.6, w: W, h: 0.6, fill: { color: '000000', transparency: 25 }, line: { type: 'none' } });
  tx(s, text, { x: M, y: H - 0.6, w: W - 2 * M, h: 0.6 }, { face: F.semi, size, align: 'center', valign: 'middle' });
}
// answer option: white box, letter badge, optional fill bar (0..1)
function option(s, x, y, w, h, letter, content, o = {}) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: C.white }, line: { color: C.opt, width: 2.5 } });
  if (o.fill != null) s.addShape(pres.shapes.RECTANGLE, { x, y, w: w * o.fill, h, fill: { color: o.good ? C.mint : C.soft }, line: { type: 'none' } });
  const bw = Math.min(0.5, h - 0.24);
  s.addShape(pres.shapes.RECTANGLE, { x: x + 0.14, y: y + (h - bw) / 2, w: bw, h: bw, fill: { color: o.good ? C.good : C.name }, line: { type: 'none' } });
  tx(s, letter, { x: x + 0.14, y: y + (h - bw) / 2, w: bw, h: bw }, { face: F.black, size: 16, align: 'center', valign: 'middle' });
  tx(s, content, { x: x + 0.3 + bw, y, w: w - 0.45 - bw - (o.right ? 1.4 : 0), h }, { face: o.face || F.xb, size: o.size || 18, color: C.opt, valign: 'middle' });
  if (o.right) tx(s, o.right, { x: x + w - 1.5, y, w: 1.35, h }, { face: F.black, size: 20, color: C.opt, align: 'right', valign: 'middle' });
}
function stamp(s, x, y, w, h, label, o = {}) {
  pbox(s, x, y, w, h, { fill: C.lime, line: C.ink, rotate: o.rotate ?? -4, step: o.step || 0.08 });
  s.addText(label, { x, y, w, h, rotate: o.rotate ?? -4, isTextBox: true, margin: 0, align: 'center', valign: 'middle', fontFace: F.black, fontSize: o.size || 36, color: C.ink });
}
function table(s, rows, box, o = {}) {
  const size = o.size || 16, border = { type: 'solid', pt: 1.5, color: C.opt };
  const data = rows.map((r, ri) => r.map((c, ci) => {
    const head = ri === 0, first = ci === 0 && !head;
    return { text: runs(c, { fontFace: head || first ? F.xb : F.body, fontSize: size, color: head ? C.mint : C.opt, refColor: '6F78FF' }),
      options: { fill: { color: head ? C.opt : (ri % 2 ? C.white : C.dlg) }, border: [border, border, border, border], valign: 'middle', margin: [0.08, 0.14, 0.08, 0.14] } };
  }));
  s.addTable(data, { ...box, colW: o.colW, rowH: o.rowH, autoPage: false });
}
const sprite = (s, file, x, feetY, h) => s.addImage({ path: A(file), x, y: feetY - h, w: h * 0.7, h });   // 28x40 sprites (x10 files)
async function icon(name, color = '#0B0D26') {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(fa[name], { color, size: 256 }));
  return 'image/png;base64,' + (await sharp(Buffer.from(svg)).png().toBuffer()).toString('base64');
}
const notesFor = n => (V2[n].notesLead ? V2[n].notesLead + '\n' : '') + V2[n].notes;
function slide(n, label, bg, notes, section, scrim, pos = n) {
  const s = pres.addSlide({ sectionTitle: section });
  scene(s, bg, scrim);
  hud(s, n, label, pos);
  if (notes) s.addNotes(notes);
  return s;
}
const TOP = 2.45;          // content start under the dialog title

(async () => {
  const n4 = V2[4].notes, cut = n4.indexOf('Конкуренты делятся');
  const surveyRows = V2[3].chart.slice(1);

  // 1 ----- title
  pres.addSection({ title: 'Вступление' });
  {
    const s = pres.addSlide({ sectionTitle: 'Вступление' });
    scene(s, 'scene_bg3.png', 100);
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.72, fill: { color: C.ink, transparency: 12 }, line: { type: 'none' } });
    logo(s, M, 0.16);
    [0, 1, 2].forEach(i => pixelStar(s, W - M - 1.32 + i * 0.48, 0.18, 0.36, C.lime));
    const bh = 5.35, bw = bh * 0.8;
    pbox(s, 8.45, 1.15, bw + 0.3, bh + 0.3, { fill: C.ink, rotate: 3 });
    s.addImage({ path: A('b2_ru_feed.png'), x: 8.6, y: 1.3, w: bw, h: bh, rotate: 3, altText: 'Баннер 2 карусели (RU)' });
    const dx = M, dy = 1.3, dw = 7.45, dh = 3.95;
    pbox(s, dx, dy, dw, dh); stripe(s, dx, dy, dw);
    tx(s, T[1].title, { x: dx + 0.4, y: dy + 0.35, w: dw - 0.8, h: 1.6 }, { face: F.black, size: 38, color: C.ink, lsm: 0.95 });
    s.addText(T[1].lines.map((l, i) => ({ text: l, options: { breakLine: i < 2, paraSpaceAfter: 4 } })), { x: dx + 0.4, y: dy + 2.05, w: dw - 0.8, h: 1.7, fontFace: F.semi, fontSize: 18, color: C.dtext, margin: 0, valign: 'top', isTextBox: true });
    sprite(s, 'hero0_x10.png', 5.3, 7.45, 3.0);
    s.addNotes(notesFor(1));
  }

  // 2 ----- client & task: three counters + quest box
  pres.addSection({ title: 'Клиент и рынок' });
  {
    const s = slide(2, 'Клиент и задача', 'scene_bg0.png', notesFor(2), 'Клиент и рынок', 35);
    dialogTitle(s, T[2].title);
    const gap = 0.3, cw = (W - 2 * M - 2 * gap) / 3, ch = 2.75;
    T[2].cards.forEach(([num, label], i) => {
      const x = M + i * (cw + gap);
      panel(s, x, TOP, cw, ch);
      tx(s, num, { x: x + 0.35, y: TOP + 0.35, w: cw - 0.7, h: 0.9 }, { face: F.black, size: 38, color: C.lime, valign: 'middle' });
      tx(s, label, { x: x + 0.35, y: TOP + 1.35, w: cw - 0.7, h: ch - 1.5 }, { size: 18 });
    });
    quest(s, M, TOP + ch + 0.4, W - 2 * M, 1.0, T[2].plate);
  }

  // 3 ----- problem: score panel + survey as answer options
  {
    const s = slide(3, 'Проблема и спрос', 'scene_bg2.png', notesFor(3), 'Клиент и рынок', 50);
    dialogTitle(s, T[3].title);
    const ph = 3.75;
    panel(s, M, TOP, 3.9, ph);
    tx(s, T[3].big, { x: M + 0.3, y: TOP + 0.35, w: 3.3, h: 1.3 }, { face: F.black, size: 72, color: C.lime });
    tx(s, T[3].bigText, { x: M + 0.3, y: TOP + 1.75, w: 3.3, h: 1.9 }, { size: 18 });
    const ox = 4.8, ow = W - M - ox;
    tx(s, V2[3].chartCaption.match(/«(.*)»/)[1], { x: ox, y: TOP - 0.05, w: ow, h: 0.4 }, { face: F.xb, size: 16 });
    surveyRows.forEach(([label, val], i) => {
      const v = parseFloat(val.replace(',', '.'));
      option(s, ox, TOP + 0.45 + i * 0.84, ow, 0.7, 'АБВГ'[i], label, { fill: v / 100, good: i === 0, right: val + '%' });
    });
    hint(s, T[3].line);
  }

  // 4 ----- market: three counters
  {
    const s = slide(4, 'Рынок', 'scene_bg0.png', n4.slice(0, cut).trim(), 'Клиент и рынок', 35);
    dialogTitle(s, T[4].title);
    const gap = 0.3, ws = [3.0, 3.7, W - 2 * M - 6.7 - 2 * gap];
    let x = M;
    T[4].nums.forEach(([num, label], i) => {
      panel(s, x, TOP, ws[i], 2.35);
      tx(s, num, { x: x + 0.3, y: TOP + 0.35, w: ws[i] - 0.6, h: 0.9 }, { face: F.black, size: 36, color: C.lime, valign: 'middle' });
      tx(s, label, { x: x + 0.3, y: TOP + 1.35, w: ws[i] - 0.6, h: 0.9 }, { size: 18 });
      x += ws[i] + gap;
    });
    pbox(s, M, TOP + 2.65, W - 2 * M, 1.15); stripe(s, M, TOP + 2.65, W - 2 * M);
    tx(s, T[4].line, { x: M + 0.4, y: TOP + 2.7, w: W - 2 * M - 0.8, h: 1.1 }, { size: 20, color: C.dtext, valign: 'middle', refColor: C.name });
    hint(s, T[4].note, 13);
  }

  // 5 ----- competitors table
  {
    const s = slide(5, 'Конкуренты', 'scene_bg0.png', n4.slice(cut).trim(), 'Клиент и рынок', 35);
    dialogTitle(s, T[5].title);
    table(s, T[5].table, { x: M, y: 2.8, w: W - 2 * M }, { size: 16, colW: [3.0, 5.0, W - 2 * M - 8.0], rowH: 0.56 });
  }

  // 6 ----- audience: two cards
  {
    const s = slide(6, 'Целевая аудитория', 'scene_bg0.png', notesFor(5), 'Клиент и рынок', 35);
    dialogTitle(s, T[6].title);
    const gap = 0.35, cw = (W - 2 * M - gap) / 2, ch = 3.55;
    T[6].cards.forEach(([head, body, goalLabel, goal], i) => {
      const x = M + i * (cw + gap);
      panel(s, x, TOP, cw, ch);
      tx(s, head, { x: x + 0.4, y: TOP + 0.35, w: cw - 0.8, h: 0.6 }, { face: F.black, size: 28, color: C.lime });
      tx(s, body, { x: x + 0.4, y: TOP + 1.05, w: cw - 0.8, h: 1.1 }, { size: 20 });
      tx(s, goalLabel, { x: x + 0.4, y: TOP + 2.35, w: 2.6, h: 0.8 }, { size: 18, color: C.soft, valign: 'middle' });
      stamp(s, x + cw - 2.4, TOP + 2.3, 2.0, 0.9, goal, { size: 34, rotate: -3 });
    });
    hint(s, T[6].line);
  }

  // 7 ----- positioning map
  pres.addSection({ title: 'Идея' });
  {
    const s = slide(7, 'Позиционирование', 'scene_bg2.png', notesFor(6), 'Идея', 40);
    dialogTitle(s, T[7].title);
    const mx = M, my = TOP - 0.05, mw = W - 2 * M, mh = 4.25;
    pbox(s, mx, my, mw, mh, { fill: C.panel, transparency: 12 });
    const cx = mx + mw / 2, cy = my + mh / 2;
    s.addShape(pres.shapes.LINE, { x: mx + 0.3, y: cy, w: mw - 0.6, h: 0, line: { color: C.soft, width: 1.5, endArrowType: 'triangle' } });
    s.addShape(pres.shapes.LINE, { x: cx, y: my + 0.25, w: 0, h: mh - 0.5, line: { color: C.soft, width: 1.5, beginArrowType: 'triangle' } });
    const lab = (t, x, y, w, al) => tx(s, t, { x, y, w, h: 0.3 }, { face: F.semi, size: 14, color: C.soft, align: al });
    lab('смотрит', mx + 0.3, cy + 0.08, 1.5, 'left'); lab('действует', mx + mw - 1.9, cy + 0.08, 1.6, 'right');
    lab('казахстанский контекст', cx + 0.15, my + 0.2, 3.2, 'left'); lab('универсальный контекст', cx + 0.15, my + mh - 0.5, 3.2, 'left');
    const chip = (t, x, y, w, sub, subW) => {
      s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: 0.5, fill: { color: C.white }, line: { color: C.opt, width: 2 } });
      tx(s, t, { x, y, w, h: 0.5 }, { face: F.xb, size: 16, color: C.opt, align: 'center', valign: 'middle' });
      if (sub) tx(s, sub, { x: x + (w - (subW || w)) / 2, y: y + 0.56, w: subW || w, h: 0.32 }, { face: F.semi, size: 14, color: C.soft, align: 'center' });
    };
    const qy = my + 0.65;
    chip('Мультфильмы МЧС «Айа и Тентек»', mx + 0.6, qy, 3.9);
    chip('Офлайн-тренинги', cx + 0.4, qy, 2.4, 'разово, от 10 000 ₸', 2.6);
    stamp(s, cx + 3.3, qy - 0.08, 2.45, 0.66, 'SecureBala', { size: 22, rotate: -3 });
    tx(s, 'регулярно, от 3 300 ₸/мес при оплате за год', { x: cx + 2.95, y: qy + 0.68, w: 3.15, h: 0.6 }, { face: F.semi, size: 14, color: C.lime, align: 'center' });
    chip('«Аркадий Паровозов»', mx + 1.0, cy + 0.65, 3.0);
    chip('BabyBus', cx + 1.4, cy + 0.65, 2.0);
    tx(s, 'Источник по «Айа и Тентек»: [22]', { x: mx + 0.3, y: my + mh - 0.38, w: 4, h: 0.25 }, { size: 11, color: C.ref });
    hint(s, T[7].line);
  }

  // 8 ----- big idea: scene with stranger, hero, bubble -> stamp
  {
    const s = slide(8, 'Big Idea', 'scene_bg2.png', notesFor(7), 'Идея', 45);
    dialogTitle(s, T[8].title);
    const feet = 6.25;
    sprite(s, 'stranger_sil_x10.png', 1.0, feet, 3.3);
    sprite(s, 'hero0_x10.png', 3.35, feet, 2.2);
    pbox(s, 3.55, 2.45, 1.45, 1.2, { fill: C.lime, line: C.ink, tail: 0.3, step: 0.07 });
    tx(s, '?', { x: 3.55, y: 2.45, w: 1.45, h: 1.2 }, { face: F.black, size: 66, color: C.ink, align: 'center', valign: 'middle' });
    s.addShape(pres.shapes.RIGHT_ARROW, { x: 5.6, y: 3.65, w: 1.3, h: 0.6, fill: { color: C.white }, line: { type: 'none' } });
    stamp(s, 7.3, 3.1, 4.2, 1.7, 'Знает.', { size: 72 });
    pbox(s, 5.6, 5.25, W - M - 5.6, 1.0); stripe(s, 5.6, 5.25, W - M - 5.6);
    tx(s, [...runs(T[8].example + ' ', { fontFace: F.semi, fontSize: 20, color: C.dtext }), { text: T[8].exampleAnswer, options: { fontFace: F.black, fontSize: 20, color: C.good } }],
      { x: 5.95, y: 5.3, w: W - M - 6.3, h: 0.95 }, { valign: 'middle' });
    hint(s, T[8].note, 14);
  }

  // 9 ----- slogan & tone: slogan dialog + four answer options
  {
    const s = slide(9, 'Слоган и тон', 'scene_bg2.png', notesFor(8), 'Идея', 45);
    dialogTitle(s, T[9].title);
    pbox(s, M, TOP, W - 2 * M, 2.05, { fill: C.panel }); stripe(s, M, TOP, W - 2 * M);
    tx(s, [{ text: T[9].slogan[0], options: { fontFace: F.black, fontSize: 52, color: C.lime, breakLine: true } }, { text: T[9].slogan[1], options: { fontFace: F.black, fontSize: 52, color: C.white } }],
      { x: M, y: TOP + 0.1, w: W - 2 * M, h: 1.9 }, { align: 'center', valign: 'middle', lsm: 0.95 });
    const gap = 0.25, ow = (W - 2 * M - gap) / 2, oh = 0.85;
    T[9].tone.forEach(([k, v], i) => {
      const x = M + (i % 2) * (ow + gap), y = TOP + 2.35 + Math.floor(i / 2) * (oh + 0.18);
      option(s, x, y, ow, oh, 'АБВГ'[i], [{ text: k + ' — ', options: { fontFace: F.black, fontSize: 18, color: C.opt } }, { text: v, options: { fontFace: F.semi, fontSize: 18, color: C.opt } }]);
    });
  }

  // 10 ----- goal: two progress funnels
  pres.addSection({ title: 'План' });
  {
    const s = slide(10, 'Цель', 'scene_bg1.png', notesFor(9), 'План', 40);
    dialogTitle(s, T[10].title);
    const gap = 0.35, cw = (W - 2 * M - gap) / 2, ch = 2.65;
    T[10].funnels.forEach(([name, reg, regL, act, actL], i) => {
      const x = M + i * (cw + gap), iw = cw - 0.6;
      panel(s, x, TOP, cw, ch);
      tx(s, name, { x: x + 0.3, y: TOP + 0.25, w: iw, h: 0.45 }, { face: F.black, size: 22, color: C.lime });
      option(s, x + 0.3, TOP + 0.85, iw * (+reg / 750), 0.7, '1', [{ text: reg, options: { fontFace: F.black, fontSize: 24, color: C.opt } }, ...(regL ? [{ text: ' ' + regL, options: { fontFace: F.semi, fontSize: 18, color: C.opt } }] : [])], { fill: 1 });
      option(s, x + 0.3, TOP + 1.7, Math.max(iw * (+act / 750), 4.8), 0.7, '2', [{ text: act, options: { fontFace: F.black, fontSize: 24, color: C.opt } }, { text: ' ' + actL, options: { fontFace: F.semi, fontSize: 18, color: C.opt } }], { fill: 1, good: true });
    });
    quest(s, M, TOP + ch + 0.35, W - 2 * M, 0.85, T[10].plate);
    hint(s, T[10].line);
  }

  // 11 ----- channels & media plan: level map + channel icons
  {
    const s = slide(11, 'Каналы и медиаплан', 'scene_bg1.png', V2[10].notes + '\n\n' + V2[11].notes, 'План', 40);
    dialogTitle(s, T[11].title);
    const steps = T[11].steps, sx = M + 0.2, step = (W - 2 * M - 0.4) / steps.length, ly = TOP + 0.95;
    pbox(s, M, TOP, W - 2 * M, 2.45, { fill: C.panel, transparency: 10 });
    s.addShape(pres.shapes.LINE, { x: sx + 0.25, y: ly, w: (steps.length - 1) * step, h: 0, line: { color: C.soft, width: 3, dashType: 'dash' } });
    steps.forEach(([k, v], i) => {
      const x = sx + i * step, cur = i === 2;
      pbox(s, x, ly - 0.28, 0.56, 0.56, { fill: cur ? C.lime : C.white, line: C.ink, step: 0.06 });
      tx(s, String(i + 1), { x, y: ly - 0.28, w: 0.56, h: 0.56 }, { face: F.black, size: 16, color: C.ink, align: 'center', valign: 'middle' });
      tx(s, k, { x, y: TOP + 0.2, w: step - 0.2, h: 0.4 }, { face: F.black, size: 20, color: cur ? C.lime : C.white });
      tx(s, v, { x, y: ly + 0.4, w: step - 0.3, h: 1.0 }, { size: 18 });
    });
    const icons = ['FaChalkboardTeacher', 'FaWhatsapp', 'FaInstagram', 'FaVideo', 'FaNewspaper'];
    const iw = (W - 2 * M) / 5, iy = TOP + 2.7;
    for (let i = 0; i < 5; i++) {
      const x = M + i * iw, d = 0.9;
      pbox(s, x + (iw - d) / 2, iy, d, d, { fill: C.lime, line: C.ink, step: 0.06 });
      s.addImage({ data: await icon(icons[i]), x: x + (iw - 0.48) / 2, y: iy + 0.21, w: 0.48, h: 0.48 });
      tx(s, T[11].channels[i], { x, y: iy + 1.0, w: iw, h: 0.6 }, { face: F.xb, size: 18, align: 'center' });
    }
    hint(s, T[11].note, 14);
  }

  // 12 ----- budget chart
  {
    const s = slide(12, 'Бюджет', 'scene_bg1.png', notesFor(12), 'План', 40);
    dialogTitle(s, T[12].title);
    pbox(s, M, TOP - 0.05, W - 2 * M, 4.35, { fill: C.panel, transparency: 8 }); stripe(s, M, TOP - 0.05, W - 2 * M);
    const items = V2[12].blocks.find(b => b.type === 'table').rows.slice(1).filter(r => !/^\*\*/.test(r[0]));
    [[C.lime, 'Детсады — 835 200 ₸ (60%)'], [C.mint, 'Цифровые каналы — 556 800 ₸ (40%)']].forEach(([c, t], i) => {
      const x = M + 0.35 + i * 4.6;
      s.addShape(pres.shapes.RECTANGLE, { x, y: TOP + 0.25, w: 0.22, h: 0.22, fill: { color: c }, line: { type: 'none' } });
      tx(s, runs(t, { fontFace: F.semi, fontSize: 16, color: C.white }), { x: x + 0.32, y: TOP + 0.17, w: 4.3, h: 0.38 });
    });
    s.addChart(pres.charts.BAR, [{ name: '₸', labels: items.map(r => r[0].replace(/\s*\(.*\)$/, '')), values: items.map(r => +r[1].replace(/\s/g, '')) }], {
      x: M + 0.2, y: TOP + 0.6, w: W - 2 * M - 0.4, h: 3.6, barDir: 'bar', catAxisOrientation: 'maxMin',
      chartColors: [C.lime, C.lime, C.lime, C.lime, C.mint, C.mint, C.mint], barGapWidthPct: 35,
      showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: C.white, dataLabelFontSize: 16, dataLabelFontFace: '+mn-lt', dataLabelFormatCode: '#,##0',
      catAxisLabelColor: C.white, catAxisLabelFontSize: 14, catAxisLabelFontFace: '+mn-lt', catAxisLineShow: false,
      valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 470000, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, showTitle: false,
    });
    hint(s, T[12].line, 16);
  }

  // 13 ----- carousel
  pres.addSection({ title: 'Креатив' });
  {
    const s = slide(13, 'Креатив: Instagram', 'scene_bg5.png', notesFor(13), 'Креатив', 30);
    dialogTitle(s, T[13].title, { h: 1.0 });
    const bh = 4.55, bw = bh * 0.8, gap = 0.45, x0 = (W - 3 * bw - 2 * gap) / 2, by = 2.2;
    ['b1_ru_feed.png', 'b2_ru_feed.png', 'b3_ru_feed.png'].forEach((f, i) => {
      const x = x0 + i * (bw + gap);
      pbox(s, x - 0.12, by - 0.12, bw + 0.24, bh + 0.24, { fill: C.ink });
      s.addImage({ path: A(f), x, y: by, w: bw, h: bh, altText: `Баннер ${i + 1} карусели (RU)` });
      pbox(s, x + bw / 2 - 1.2, by + bh + 0.15, 2.4, 0.5, { fill: C.panel, step: 0.06 });
      tx(s, T[13].caps[i], { x: x + bw / 2 - 1.2, y: by + bh + 0.15, w: 2.4, h: 0.5 }, { face: F.black, size: 18, color: C.lime, align: 'center', valign: 'middle' });
    });
  }

  // 14 ----- kindergartens
  {
    const s = slide(14, 'Креатив: детсады', 'scene_bg5.png', notesFor(14), 'Креатив', 30);
    dialogTitle(s, T[14].title);
    const ih = 3.3, items = [['b3_kz_print.png', 0.8], ['sticker.png', 1], ['leaflet_ru.png', 1080 / 1528]];
    const ws = items.map(([, r]) => ih * r), gap = 0.9, x0 = (W - ws.reduce((a, b) => a + b) - 2 * gap) / 2;
    let x = x0;
    items.forEach(([f], i) => {
      pbox(s, x - 0.1, TOP - 0.1, ws[i] + 0.2, ih + 0.2, { fill: C.ink, step: 0.06 });
      s.addImage({ path: A(f), x, y: TOP, w: ws[i], h: ih, altText: T[14].caps[i] });
      tx(s, T[14].caps[i], { x: x - 0.45, y: TOP + ih + 0.2, w: ws[i] + 0.9, h: 0.65 }, { face: F.semi, size: 18, align: 'center' });
      x += ws[i] + gap;
    });
    hint(s, T[14].line);
  }

  // 15 ----- KPI
  pres.addSection({ title: 'Измерение' });
  {
    const s = slide(15, 'KPI', 'scene_bg3.png', notesFor(15), 'Измерение', 35);
    dialogTitle(s, T[15].title);
    table(s, T[15].table, { x: M, y: TOP, w: 8.4 }, { size: 18, colW: [5.2, 3.2], rowH: 0.58 });
    quest(s, 9.3, TOP, W - M - 9.3, 2.2, T[15].line, 20);
    sprite(s, 'hero0_x10.png', 10.15, 7.4, 2.2);
  }

  // divider
  pres.addSection({ title: 'Дополнительный челлендж' });
  {
    const s = pres.addSlide({ sectionTitle: 'Дополнительный челлендж' });
    scene(s, 'scene_bg3.png', 100);
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.72, fill: { color: C.ink, transparency: 12 }, line: { type: 'none' } });
    logo(s, M, 0.16);
    tx(s, `16/${TOTAL}`, { x: W - M - 1.4, y: 0.16, w: 1.4, h: 0.4 }, { face: F.black, size: 15, color: C.mint, align: 'right', valign: 'middle' });
    pbox(s, 1.6, 2.4, W - 3.2, 1.9); stripe(s, 1.6, 2.4, W - 3.2);
    tx(s, V2.divider.title, { x: 1.6, y: 2.45, w: W - 3.2, h: 1.85 }, { face: F.black, size: 54, color: C.ink, align: 'center', valign: 'middle' });
    [0, 1, 2].forEach(i => pixelStar(s, W / 2 - 0.84 + i * 0.6, 4.65, 0.48, C.lime));
    sprite(s, 'hero0_x10.png', 1.9, 7.45, 2.4);
  }

  // 16 ----- risks
  {
    const s = slide(16, 'Риски', 'scene_bg5.png', notesFor(16), 'Дополнительный челлендж', 30, 17);
    dialogTitle(s, T[16].title, { h: 1.0 });
    table(s, T[16].table, { x: M, y: 2.3, w: W - 2 * M }, { size: 18, colW: [3.7, 3.8, W - 2 * M - 7.5], rowH: 0.85 });
  }

  // 17 ----- A/B test
  {
    const s = slide(17, 'A/B-тест', 'scene_bg5.png', notesFor(17), 'Дополнительный челлендж', 30, 18);
    dialogTitle(s, T[17].title);
    const bh = 3.45, bw = bh * 0.8, gap = 0.5;
    ['b1_ru_feed.png', 'ab_B_ru_feed.png'].forEach((f, i) => {
      const x = M + i * (bw + gap);
      pbox(s, x - 0.1, TOP - 0.1, bw + 0.2, bh + 0.2, { fill: C.ink, step: 0.06 });
      s.addImage({ path: A(f), x, y: TOP, w: bw, h: bh, altText: T[17].caps[i] });
      tx(s, T[17].caps[i], { x, y: TOP + bh + 0.18, w: bw, h: 0.9 }, { face: F.semi, size: 16 });
    });
    const rx = M + 2 * bw + gap + 0.5, rw = W - M - rx;
    T[17].lines.forEach((l, i) => option(s, rx, TOP + i * 1.45, rw, 1.25, String(i + 1), l, { face: F.semi, size: 18 }));
  }

  // 18 ----- assumptions (reserve)
  pres.addSection({ title: 'Резерв' });
  {
    const s = slide(18, 'Резерв: допущения', null, notesFor(18), 'Резерв', 55, 19);
    dialogTitle(s, V2[18].title);
    const items = V2[18].blocks, rh = (H - 0.3 - 2.4) / items.length;
    items.forEach((b, i) => option(s, M, 2.4 + i * rh, W - 2 * M, rh - 0.1, b.n, b.text, { face: F.body, size: 17 }));
  }

  // 19 ----- sources (two slides)
  {
    const src = V2[19].sources, parts = [src.slice(0, 13), src.slice(13)];
    parts.forEach((list, k) => {
      const s = slide(19, 'Источники', null, null, 'Резерв', 55, 20 + k);
      tx(s, V2[19].header, { x: M, y: 0.9, w: W - 2 * M, h: 0.3 }, { size: 11, color: C.soft });
      const half = Math.ceil(list.length / 2), cw = (W - 2 * M - 0.4) / 2;
      [list.slice(0, half), list.slice(half)].forEach((col, ci) => {
        s.addText(col.map((t, i) => ({ text: t, options: { breakLine: i < col.length - 1, paraSpaceAfter: 6 } })),
          { x: M + ci * (cw + 0.4), y: 1.35, w: cw, h: H - 1.6, fontFace: F.body, fontSize: 11, color: C.white, margin: 0, valign: 'top', isTextBox: true, fit: 'none' });
      });
    });
  }

  const out = path.join(ROOT, 'SecureBala_strategy_game.pptx');
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log('written', out);
})();
