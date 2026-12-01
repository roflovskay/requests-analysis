// SecureBala defence deck, short version (v3 slide texts, v2 speaker notes/sources/chart data).
// Usage (from securebala-deck/): node src/build_v3.js
const path = require('path');
const fs = require('fs');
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

const THEME = {
  name: 'SecureBala', headFontFace: 'Nunito Black', bodyFontFace: 'Nunito',
  colors: { dk1: '0B0D26', lt1: 'FFFFFF', dk2: '3047A8', lt2: 'E8F56B', accent1: 'E8F56B', accent2: 'F09AD6', accent3: 'FFFFFF', accent4: '0B0D26', accent5: '4560C2', accent6: '25378D', hlink: 'E8F56B', folHlink: 'F09AD6' },
};
const COL = { cobalt: '3047A8', lime: 'E8F56B', pink: 'F09AD6', ink: '0B0D26', white: 'FFFFFF', row: '2B409C', deep: '25378D', line: '5D79D8', ref: 'C3CEFA', pale: 'DCE3FF' };
const F = { body: 'Nunito', semi: 'Nunito SemiBold', xb: 'Nunito ExtraBold', black: 'Nunito Black' };
const W = 13.333, H = 7.5, M = 0.42, BOTTOM = H - 0.75;
const BODY = 18, REF = 11;

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = T[1].title;

const logoObjects = [
  { image: { x: W - M - 1.86, y: H - 0.6, w: 0.25, h: 0.33, path: A('logo_glyph_x8.png') } },
  { text: { text: 'Secure', options: { x: W - M - 1.56, y: H - 0.61, w: 0.98, h: 0.36, fontFace: F.black, fontSize: 16, color: COL.pink, margin: 0, valign: 'middle', align: 'right' } } },
  { text: { text: 'Bala', options: { x: W - M - 0.58, y: H - 0.61, w: 0.58, h: 0.36, fontFace: F.black, fontSize: 16, color: COL.lime, margin: 0, valign: 'middle' } } },
];
pres.defineSlideMaster({ title: 'Title', background: { color: COL.cobalt }, objects: [] });
pres.defineSlideMaster({ title: 'Content', background: { color: COL.cobalt }, objects: [...logoObjects,
  { placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.38, w: W - 2 * M, h: 1.1, fontFace: F.black, fontSize: 32, color: COL.white, align: 'left', valign: 'top', margin: 0, lineSpacingMultiple: 0.95 }, text: '' } }] });
pres.defineSlideMaster({ title: 'Divider', background: { color: COL.cobalt }, objects: [...logoObjects,
  { placeholder: { options: { name: 'title', type: 'title', x: M, y: 2.9, w: W - 2 * M, h: 1.5, fontFace: F.black, fontSize: 54, color: COL.white, align: 'left', valign: 'middle', margin: 0 }, text: '' } }] });

// ---------- text ----------
// inline: [n] refs small; "→" in Arial (not in Nunito); **x** bold
function runs(src, base) {
  src = src.replace(/(\d) (?=\d{3}(\D|$))/g, '$1\u00A0');
  const out = [], re = /(\*\*[^*]+\*\*|\[\d+\](?:,\s*\[\d+\])*|→)/g;
  let last = 0, m;
  const push = (t, o) => { if (t) out.push({ text: t, options: { ...base, ...o } }); };
  while ((m = re.exec(src))) {
    push(src.slice(last, m.index), {});
    const t = m[0];
    if (t.startsWith('**')) push(t.slice(2, -2), { fontFace: F.xb, bold: false, color: base.boldColor || base.color });
    else if (t === '→') push(t, { fontFace: 'Arial' });
    else push(t, { fontSize: REF, color: base.refColor || COL.ref, fontFace: F.body });
    last = m.index + t.length;
  }
  push(src.slice(last), {});
  out.forEach(r => { delete r.options.boldColor; delete r.options.refColor; });
  return out;
}
function tx(slide, src, box, o = {}) {
  const base = { fontFace: o.face || F.body, fontSize: o.size || BODY, color: o.color || COL.white, refColor: o.refColor, boldColor: o.boldColor };
  slide.addText(Array.isArray(src) ? src : runs(src, base), { ...box, isTextBox: true, margin: 0, valign: o.valign || 'top', align: o.align || 'left', fit: 'none', lineSpacingMultiple: o.lsm || 1.0 });
}
// paragraphs: array of strings -> one box; paragraph props on every run
function paras(list, base, gap = 6) {
  const out = [];
  list.forEach((p, i) => {
    const r = runs(p, base);
    r.forEach(x => { x.options.paraSpaceAfter = i < list.length - 1 ? gap : 0; });
    r[r.length - 1].options.breakLine = i < list.length - 1;
    out.push(...r);
  });
  return out;
}

// ---------- shapes ----------
function pixelPoints(w, h, s, tail) {
  const p = [[2 * s, 0], [w - 2 * s, 0], [w - 2 * s, s], [w - s, s], [w - s, 2 * s], [w, 2 * s], [w, h - 2 * s], [w - s, h - 2 * s], [w - s, h - s], [w - 2 * s, h - s], [w - 2 * s, h]];
  if (tail != null) { const t = tail; p.push([t + 3 * s, h], [t + 3 * s, h + s], [t + 2 * s, h + s], [t + 2 * s, h + 2 * s], [t + s, h + 2 * s], [t + s, h + 3 * s], [t, h + 3 * s], [t, h]); }
  p.push([2 * s, h], [2 * s, h - s], [s, h - s], [s, h - 2 * s], [0, h - 2 * s], [0, 2 * s], [s, 2 * s], [s, s], [2 * s, s]);
  return [...p.map(([x, y]) => ({ x, y })), { close: true }];
}
function pixelBox(slide, x, y, w, h, o = {}) {
  const s = o.step || 0.07;
  slide.addShape(pres.shapes.CUSTOM_GEOMETRY, { x, y, w, h: h + (o.tail != null ? 3 * s : 0), points: pixelPoints(w, h, s, o.tail), rotate: o.rotate || 0,
    fill: { color: o.fill || COL.lime }, line: o.line === false ? { type: 'none' } : { color: o.line || COL.ink, width: o.lineW || 2.5 }, objectName: o.name || 'pixel box' });
}
function stamp(slide, x, y, w, h, label, o = {}) {
  pixelBox(slide, x, y, w, h, { rotate: o.rotate ?? -4, name: 'stamp', step: o.step });
  slide.addText(label, { x, y, w, h, rotate: o.rotate ?? -4, isTextBox: true, margin: 0, align: 'center', valign: 'middle', fontFace: F.black, fontSize: o.size || 36, color: COL.ink });
}
function table(slide, rows, box, o = {}) {
  const size = o.size || 16, border = { type: 'solid', pt: 0.75, color: COL.line };
  const data = rows.map((r, ri) => r.map((c, ci) => {
    const head = ri === 0, first = ci === 0 && !head;
    const base = { fontFace: head || first ? F.xb : F.body, fontSize: size, color: head ? COL.lime : COL.white };
    return { text: runs(c, base), options: { fill: { color: head ? COL.ink : (first ? COL.deep : (ri % 2 ? COL.cobalt : COL.row)) }, border: [border, border, border, border], valign: 'middle', margin: [0.08, 0.12, 0.08, 0.12] } };
  }));
  slide.addTable(data, { ...box, colW: o.colW, rowH: o.rowH, autoPage: false });
}
async function icon(name, color = '#0B0D26') {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(fa[name], { color, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}

// ---------- slide factory ----------
function notesFor(n) {
  const v = V2[n];
  return (v.notesLead ? v.notesLead + '\n' : '') + v.notes;
}
function content(title, notes, section) {
  const slide = pres.addSlide({ masterName: 'Content', sectionTitle: section });
  slide.addText(title, { placeholder: 'title' });
  if (notes) slide.addNotes(notes);
  return slide;
}
const TOP = 1.75;   // content start under a two-line title

(async () => {
  // speaker notes: v2 slide 4 speech splits into market (v3 slide 4) and competitors (v3 slide 5)
  const n4 = V2[4].notes, cut = n4.indexOf('Конкуренты делятся');
  const notesMarket = n4.slice(0, cut).trim(), notesComp = n4.slice(cut).trim();

  // 1. Title ------------------------------------------------------------
  pres.addSection({ title: 'Вступление' });
  {
    const s = pres.addSlide({ masterName: 'Title', sectionTitle: 'Вступление' });
    s.addImage({ path: A('logo_glyph_x8.png'), x: M, y: 0.6, w: 0.98, h: 1.3 });
    tx(s, [{ text: 'Secure', options: { color: COL.pink, fontFace: F.black, fontSize: 44 } }, { text: 'Bala', options: { color: COL.lime, fontFace: F.black, fontSize: 44 } }], { x: M + 1.15, y: 0.8, w: 5, h: 0.9 }, { valign: 'middle' });
    tx(s, T[1].title, { x: M, y: 2.4, w: 7.4, h: 1.9 }, { face: F.black, size: 40, lsm: 0.95 });
    s.addText(paras(T[1].lines, { fontFace: F.body, fontSize: 20, color: COL.white }, 8), { x: M, y: 4.6, w: 7.4, h: 1.6, isTextBox: true, margin: 0, valign: 'top' });
    const bh = 6.3, bw = bh * 0.8;
    s.addImage({ path: A('b2_ru_feed.png'), x: W - M - bw, y: (H - bh) / 2, w: bw, h: bh, altText: 'Баннер 2 карусели (RU)' });
    s.addNotes(notesFor(1));
  }

  // 2. Client & task: three number cards + lime plate -----------------------
  pres.addSection({ title: 'Клиент и рынок' });
  {
    const s = content(T[2].title, notesFor(2), 'Клиент и рынок');
    const gap = 0.3, cw = (W - 2 * M - 2 * gap) / 3, cy = TOP + 0.1, ch = 2.85;
    T[2].cards.forEach(([num, label], i) => {
      const x = M + i * (cw + gap);
      pixelBox(s, x, cy, cw, ch, { fill: COL.deep, line: false, name: 'card' });
      tx(s, num, { x: x + 0.3, y: cy + 0.3, w: cw - 0.6, h: 1.1 }, { face: F.black, size: 40, color: COL.lime, valign: 'middle' });
      tx(s, label, { x: x + 0.3, y: cy + 1.5, w: cw - 0.6, h: ch - 1.7 }, { size: BODY });
    });
    pixelBox(s, M, cy + ch + 0.45, W - 2 * M, 1.0, { name: 'task plate' });
    tx(s, T[2].plate, { x: M + 0.35, y: cy + ch + 0.45, w: W - 2 * M - 0.7, h: 1.0 }, { face: F.xb, size: 20, color: COL.ink, valign: 'middle' });
  }

  // 3. Problem: big number + chart ---------------------------------------
  {
    const s = content(T[3].title, notesFor(3), 'Клиент и рынок');
    tx(s, T[3].big, { x: M, y: TOP + 0.2, w: 4.6, h: 1.5 }, { face: F.black, size: 96, color: COL.lime });
    tx(s, T[3].bigText, { x: M, y: TOP + 1.75, w: 4.3, h: 1.6 }, { size: 20 });
    const rows = V2[3].chart.slice(1), cx = 5.2, cw = W - M - cx;
    tx(s, V2[3].chartCaption.match(/«(.*)»/)[1], { x: cx, y: TOP + 0.05, w: cw, h: 0.4 }, { face: F.xb, size: 16 });
    s.addChart(pres.charts.BAR, [{ name: '%', labels: rows.map(r => r[0]), values: rows.map(r => parseFloat(r[1].replace(',', '.'))) }], {
      x: cx - 0.1, y: TOP + 0.5, w: cw + 0.1, h: 3.95, barDir: 'bar', catAxisOrientation: 'maxMin',
      chartColors: [COL.lime, COL.white, COL.white, COL.white], barGapWidthPct: 40,
      showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: COL.white, dataLabelFontSize: 18, dataLabelFontFace: '+mn-lt', dataLabelFormatCode: '0.0',
      catAxisLabelColor: COL.white, catAxisLabelFontSize: 16, catAxisLabelFontFace: '+mn-lt', catAxisLineShow: false,
      valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 75, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, showTitle: false,
    });
    tx(s, T[3].line, { x: M, y: BOTTOM - 0.5, w: 9.5, h: 0.45 }, { size: BODY });
  }

  // 4. Market: three numbers --------------------------------------------------
  {
    const s = content(T[4].title, notesMarket, 'Клиент и рынок');
    const gap = 0.3, ws = [2.8, 3.6, W - 2 * M - 6.4 - 2 * gap];
    let nx = M;
    T[4].nums.forEach(([num, label], i) => {
      tx(s, num, { x: nx, y: TOP + 0.35, w: ws[i], h: 1.1 }, { face: F.black, size: 40, color: COL.lime, valign: 'bottom' });
      tx(s, label, { x: nx, y: TOP + 1.55, w: ws[i] - 0.2, h: 0.9 }, { size: 20 });
      nx += ws[i] + gap;
    });
    pixelBox(s, M, TOP + 2.75, W - 2 * M, 1.25, { fill: COL.deep, line: false, name: 'lesson note' });
    tx(s, T[4].line, { x: M + 0.35, y: TOP + 2.75, w: W - 2 * M - 0.7, h: 1.25 }, { size: 20, valign: 'middle' });
    tx(s, T[4].note, { x: M, y: BOTTOM - 0.35, w: 9.5, h: 0.3 }, { size: 12, color: COL.pale });
  }

  // 5. Competitors: table 7x3 ----------------------------------------------
  {
    const s = content(T[5].title, notesComp, 'Клиент и рынок');
    table(s, T[5].table, { x: M, y: TOP + 0.45, w: W - 2 * M }, { size: 16, colW: [3.0, 5.0, W - 2 * M - 8.0], rowH: 0.56 });
  }

  // 6. Audience: two cards -----------------------------------------------------
  {
    const s = content(T[6].title, notesFor(5), 'Клиент и рынок');
    const gap = 0.35, cw = (W - 2 * M - gap) / 2, cy = TOP + 0.1, ch = 3.55;
    T[6].cards.forEach(([head, body, goalLabel, goal], i) => {
      const x = M + i * (cw + gap);
      pixelBox(s, x, cy, cw, ch, { fill: i === 0 ? COL.deep : COL.row, line: false, name: 'segment card' });
      tx(s, head, { x: x + 0.35, y: cy + 0.3, w: cw - 0.7, h: 0.6 }, { face: F.black, size: 28, color: COL.lime });
      tx(s, body, { x: x + 0.35, y: cy + 1.0, w: cw - 0.7, h: 1.1 }, { size: 20 });
      tx(s, goalLabel, { x: x + 0.35, y: cy + 2.25, w: 2.6, h: 0.9 }, { size: BODY, valign: 'middle', color: COL.pale });
      stamp(s, x + cw - 2.35, cy + 2.2, 2.0, 0.95, goal, { size: 36, rotate: -3 });
    });
    tx(s, T[6].line, { x: M, y: BOTTOM - 0.85, w: W - 2 * M - 2.3, h: 0.8 }, { size: BODY });
  }

  // 7. Positioning map ------------------------------------------------------
  pres.addSection({ title: 'Идея' });
  {
    const s = content(T[7].title, notesFor(6), 'Идея');
    const mx = M + 0.2, my = TOP, mw = W - 2 * M - 0.4, mh = BOTTOM - 0.85 - my;
    const cx = mx + mw / 2, cy = my + mh / 2;
    s.addShape(pres.shapes.LINE, { x: mx, y: cy, w: mw, h: 0, line: { color: COL.pale, width: 1.5, endArrowType: 'triangle' } });
    s.addShape(pres.shapes.LINE, { x: cx, y: my, w: 0, h: mh, line: { color: COL.pale, width: 1.5, beginArrowType: 'triangle' } });
    const lab = (t, x, y, w, al) => tx(s, t, { x, y, w, h: 0.32 }, { face: F.semi, size: 14, color: COL.pale, align: al });
    lab('смотрит', mx, cy + 0.08, 1.5, 'left'); lab('действует', mx + mw - 1.6, cy + 0.08, 1.6, 'right');
    lab('казахстанский контекст', cx + 0.15, my - 0.02, 3.2, 'left'); lab('универсальный контекст', cx + 0.15, my + mh - 0.32, 3.2, 'left');
    const chip = (t, x, y, w, sub, subW) => {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.5, rectRadius: 0.07, fill: { color: COL.white }, line: { type: 'none' } });
      tx(s, t, { x, y, w, h: 0.5 }, { face: F.xb, size: 16, color: COL.ink, align: 'center', valign: 'middle' });
      if (sub) tx(s, sub, { x: x + (w - (subW || w)) / 2, y: y + 0.56, w: subW || w, h: 0.32 }, { face: F.semi, size: 14, color: COL.pale, align: 'center' });
    };
    const qy = my + 0.55;                      // upper quadrants
    chip('Мультфильмы МЧС «Айа и Тентек»', mx + 0.7, qy, 3.9);
    chip('Офлайн-тренинги', cx + 0.45, qy, 2.4, 'разово, от 10 000 ₸', 2.6);
    stamp(s, cx + 3.35, qy - 0.08, 2.5, 0.66, 'SecureBala', { size: 22, rotate: -3 });
    tx(s, 'регулярно, от 3 300 ₸/мес при оплате за год', { x: cx + 3.0, y: qy + 0.68, w: 3.2, h: 0.6 }, { face: F.semi, size: 14, color: COL.lime, align: 'center' });
    const ly = cy + 0.75;                      // lower quadrants
    chip('«Аркадий Паровозов»', mx + 1.0, ly, 3.0);
    chip('BabyBus', cx + 1.5, ly, 2.0);
    tx(s, T[7].line, { x: M, y: BOTTOM - 0.72, w: W - 2 * M - 2.3, h: 0.7 }, { size: BODY });
    tx(s, 'Источник по «Айа и Тентек»: [22]', { x: M, y: BOTTOM - 0.02, w: 5, h: 0.25 }, { size: REF, color: COL.ref });
  }

  // 8. Big Idea --------------------------------------------------------------
  {
    const s = content(T[8].title, notesFor(7), 'Идея');
    const vy = TOP + 0.35, bx = 2.35;
    pixelBox(s, bx, vy, 2.5, 2.1, { tail: 0.45, step: 0.1, name: 'question bubble' });
    tx(s, '?', { x: bx, y: vy, w: 2.5, h: 2.1 }, { face: F.black, size: 120, color: COL.ink, align: 'center', valign: 'middle' });
    s.addShape(pres.shapes.RIGHT_ARROW, { x: bx + 2.95, y: vy + 0.75, w: 1.3, h: 0.6, fill: { color: COL.white }, line: { type: 'none' } });
    stamp(s, bx + 4.7, vy + 0.3, 3.6, 1.5, 'Знает.', { size: 60, step: 0.1 });
    tx(s, [...runs(T[8].example + ' ', { fontFace: F.body, fontSize: 24, color: COL.white }), { text: T[8].exampleAnswer, options: { fontFace: F.black, fontSize: 24, color: COL.lime } }],
      { x: M, y: vy + 2.85, w: W - 2 * M, h: 0.9 }, { align: 'center' });
    tx(s, T[8].note, { x: M, y: BOTTOM - 0.35, w: 9, h: 0.3 }, { size: 12, color: COL.pale, refColor: COL.ref });
  }

  // 9. Slogan & tone -----------------------------------------------------------
  {
    const s = content(T[9].title, notesFor(8), 'Идея');
    tx(s, [{ text: T[9].slogan[0], options: { fontFace: F.black, fontSize: 54, color: COL.lime, breakLine: true } }, { text: T[9].slogan[1], options: { fontFace: F.black, fontSize: 54, color: COL.white } }],
      { x: M, y: TOP + 0.1, w: W - 2 * M, h: 2.0 }, { align: 'center', valign: 'middle' });
    const gap = 0.25, cw = (W - 2 * M - 3 * gap) / 4, cy = TOP + 2.45, ch = 2.0;
    T[9].tone.forEach(([k, v], i) => {
      const x = M + i * (cw + gap);
      pixelBox(s, x, cy, cw, ch, { fill: COL.deep, line: false, name: 'tone card' });
      tx(s, k, { x: x + 0.25, y: cy + 0.22, w: cw - 0.5, h: 0.8 }, { face: F.black, size: 22, color: COL.lime });
      tx(s, v, { x: x + 0.25, y: cy + 1.05, w: cw - 0.5, h: 0.75 }, { size: BODY });
    });
  }

  // 10. Goal: two funnels -------------------------------------------------------
  pres.addSection({ title: 'План' });
  {
    const s = content(T[10].title, notesFor(9), 'План');
    const gap = 0.6, cw = (W - 2 * M - gap) / 2, maxW = cw, top = TOP + 0.05;
    T[10].funnels.forEach(([name, reg, regL, act, actL], i) => {
      const x = M + i * (cw + gap);
      tx(s, name, { x, y: top, w: cw, h: 0.45 }, { face: F.black, size: 22, color: COL.white });
      const w1 = maxW * (+reg / 750), w2 = maxW * (+act / 750);
      s.addShape(pres.shapes.RECTANGLE, { x, y: top + 0.55, w: w1, h: 0.85, fill: { color: COL.white }, line: { type: 'none' } });
      tx(s, [{ text: reg, options: { fontFace: F.black, fontSize: 32, color: COL.ink } }, ...(regL ? [{ text: ' ' + regL, options: { fontFace: F.semi, fontSize: BODY, color: COL.ink } }] : [])],
        { x: x + 0.2, y: top + 0.55, w: w1 - 0.3, h: 0.85 }, { valign: 'middle' });
      tx(s, '→', { x, y: top + 1.42, w: 0.6, h: 0.3 }, { size: 16, color: COL.pale });
      s.addShape(pres.shapes.RECTANGLE, { x, y: top + 1.75, w: w2, h: 0.85, fill: { color: COL.lime }, line: { type: 'none' } });
      tx(s, [{ text: act, options: { fontFace: F.black, fontSize: 32, color: COL.ink } }, { text: ' ' + actL, options: { fontFace: F.semi, fontSize: BODY, color: COL.ink } }],
        { x: x + 0.2, y: top + 1.75, w: Math.max(w2, 3.2) - 0.3, h: 0.85 }, { valign: 'middle' });
    });
    pixelBox(s, M, top + 3.0, W - 2 * M, 0.85, { name: 'goal plate' });
    tx(s, T[10].plate, { x: M + 0.35, y: top + 3.0, w: W - 2 * M - 0.7, h: 0.85 }, { face: F.xb, size: 20, color: COL.ink, valign: 'middle' });
    tx(s, T[10].line, { x: M, y: BOTTOM - 0.8, w: W - 2 * M - 2.3, h: 0.75 }, { size: BODY });
  }

  // 11. Channels & media plan: timeline + channel icons ---------------------------
  {
    const s = content(T[11].title, V2[10].notes + '\n\n' + V2[11].notes, 'План');
    const n = T[11].steps.length, sx = M + 0.2, sw = W - 2 * M - 0.4, step = sw / n, ly = TOP + 0.95;
    s.addShape(pres.shapes.LINE, { x: sx, y: ly, w: sw, h: 0, line: { color: COL.pale, width: 2 } });
    T[11].steps.forEach(([k, v], i) => {
      const x = sx + i * step, hl = i === 2;
      pixelBox(s, x, ly - 0.22, 0.44, 0.44, { fill: hl ? COL.lime : COL.white, line: COL.ink, step: 0.05, name: 'milestone' });
      tx(s, k, { x, y: TOP + 0.05, w: step - 0.2, h: 0.5 }, { face: F.black, size: 22, color: hl ? COL.lime : COL.white });
      tx(s, v, { x, y: ly + 0.4, w: step - 0.3, h: 1.3 }, { size: BODY });
    });
    const icons = ['FaChalkboardTeacher', 'FaWhatsapp', 'FaInstagram', 'FaVideo', 'FaNewspaper'];
    const iw = (W - 2 * M) / 5, iy = TOP + 3.0;
    for (let i = 0; i < 5; i++) {
      const x = M + i * iw, d = 0.95;
      s.addShape(pres.shapes.OVAL, { x: x + (iw - d) / 2, y: iy, w: d, h: d, fill: { color: COL.lime }, line: { type: 'none' } });
      s.addImage({ data: await icon(icons[i]), x: x + (iw - 0.5) / 2, y: iy + 0.225, w: 0.5, h: 0.5 });
      tx(s, T[11].channels[i], { x, y: iy + 1.05, w: iw, h: 0.6 }, { size: BODY, align: 'center' });
    }
    tx(s, T[11].note, { x: M, y: BOTTOM - 0.3, w: 6, h: 0.3 }, { size: 12, color: COL.pale });
  }

  // 12. Budget chart -----------------------------------------------------------
  {
    const s = content(T[12].title, notesFor(12), 'План');
    const bt = V2[12].blocks.find(b => b.type === 'table').rows.slice(1);
    const items = bt.filter(r => !/^\*\*/.test(r[0]));             // 7 budget lines (group and total rows are bold)
    const label = r => r[0].replace(/\s*\(.*\)$/, '');                // drop the parenthetical detail on the axis label
    const vals = items.map(r => +r[1].replace(/\s/g, ''));
    [[COL.lime, 'Детсады — 835 200 ₸ (60%)'], [COL.white, 'Цифровые каналы — 556 800 ₸ (40%)']].forEach(([c, t], i) => {
      const x = M + i * 4.6;
      s.addShape(pres.shapes.RECTANGLE, { x, y: TOP + 0.05, w: 0.22, h: 0.22, fill: { color: c }, line: { type: 'none' } });
      tx(s, t, { x: x + 0.32, y: TOP - 0.03, w: 4.3, h: 0.38 }, { face: F.semi, size: 16 });
    });
    s.addChart(pres.charts.BAR, [{ name: '₸', labels: items.map(label), values: vals }], {
      x: M - 0.1, y: TOP + 0.35, w: W - 2 * M + 0.1, h: 3.95, barDir: 'bar', catAxisOrientation: 'maxMin',
      chartColors: [COL.lime, COL.lime, COL.lime, COL.lime, COL.white, COL.white, COL.white], barGapWidthPct: 35,
      showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: COL.white, dataLabelFontSize: 16, dataLabelFontFace: '+mn-lt', dataLabelFormatCode: '#,##0',
      catAxisLabelColor: COL.white, catAxisLabelFontSize: 14, catAxisLabelFontFace: '+mn-lt', catAxisLineShow: false,
      valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 470000, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, showTitle: false,
    });
    tx(s, T[12].line, { x: M, y: BOTTOM - 0.75, w: W - 2 * M - 2.3, h: 0.7 }, { size: BODY });
  }

  // 13. Carousel banners --------------------------------------------------------
  pres.addSection({ title: 'Креатив' });
  {
    const s = content(T[13].title, notesFor(13), 'Креатив');
    const bh = 4.75, bw = bh * 0.8, gap = 0.35, x0 = (W - 3 * bw - 2 * gap) / 2, by = TOP - 0.1;
    ['b1_ru_feed.png', 'b2_ru_feed.png', 'b3_ru_feed.png'].forEach((f, i) => {
      const x = x0 + i * (bw + gap);
      s.addImage({ path: A(f), x, y: by, w: bw, h: bh, altText: `Баннер ${i + 1} карусели (RU)` });
      tx(s, T[13].caps[i], { x, y: by + bh + 0.08, w: bw, h: 0.4 }, { face: F.black, size: 20, color: COL.lime, align: 'center' });
    });
  }

  // 14. Kindergartens: poster + sticker + leaflet -------------------------------------
  {
    const s = content(T[14].title, notesFor(14), 'Креатив');
    const ih = 3.75, items = [['b3_kz_print.png', 0.8], ['sticker.png', 1], ['leaflet_ru.png', 1080 / 1528]];
    const ws = items.map(([, r]) => ih * r), gap = 0.6, x0 = (W - ws.reduce((a, b) => a + b) - 2 * gap) / 2;
    let x = x0;
    items.forEach(([f], i) => {
      s.addImage({ path: A(f), x, y: TOP, w: ws[i], h: ih, altText: T[14].caps[i] });
      tx(s, T[14].caps[i], { x: x - 0.25, y: TOP + ih + 0.12, w: ws[i] + 0.5, h: 0.65 }, { size: BODY, align: 'center' });
      x += ws[i] + gap;
    });
    tx(s, T[14].line, { x: M, y: BOTTOM - 0.4, w: 8, h: 0.4 }, { face: F.xb, size: BODY, color: COL.lime });
  }

  // 15. KPI table -------------------------------------------------------------
  pres.addSection({ title: 'Измерение' });
  {
    const s = content(T[15].title, notesFor(15), 'Измерение');
    table(s, T[15].table, { x: M, y: TOP, w: 9.0 }, { size: 18, colW: [5.6, 3.4], rowH: 0.56 });
    pixelBox(s, M, TOP + 3.75, W - 2 * M - 2.3, 0.85, { name: 'launch condition' });
    tx(s, T[15].line, { x: M + 0.3, y: TOP + 3.75, w: W - 2 * M - 2.9, h: 0.85 }, { face: F.xb, size: BODY, color: COL.ink, valign: 'middle' });
  }

  // Divider ------------------------------------------------------------------
  pres.addSection({ title: 'Дополнительный челлендж' });
  { const s = pres.addSlide({ masterName: 'Divider', sectionTitle: 'Дополнительный челлендж' }); s.addText(V2.divider.title, { placeholder: 'title' }); }

  // 16. Risks table ------------------------------------------------------------
  {
    const s = content(T[16].title, notesFor(16), 'Дополнительный челлендж');
    table(s, T[16].table, { x: M, y: TOP, w: W - 2 * M }, { size: 18, colW: [3.6, 3.8, W - 2 * M - 7.4], rowH: 0.8 });
  }

  // 17. A/B test: two mini banners ---------------------------------------------------
  {
    const s = content(T[17].title, notesFor(17), 'Дополнительный челлендж');
    const bh = 3.9, bw = bh * 0.8, gap = 0.4;
    ['b1_ru_feed.png', 'ab_B_ru_feed.png'].forEach((f, i) => {
      const x = M + i * (bw + gap);
      s.addImage({ path: A(f), x, y: TOP, w: bw, h: bh, altText: T[17].caps[i] });
      tx(s, T[17].caps[i], { x, y: TOP + bh + 0.1, w: bw, h: 0.8 }, { size: 16 });
    });
    const rx = M + 2 * bw + gap + 0.6;
    s.addText(paras(T[17].lines, { fontFace: F.body, fontSize: 22, color: COL.white }, 18), { x: rx, y: TOP + 0.4, w: W - M - rx, h: 3.0, isTextBox: true, margin: 0, valign: 'top' });
  }

  // 18. Assumptions (reserve) --------------------------------------------------------
  pres.addSection({ title: 'Резерв' });
  {
    const s = content(V2[18].title, notesFor(18), 'Резерв');
    const items = V2[18].blocks, rowH = (BOTTOM - TOP) / items.length;
    items.forEach((b, i) => {
      const y = TOP + i * rowH;
      pixelBox(s, M, y + 0.08, 0.5, 0.5, { step: 0.05, name: 'number' });
      tx(s, b.n, { x: M, y: y + 0.08, w: 0.5, h: 0.5 }, { face: F.black, size: 18, color: COL.ink, align: 'center', valign: 'middle' });
      tx(s, b.text, { x: M + 0.75, y, w: W - 2 * M - 0.75 - (i === items.length - 1 ? 2.2 : 0), h: rowH - 0.04 }, { size: BODY, valign: 'middle' });
    });
  }

  // 19. Sources, 10 pt, two columns; continues on a second slide -------------------------
  {
    const src = V2[19].sources, parts = [src.slice(0, 13), src.slice(13)];
    parts.forEach((list, k) => {
      const s = pres.addSlide({ masterName: 'Content', sectionTitle: 'Резерв' });
      s.addText(k ? 'Источники (продолжение)' : 'Источники', { placeholder: 'title' });
      tx(s, V2[19].header, { x: M, y: 1.0, w: W - 2 * M, h: 0.3 }, { size: 11, color: COL.pale });
      const half = Math.ceil(list.length / 2), cw = (W - 2 * M - 0.4) / 2;
      [list.slice(0, half), list.slice(half)].forEach((col, ci) => {
        s.addText(col.map((t, i) => ({ text: t, options: { breakLine: i < col.length - 1, paraSpaceAfter: 6 } })),
          { x: M + ci * (cw + 0.4), y: 1.45, w: cw, h: BOTTOM - 1.45 - (ci ? 0.1 : 0), fontFace: F.body, fontSize: 11, color: COL.white, margin: 0, valign: 'top', isTextBox: true, fit: 'none' });
      });
    });
  }

  const out = path.join(ROOT, 'SecureBala_strategy_v3.pptx');
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log('written', out);
})();
