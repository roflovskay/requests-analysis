// SecureBala defence deck v4, direction A "game as stage": v3 texts + v4 change request (new/split slides),
// v2 notes/data/sources.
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
const V4 = require('./v4');
const N = V4.N;
const { applyTheme } = require(process.env.PPTX_SKILL + '/scripts/apply_theme.js');

const ROOT = path.resolve(__dirname, '..');
const A = f => path.join(ROOT, 'assets', f);
verify(path.join(ROOT, 'SecureBala_slides_v3_short.md'));
V4.verify(path.join(ROOT, 'SecureBala_slides_v4_update.md'));
const V2 = parse(path.join(ROOT, 'SecureBala_presentation_v2.md'));

const THEME = { name: 'SecureBala Game', headFontFace: 'Nunito Black', bodyFontFace: 'Nunito',
  colors: { dk1: '0B0D26', lt1: 'FFFFFF', dk2: '1B1F55', lt2: 'F4F1FF', accent1: 'E8F56B', accent2: '7DFFB2', accent3: '6F78FF', accent4: 'F09AD6', accent5: '3047A8', accent6: '2E8B3E', hlink: '6F78FF', folHlink: 'F09AD6' } };
const C = { cobalt: '3047A8', lime: 'E8F56B', pink: 'F09AD6', ink: '0B0D26', white: 'FFFFFF', ref: 'C3CEFA',
  dlg: 'F4F1FF', mint: '7DFFB2', name: '6F78FF', panel: '1B1F55', dtext: '2A2F6B', opt: '14143A', good: '2E8B3E', soft: 'DCE3FF' };
const F = { body: 'Nunito', semi: 'Nunito SemiBold', xb: 'Nunito ExtraBold', black: 'Nunito Black' };
const W = 13.333, H = 7.5, M = 0.55;
const TOTAL = 29;
let PAGE = 0;

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = T[1].title;

// ---------- text ----------
function runs(src, base) {
  src = src.replace(/(\d) (?=\d{3}(\D|$))/g, '$1\u00A0').replace(/ ₸/g, '\u00A0₸').replace(/([≥≤]) /g, '$1\u00A0');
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
function hud(s, label) {
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.72, fill: { color: C.ink, transparency: 12 }, line: { type: 'none' } });
  logo(s, M, 0.16);
  if (label) tx(s, label.toUpperCase(), { x: 3.2, y: 0.16, w: W - 6.4, h: 0.4 }, { face: F.black, size: 15, align: 'center', valign: 'middle' });
  tx(s, `${String(PAGE).padStart(2, '0')}/${TOTAL}`, { x: W - M - 1.4, y: 0.16, w: 1.4, h: 0.4 }, { face: F.black, size: 15, color: C.mint, align: 'right', valign: 'middle' });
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
  size = Math.max(size, 16);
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
    const head = ri === 0 && o.head !== false, first = ci === 0 && !head;
    return { text: runs(c || ' ', { fontFace: head || first ? F.xb : F.body, fontSize: size, color: head ? C.mint : C.opt, refColor: '6F78FF' }),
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
function slide(label, bg, notes, section, scrim) {
  PAGE++;
  const s = pres.addSlide({ sectionTitle: section });
  scene(s, bg, scrim);
  hud(s, label);
  if (!notes) throw new Error('no speaker notes for page ' + PAGE);
  s.addNotes(notes);
  return s;
}
const TOP = 2.45;          // content start under the dialog title


(async () => {
  const n4 = V2[4].notes, cut = n4.indexOf('Конкуренты делятся');
  const surveyRows = V2[3].chart.slice(1);
  const PARK = 'scene_bg2_clean.png';               // park without the festival sign

  // ===== 1 title
  pres.addSection({ title: 'Вступление' });
  {
    PAGE++;
    const s = pres.addSlide({ sectionTitle: 'Вступление' });
    scene(s, 'scene_bg3.png', 100);
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.72, fill: { color: C.ink, transparency: 12 }, line: { type: 'none' } });
    logo(s, M, 0.16);
    [0, 1, 2].forEach(i => pixelStar(s, W - M - 1.32 + i * 0.48, 0.18, 0.36, C.lime));
    const bh = 5.35, bw = bh * 0.8;
    pbox(s, 8.45, 1.15, bw + 0.3, bh + 0.3, { fill: C.ink, rotate: 3 });
    s.addImage({ path: A('b2_ru_feed.png'), x: 8.6, y: 1.3, w: bw, h: bh, rotate: 3, altText: 'Баннер 2 карусели (RU)' });
    const dx = M, dy = 1.25, dw = 7.45, dh = 4.15;
    pbox(s, dx, dy, dw, dh); stripe(s, dx, dy, dw);
    tx(s, T[1].title, { x: dx + 0.4, y: dy + 0.35, w: dw - 0.8, h: 1.6 }, { face: F.black, size: 38, color: C.ink, lsm: 0.95 });
    const lines = [T[1].lines[0], T[1].lines[1], `Команда: ${N.team}`, N.course];
    s.addText(lines.map((l, i) => ({ text: l, options: { breakLine: i < lines.length - 1, paraSpaceAfter: 4, fontFace: i >= 2 ? F.xb : F.semi } })),
      { x: dx + 0.4, y: dy + 2.0, w: dw - 0.8, h: 2.0, fontSize: 18, color: C.dtext, margin: 0, valign: 'top', isTextBox: true });
    sprite(s, 'hero0_x10.png', 5.6, 7.45, 2.6);
    s.addNotes(notesFor(1));
  }

  // ===== 2 client & task
  pres.addSection({ title: 'Клиент и рынок' });
  {
    const s = slide('Клиент и задача', 'scene_bg0.png', notesFor(2), 'Клиент и рынок', 35);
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

  // ===== 3 NEW need & value: two cards
  {
    const s = slide('Потребность и ценность', 'scene_bg0.png', N.value.notes, 'Клиент и рынок', 35);
    dialogTitle(s, N.value.title);
    const gap = 0.35, cw = (W - 2 * M - gap) / 2, ch = 4.1;
    N.value.cards.forEach(([head, body, stat], i) => {
      const x = M + i * (cw + gap);
      panel(s, x, TOP, cw, ch);
      tx(s, head, { x: x + 0.45, y: TOP + 0.4, w: cw - 0.9, h: 0.6 }, { face: F.black, size: 30, color: C.lime });
      tx(s, body, { x: x + 0.45, y: TOP + 1.2, w: cw - 0.9, h: 1.7 }, { size: 22, lsm: 1.05 });
      if (stat) {
        const k = stat.indexOf(' ');
        tx(s, [{ text: stat.slice(0, k), options: { fontFace: F.black, fontSize: 40, color: C.lime } }, ...runs(stat.slice(k), { fontFace: F.body, fontSize: 20, color: C.white })],
          { x: x + 0.45, y: TOP + 2.9, w: cw - 0.9, h: 0.9 }, { valign: 'middle' });
      }
    });
  }

  // ===== 4 problem
  {
    const s = slide('Проблема и спрос', PARK, notesFor(3), 'Клиент и рынок', 50);
    dialogTitle(s, T[3].title);
    panel(s, M, TOP, 3.9, 3.75);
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

  // ===== 5 market
  {
    const s = slide('Рынок', 'scene_bg0.png', n4.slice(0, cut).trim(), 'Клиент и рынок', 35);
    dialogTitle(s, T[4].title);
    const gap = 0.3, ws = [3.0, 3.7, W - 2 * M - 6.7 - 2 * gap];
    let x = M;
    T[4].nums.forEach(([num, label], i) => {
      panel(s, x, TOP, ws[i], 2.35);
      tx(s, num, { x: x + 0.3, y: TOP + 0.35, w: ws[i] - 0.6, h: 0.9 }, { face: F.black, size: 36, color: C.lime, valign: 'middle' });
      tx(s, label.replace(/\*$/, ''), { x: x + 0.3, y: TOP + 1.35, w: ws[i] - 0.6, h: 0.9 }, { size: 18 });   // team edit: no footnote on the slide
      x += ws[i] + gap;
    });
    pbox(s, M, TOP + 2.65, W - 2 * M, 1.15); stripe(s, M, TOP + 2.65, W - 2 * M);
    tx(s, T[4].line, { x: M + 0.4, y: TOP + 2.7, w: W - 2 * M - 0.8, h: 1.1 }, { size: 20, color: C.dtext, valign: 'middle', refColor: C.name });
  }

  // ===== 6 competitors
  {
    const s = slide('Конкуренты', 'scene_bg0.png', n4.slice(cut).trim(), 'Клиент и рынок', 35);
    dialogTitle(s, T[5].title);
    table(s, T[5].table, { x: M, y: 2.8, w: W - 2 * M }, { size: 16, colW: [3.0, 5.0, W - 2 * M - 8.0], rowH: 0.56 });
  }

  // ===== 7 audience
  {
    const s = slide('Целевая аудитория', 'scene_bg0.png', notesFor(5), 'Клиент и рынок', 35);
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
    hint(s, T[6].line.replace('Боль: 80,2% часто переживают. ', ''));   // team edit: barrier only
  }

  // ===== 8 NEW motivation & decision factors
  {
    const s = slide('Мотивация', 'scene_bg0.png', N.motive.notes, 'Клиент и рынок', 35);
    dialogTitle(s, N.motive.title);
    table(s, N.motive.table, { x: M, y: TOP + 0.1, w: W - 2 * M }, { size: 20, colW: [2.9, (W - 2 * M - 2.9) / 2, (W - 2 * M - 2.9) / 2], rowH: [0.65, 1.35, 1.35] });
    hint(s, N.motive.note);
  }

  // ===== 9 positioning map
  pres.addSection({ title: 'Идея' });
  {
    const s = slide('Позиционирование', PARK, notesFor(6), 'Идея', 40);
    dialogTitle(s, T[7].title);
    const mx = M, my = TOP - 0.05, mw = W - 2 * M, mh = 4.25;
    pbox(s, mx, my, mw, mh, { fill: C.panel, transparency: 8 });
    const cx = mx + mw / 2, cy = my + mh / 2;
    s.addShape(pres.shapes.LINE, { x: mx + 0.3, y: cy, w: mw - 0.6, h: 0, line: { color: C.soft, width: 1.5, endArrowType: 'triangle' } });
    s.addShape(pres.shapes.LINE, { x: cx, y: my + 0.25, w: 0, h: mh - 0.5, line: { color: C.soft, width: 1.5, beginArrowType: 'triangle' } });
    const lab = (t, x, y, w, al) => tx(s, t, { x, y, w, h: 0.32 }, { face: F.semi, size: 16, color: C.soft, align: al });
    lab('смотрит', mx + 0.3, cy + 0.08, 1.6, 'left'); lab('действует', mx + mw - 2.0, cy + 0.08, 1.7, 'right');
    lab('казахстанский контекст', cx + 0.15, my + 0.2, 3.4, 'left'); lab('универсальный контекст', cx + 0.15, my + mh - 0.5, 3.4, 'left');
    const chip = (t, x, y, w, sub, subW) => {
      s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: 0.55, fill: { color: C.white }, line: { color: C.opt, width: 2 } });
      tx(s, t, { x, y, w, h: 0.55 }, { face: F.xb, size: 18, color: C.opt, align: 'center', valign: 'middle' });
      if (sub) tx(s, sub, { x: x + (w - (subW || w)) / 2, y: y + 0.62, w: subW || w, h: 0.34 }, { face: F.semi, size: 16, color: C.soft, align: 'center' });
    };
    const qy = my + 0.65;
    chip('Мультфильмы МЧС «Айа и Тентек»', mx + 0.35, qy, 5.2);
    chip('Офлайн-тренинги', cx + 0.35, qy, 2.5, 'разово, от 10 000 ₸', 2.7);
    stamp(s, cx + 3.25, qy - 0.08, 2.55, 0.7, 'SecureBala', { size: 22, rotate: -3 });
    tx(s, 'регулярно, от 3 300 ₸/мес при оплате за год', { x: cx + 2.85, y: qy + 0.72, w: 3.3, h: 0.7 }, { face: F.semi, size: 16, color: C.lime, align: 'center' });
    chip('«Аркадий Паровозов»', mx + 1.0, cy + 0.65, 3.2);
    chip('BabyBus', cx + 1.4, cy + 0.65, 2.1);
    tx(s, 'Источник по «Айа и Тентек»: [22]', { x: mx + 0.3, y: my + mh - 0.4, w: 4, h: 0.28 }, { size: 12, color: C.ref });
    hint(s, T[7].line);
  }

  // ===== 10 big idea
  {
    const s = slide('Big Idea', PARK, notesFor(7), 'Идея', 45);
    dialogTitle(s, T[8].title);
    const feet = 6.25;
    sprite(s, 'stranger_sil_x10.png', 1.0, feet, 3.3);
    sprite(s, 'hero0_x10.png', 3.35, feet, 2.2);
    pbox(s, 3.55, 2.45, 1.45, 1.2, { fill: C.lime, line: C.ink, tail: 0.3, step: 0.07 });
    tx(s, '?', { x: 3.55, y: 2.45, w: 1.45, h: 1.2 }, { face: F.black, size: 66, color: C.ink, align: 'center', valign: 'middle' });
    s.addShape(pres.shapes.RIGHT_ARROW, { x: 5.6, y: 3.65, w: 1.3, h: 0.6, fill: { color: C.white }, line: { type: 'none' } });
    stamp(s, 7.3, 3.1, 4.2, 1.7, 'Знает.', { size: 72 });
    pbox(s, 5.6, 5.2, W - M - 5.6, 1.05); stripe(s, 5.6, 5.2, W - M - 5.6);
    tx(s, [...runs(T[8].example + ' ', { fontFace: F.semi, fontSize: 20, color: C.dtext }), { text: T[8].exampleAnswer, options: { fontFace: F.black, fontSize: 20, color: C.good } }],
      { x: 5.95, y: 5.25, w: W - M - 6.3, h: 1.0 }, { valign: 'middle' });
    hint(s, T[8].note, 16);
  }

  // ===== 11 NEW message: two big quotes
  {
    const s = slide('Посыл', PARK, N.message.notes, 'Идея', 45);
    dialogTitle(s, N.message.title);
    const gap = 0.35, cw = (W - 2 * M - gap) / 2, ch = 4.0;
    N.message.quotes.forEach(([who, q], i) => {
      const x = M + i * (cw + gap);
      panel(s, x, TOP, cw, ch);
      tx(s, who, { x: x + 0.45, y: TOP + 0.4, w: cw - 0.9, h: 0.55 }, { face: F.black, size: 26, color: C.lime });
      tx(s, q, { x: x + 0.45, y: TOP + 1.1, w: cw - 0.9, h: ch - 1.4 }, { face: F.xb, size: 26, lsm: 1.05 });
    });
  }

  // ===== 12 slogan & tone (first sentence of the v2 notes moved to the message slide)
  {
    const n8 = notesFor(8), k = n8.indexOf('. ') + 2;
    const s = slide('Слоган и тон', PARK, n8.slice(k), 'Идея', 45);
    dialogTitle(s, T[9].title);
    pbox(s, M, TOP, W - 2 * M, 2.05, { fill: C.panel }); stripe(s, M, TOP, W - 2 * M);
    tx(s, [{ text: T[9].slogan[0], options: { fontFace: F.black, fontSize: 52, color: C.lime, breakLine: true } }, { text: T[9].slogan[1], options: { fontFace: F.black, fontSize: 52, color: C.white } }],
      { x: M, y: TOP + 0.1, w: W - 2 * M, h: 1.9 }, { align: 'center', valign: 'middle', lsm: 0.95 });
    const gap = 0.25, ow = (W - 2 * M - gap) / 2, oh = 0.85;
    T[9].tone.forEach(([kk, v], i) => {
      const x = M + (i % 2) * (ow + gap), y = TOP + 2.35 + Math.floor(i / 2) * (oh + 0.18);
      option(s, x, y, ow, oh, 'АБВГ'[i], [{ text: kk + ' — ', options: { fontFace: F.black, fontSize: 18, color: C.opt } }, { text: v, options: { fontFace: F.semi, fontSize: 18, color: C.opt } }]);
    });
  }

  // ===== 13 goal
  pres.addSection({ title: 'План' });
  {
    const s = slide('Цель', 'scene_bg1.png', notesFor(9), 'План', 40);
    dialogTitle(s, T[10].title);
    const gap = 0.35, cw = (W - 2 * M - gap) / 2, ch = 2.65;
    // team edit (03.12): labels for the digital column
    const funnels = T[10].funnels.map((f, i) => i === 1 ? [f[0], f[1], 'регистраций', f[3], 'активированных ' + f[4]] : f);
    funnels.forEach(([name, reg, regL, act, actL], i) => {
      const x = M + i * (cw + gap), iw = cw - 0.6;
      panel(s, x, TOP, cw, ch);
      tx(s, name, { x: x + 0.3, y: TOP + 0.25, w: iw, h: 0.45 }, { face: F.black, size: 22, color: C.lime });
      option(s, x + 0.3, TOP + 0.85, iw * (+reg / 750), 0.7, '1', [{ text: reg, options: { fontFace: F.black, fontSize: 24, color: C.opt } }, ...(regL ? [{ text: ' ' + regL, options: { fontFace: F.semi, fontSize: 18, color: C.opt } }] : [])], { fill: 1 });
      option(s, x + 0.3, TOP + 1.7, Math.max(iw * (+act / 750), 4.8), 0.7, '2', [{ text: act, options: { fontFace: F.black, fontSize: 24, color: C.opt } }, { text: ' ' + actL, options: { fontFace: F.semi, fontSize: 18, color: C.opt } }], { fill: 1, good: true });
    });
    quest(s, M, TOP + ch + 0.35, W - 2 * M, 0.85, T[10].plate);
    hint(s, T[10].line);
  }

  // ===== 14 channels: three-level funnel (split from v3 slide 11)
  {
    const s = slide('Каналы', 'scene_bg1.png', V2[10].notes, 'План', 40);
    dialogTitle(s, N.funnel.title);
    const ws = [W - 2 * M, W - 2 * M - 1.8, W - 2 * M - 3.6], oh = 1.05, gap = 0.28;
    N.funnel.levels.forEach(([lvl, ch], i) => {
      const x = (W - ws[i]) / 2, y = TOP + 0.15 + i * (oh + gap);
      option(s, x, y, ws[i], oh, String(i + 1), [{ text: lvl + ' — ', options: { fontFace: F.black, fontSize: 22, color: C.opt } }, { text: ch, options: { fontFace: F.semi, fontSize: 22, color: C.opt } }], { fill: 1, good: i === 2 });
    });
  }

  // ===== 15 media plan: four-stage timeline (split from v3 slide 11)
  {
    const s = slide('Медиаплан', 'scene_bg1.png', V2[11].notes, 'План', 40);
    dialogTitle(s, N.plan.title);
    const steps = T[11].steps, sx = M + 0.3, step = (W - 2 * M - 0.6) / steps.length, ly = TOP + 1.3;
    pbox(s, M, TOP, W - 2 * M, 3.6, { fill: C.panel, transparency: 8 }); stripe(s, M, TOP, W - 2 * M);
    s.addShape(pres.shapes.LINE, { x: sx + 0.3, y: ly, w: (steps.length - 1) * step, h: 0, line: { color: C.soft, width: 3, dashType: 'dash' } });
    steps.forEach(([k, v], i) => {
      const x = sx + i * step, cur = i === 2;
      pbox(s, x, ly - 0.32, 0.64, 0.64, { fill: cur ? C.lime : C.white, line: C.ink, step: 0.06 });
      tx(s, String(i + 1), { x, y: ly - 0.32, w: 0.64, h: 0.64 }, { face: F.black, size: 20, color: C.ink, align: 'center', valign: 'middle' });
      tx(s, k, { x, y: TOP + 0.35, w: step - 0.2, h: 0.5 }, { face: F.black, size: 24, color: cur ? C.lime : C.white });
      tx(s, v, { x, y: ly + 0.55, w: step - 0.35, h: 1.5 }, { size: 20 });
    });
    hint(s, N.plan.note);
  }

  // ===== 16 budget
  {
    const s = slide('Бюджет', 'scene_bg1.png', notesFor(12), 'План', 40);
    dialogTitle(s, T[12].title);
    pbox(s, M, TOP - 0.05, W - 2 * M, 4.35, { fill: C.panel, transparency: 8 }); stripe(s, M, TOP - 0.05, W - 2 * M);
    const items = V2[12].blocks.find(b => b.type === 'table').rows.slice(1).filter(r => !/^\*\*/.test(r[0]));
    [[C.lime, 'Детсады — 835 200 ₸ (60%)'], [C.mint, 'Цифровые каналы — 556 800 ₸ (40%)']].forEach(([c, t], i) => {
      const x = M + 0.35 + i * 4.6;
      s.addShape(pres.shapes.RECTANGLE, { x, y: TOP + 0.26, w: 0.22, h: 0.22, fill: { color: c }, line: { type: 'none' } });
      tx(s, runs(t, { fontFace: F.semi, fontSize: 18, color: C.white }), { x: x + 0.32, y: TOP + 0.15, w: 5.8, h: 0.42 });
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

  // ===== 17-18 carousel RU and KZ, large
  pres.addSection({ title: 'Креатив' });
  const carousel = (label, title, files, notes) => {
    const s = slide(label, 'scene_bg5.png', notes, 'Креатив', 30);
    dialogTitle(s, title, { h: 1.0 });
    const bh = 4.75, bw = bh * 0.8, gap = 0.4, x0 = (W - 3 * bw - 2 * gap) / 2, by = 2.15;
    files.forEach((f, i) => {
      const x = x0 + i * (bw + gap);
      pbox(s, x - 0.12, by - 0.12, bw + 0.24, bh + 0.24, { fill: C.ink });
      s.addImage({ path: A(f), x, y: by, w: bw, h: bh, altText: `${T[13].caps[i]}: баннер ${i + 1}` });
      pbox(s, x + bw / 2 - 1.25, by + bh + 0.08, 2.5, 0.48, { fill: C.panel, step: 0.06 });
      tx(s, T[13].caps[i], { x: x + bw / 2 - 1.25, y: by + bh + 0.08, w: 2.5, h: 0.48 }, { face: F.black, size: 18, color: C.lime, align: 'center', valign: 'middle' });
    });
  };
  carousel('Креатив: Instagram', T[13].title, ['b1_ru_feed.png', 'b2_ru_feed.png', 'b3_ru_feed.png'], notesFor(13));
  carousel('Креатив: Instagram', N.kz.title, ['b1_kz_feed.png', 'b2_kz_feed.png', 'b3_kz_feed.png'], N.kz.notes);

  // ===== 19 kindergartens
  {
    const s = slide('Креатив: детсады', 'scene_bg5.png', notesFor(14), 'Креатив', 30);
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

  // ===== 20-22 KPI, split in three
  pres.addSection({ title: 'Измерение' });
  {
    const s = slide('KPI', 'scene_bg3.png', N.kpiMain.notes, 'Измерение', 35);
    dialogTitle(s, T[15].title);
    table(s, T[15].table, { x: M, y: TOP, w: 7.9 }, { size: 18, colW: [4.9, 3.0], rowH: 0.62 });
    pbox(s, 8.9, TOP + 0.35, W - M - 8.9, 2.0, { fill: C.lime, line: C.ink });
    tx(s, N.kpiMain.big, { x: 8.9, y: TOP + 0.35, w: W - M - 8.9, h: 2.0 }, { face: F.black, size: 54, color: C.ink, align: 'center', valign: 'middle' });
    sprite(s, 'hero0_x10.png', 10.0, 7.4, 2.2);
  }
  {
    const s = slide('KPI', 'scene_bg3.png', N.kpiSrc.notes, 'Измерение', 35);
    dialogTitle(s, N.kpiSrc.title);
    table(s, N.kpiSrc.table, { x: M, y: TOP - 0.2, w: W - 2 * M }, { head: false, size: 20, colW: [4.4, W - 2 * M - 4.4], rowH: 0.78 });
  }
  {
    const s = slide('KPI', 'scene_bg3.png', N.kpiTodo.notes, 'Измерение', 35);
    dialogTitle(s, N.kpiTodo.title);
    const oh = 0.6, gap = 0.1;
    N.kpiTodo.items.forEach((t, i) => option(s, M, TOP - 0.2 + i * (oh + gap), 8.4, oh, String(i + 1), t, { face: F.semi, size: 18, good: i === 4, fill: i === 4 ? 1 : undefined }));
    sprite(s, 'hero0_x10.png', 10.1, 7.4, 2.6);
  }

  // ===== 23 divider
  pres.addSection({ title: 'Дополнительный челлендж' });
  {
    PAGE++;
    const s = pres.addSlide({ sectionTitle: 'Дополнительный челлендж' });
    scene(s, 'scene_bg3.png', 100);
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.72, fill: { color: C.ink, transparency: 12 }, line: { type: 'none' } });
    logo(s, M, 0.16);
    tx(s, `${PAGE}/${TOTAL}`, { x: W - M - 1.4, y: 0.16, w: 1.4, h: 0.4 }, { face: F.black, size: 15, color: C.mint, align: 'right', valign: 'middle' });
    pbox(s, 1.6, 2.4, W - 3.2, 1.9); stripe(s, 1.6, 2.4, W - 3.2);
    tx(s, V2.divider.title, { x: 1.6, y: 2.45, w: W - 3.2, h: 1.85 }, { face: F.black, size: 54, color: C.ink, align: 'center', valign: 'middle' });
    [0, 1, 2].forEach(i => pixelStar(s, W / 2 - 0.84 + i * 0.6, 4.65, 0.48, C.lime));
    sprite(s, 'hero0_x10.png', 1.9, 7.45, 2.4);
    s.addNotes(V2.divider.title + '.');
  }

  // ===== 24 risks
  {
    const s = slide('Риски', 'scene_bg5.png', notesFor(16), 'Дополнительный челлендж', 30);
    dialogTitle(s, T[16].title, { h: 1.0 });
    table(s, T[16].table, { x: M, y: 2.3, w: W - 2 * M }, { size: 18, colW: [3.7, 3.8, W - 2 * M - 7.5], rowH: 0.85 });
  }

  // ===== 25 A/B
  {
    const s = slide('A/B-тест', 'scene_bg5.png', notesFor(17), 'Дополнительный челлендж', 30);
    dialogTitle(s, T[17].title);
    const bh = 3.3, bw = bh * 0.8, gap = 0.45;
    ['b1_ru_feed.png', 'ab_B_ru_feed.png'].forEach((f, i) => {
      const x = M + i * (bw + gap);
      pbox(s, x - 0.1, TOP - 0.1, bw + 0.2, bh + 0.2, { fill: C.ink, step: 0.06 });
      s.addImage({ path: A(f), x, y: TOP, w: bw, h: bh, altText: T[17].caps[i] });
      tx(s, ['Вариант A', 'Вариант B'][i], { x, y: TOP + bh + 0.15, w: bw, h: 0.45 }, { face: F.black, size: 20, color: C.lime, align: 'center' });
    });
    const rx = M + 2 * bw + gap + 0.5, rw = W - M - rx;
    T[17].lines.forEach((l, i) => option(s, rx, TOP + i * 1.5, rw, 1.3, String(i + 1), l, { face: F.semi, size: 20 }));
  }

  // ===== 26-27 assumptions (reserve), three per slide
  pres.addSection({ title: 'Резерв' });
  [V2[18].blocks.slice(0, 3), V2[18].blocks.slice(3)].forEach(items => {
    const s = slide('Резерв: допущения', 'scene_bg5.png', notesFor(18), 'Резерв', 30);
    dialogTitle(s, V2[18].title, { h: 1.0 });
    items.forEach((b, i) => option(s, M, 2.35 + i * 1.5, W - 2 * M, 1.3, b.n, b.text, { face: F.body, size: 20 }));
  });

  // ===== 28-29 sources, 12 pt
  {
    const src = V2[19].sources, parts = [src.slice(0, 13), src.slice(13)];
    parts.forEach(list => {
      const s = slide('Источники', null, V2[19].header, 'Резерв');
      tx(s, V2[19].header, { x: M, y: 0.9, w: W - 2 * M, h: 0.32 }, { size: 12, color: C.soft });
      const half = Math.ceil(list.length / 2), cw = (W - 2 * M - 0.4) / 2;
      [list.slice(0, half), list.slice(half)].forEach((col, ci) => {
        s.addText(col.map((t, i) => ({ text: t, options: { breakLine: i < col.length - 1, paraSpaceAfter: 6 } })),
          { x: M + ci * (cw + 0.4), y: 1.35, w: cw, h: H - 1.55, fontFace: F.body, fontSize: 12, color: C.white, margin: 0, valign: 'top', isTextBox: true, fit: 'none' });
      });
    });
  }

  if (PAGE !== TOTAL) throw new Error(`page count ${PAGE} != TOTAL ${TOTAL}`);
  const out = path.join(ROOT, 'SecureBala_strategy_v4.pptx');
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log('written', out, PAGE, 'slides');
})();
