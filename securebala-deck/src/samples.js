// Two style samples (slides 1 and 3 of v3) for directions A "game as stage" and B "editorial poster".
// Usage (from securebala-deck/): node src/samples.js
const path = require('path');
const pptxgen = require('pptxgenjs');
const { parse } = require('./parse');
const { T } = require('./v3');

const ROOT = path.resolve(__dirname, '..');
const A = f => path.join(ROOT, 'assets', f);
const V2 = parse(path.join(ROOT, 'SecureBala_presentation_v2.md'));
const W = 13.333, H = 7.5;
const F = { body: 'Nunito', semi: 'Nunito SemiBold', xb: 'Nunito ExtraBold', black: 'Nunito Black' };
const C = { cobalt: '3047A8', lime: 'E8F56B', pink: 'F09AD6', ink: '0B0D26', white: 'FFFFFF', ref: 'C3CEFA',
  // the game's own UI colours (securebala.html: dialog #f4f1ff, accent #7dffb2, name #6f78ff, panel #1b1f55, text #2a2f6b)
  dlg: 'F4F1FF', mint: '7DFFB2', name: '6F78FF', panel: '1B1F55', dtext: '2A2F6B' };

function runs(src, base) {
  src = src.replace(/(\d) (?=\d{3}(\D|$))/g, '$1 ');
  const out = [], re = /(\[\d+\](?:,\s*\[\d+\])*|→)/g; let last = 0, m;
  const push = (t, o) => { if (t) out.push({ text: t, options: { ...base, ...o } }); };
  while ((m = re.exec(src))) { push(src.slice(last, m.index), {}); push(m[0], m[0] === '→' ? { fontFace: 'Arial' } : { fontSize: 11, color: base.refColor || C.ref, fontFace: F.body }); last = m.index + m[0].length; }
  push(src.slice(last), {}); out.forEach(r => delete r.options.refColor); return out;
}
const tx = (s, src, box, o = {}) => s.addText(Array.isArray(src) ? src : runs(src, { fontFace: o.face || F.body, fontSize: o.size || 18, color: o.color || C.white, refColor: o.refColor }),
  { ...box, isTextBox: true, margin: 0, valign: o.valign || 'top', align: o.align || 'left', fit: 'none', lineSpacingMultiple: o.lsm || 1, rotate: o.rotate || 0 });
function pixelPoints(w, h, s) {
  const p = [[2*s,0],[w-2*s,0],[w-2*s,s],[w-s,s],[w-s,2*s],[w,2*s],[w,h-2*s],[w-s,h-2*s],[w-s,h-s],[w-2*s,h-s],[w-2*s,h],[2*s,h],[2*s,h-s],[s,h-s],[s,h-2*s],[0,h-2*s],[0,2*s],[s,2*s],[s,s],[2*s,s]];
  return [...p.map(([x, y]) => ({ x, y })), { close: true }];
}
const pbox = (s, pres, x, y, w, h, o = {}) => s.addShape(pres.shapes.CUSTOM_GEOMETRY, { x, y, w, h, points: pixelPoints(w, h, o.step || 0.07), rotate: o.rotate || 0,
  fill: { color: o.fill || C.lime, transparency: o.transparency || 0 }, line: o.line ? { color: o.line, width: o.lineW || 2.5 } : { type: 'none' } });
// 5-point pixel star (7x7 grid)
function pixelStar(s, pres, x, y, size, color) {
  const g = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '##...##'], c = size / 7;
  g.forEach((row, r) => [...row].forEach((ch, k) => { if (ch === '#') s.addShape(pres.shapes.RECTANGLE, { x: x + k * c, y: y + r * c, w: c + 0.002, h: c + 0.002, fill: { color }, line: { type: 'none' } }); }));
}
const logo = (s, x, y, scale = 1, onLight = false) => {
  s.addImage({ path: A('logo_glyph_x8.png'), x, y, w: 0.3 * scale, h: 0.4 * scale });
  tx(s, [{ text: 'Secure', options: { fontFace: F.black, fontSize: 18 * scale, color: onLight ? C.ink : C.pink } }, { text: 'Bala', options: { fontFace: F.black, fontSize: 18 * scale, color: onLight ? C.cobalt : C.lime } }],
    { x: x + 0.38 * scale, y, w: 2.4 * scale, h: 0.4 * scale }, { valign: 'middle' });
};
const surveyRows = V2[3].chart.slice(1);
const chartCaption = V2[3].chartCaption.match(/«(.*)»/)[1];

// ======================= A: game as stage =======================
async function directionA() {
  const pres = new pptxgen(); pres.layout = 'LAYOUT_WIDE';
  // A1 title: night Almaty from the game, hero, dialog box
  {
    const s = pres.addSlide();
    s.addImage({ path: A('scene_bg3.png'), x: 0, y: 0, w: W, h: H });
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.75, fill: { color: C.ink, transparency: 25 }, line: { type: 'none' } });
    logo(s, 0.45, 0.18);
    [0, 1, 2].forEach(i => pixelStar(s, pres, 11.45 + i * 0.48, 0.2, 0.36, C.lime));
    // banner 2 as the "screen" the hero stands in front of
    const bh = 5.35, bw = bh * 0.8;
    pbox(s, pres, 8.45, 1.15, bw + 0.3, bh + 0.3, { fill: C.ink, step: 0.08, rotate: 3 });
    s.addImage({ path: A('b2_ru_feed.png'), x: 8.6, y: 1.3, w: bw, h: bh, rotate: 3 });
    // dialog box in the game's style
    const dx = 0.55, dy = 1.45, dw = 7.45, dh = 3.55;
    pbox(s, pres, dx, dy, dw, dh, { fill: C.dlg, step: 0.08 });
    s.addShape(pres.shapes.RECTANGLE, { x: dx + 0.16, y: dy, w: dw - 0.32, h: 0.09, fill: { color: C.mint }, line: { type: 'none' } });
    tx(s, 'SecureBala', { x: dx + 0.4, y: dy + 0.32, w: 4, h: 0.4 }, { face: F.black, size: 18, color: C.name });
    tx(s, T[1].title, { x: dx + 0.4, y: dy + 0.8, w: dw - 0.8, h: 1.6 }, { face: F.black, size: 38, color: C.ink, lsm: 0.95 });
    s.addText(T[1].lines.map((l, i) => ({ text: l, options: { breakLine: i < 2, paraSpaceAfter: 4 } })), { x: dx + 0.4, y: dy + 2.4, w: dw - 0.8, h: 1.05, fontFace: F.semi, fontSize: 16, color: C.dtext, margin: 0, valign: 'top', isTextBox: true });
    // hero, standing on the street of the background
    s.addImage({ path: A('hero0_x10.png'), x: 5.2, y: 4.55, w: 2.1, h: 3.0 });
    // hint bar like the game's bottom bar
    s.addNotes(V2[1].notes);
  }
  // A2 problem: survey answers as the game's answer options, the top answer marked "correct"
  {
    const s = pres.addSlide();
    s.addImage({ path: A('scene_bg2.png'), x: 0, y: 0, w: W, h: H });
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: H, fill: { color: C.ink, transparency: 55 }, line: { type: 'none' } });
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: W, h: 0.75, fill: { color: C.ink, transparency: 15 }, line: { type: 'none' } });
    logo(s, 0.45, 0.18);
    tx(s, 'УРОВЕНЬ 2 · ПРОБЛЕМА И СПРОС', { x: 3.5, y: 0.18, w: 6.3, h: 0.4 }, { face: F.black, size: 16, color: C.white, align: 'center', valign: 'middle' });
    [0, 1].forEach(i => pixelStar(s, pres, 11.45 + i * 0.48, 0.2, 0.36, C.lime)); pixelStar(s, pres, 12.41, 0.2, 0.36, '5D79D8');
    // title in the dialog box
    pbox(s, pres, 0.55, 1.0, W - 1.1, 1.3, { fill: C.dlg, step: 0.08 });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.71, y: 1.0, w: W - 1.42, h: 0.09, fill: { color: C.mint }, line: { type: 'none' } });
    tx(s, T[3].title, { x: 0.95, y: 1.18, w: W - 1.9, h: 1.0 }, { face: F.black, size: 30, color: C.ink, valign: 'middle', lsm: 0.95 });
    // score panel (game portrait panel colours)
    const px = 0.55, py = 2.6, pw = 3.9, ph = 3.85;
    pbox(s, pres, px, py, pw, ph, { fill: C.panel, step: 0.08 });
    s.addShape(pres.shapes.RECTANGLE, { x: px + 0.16, y: py, w: pw - 0.32, h: 0.09, fill: { color: C.mint }, line: { type: 'none' } });
    tx(s, T[3].big, { x: px + 0.3, y: py + 0.4, w: pw - 0.6, h: 1.3 }, { face: F.black, size: 76, color: C.lime });
    tx(s, T[3].bigText, { x: px + 0.3, y: py + 1.85, w: pw - 0.6, h: 1.8 }, { size: 18 });
    // answer options
    const ox = 4.8, ow = W - 0.55 - ox, oy = 2.6, oh = 0.72, gap = 0.16;
    tx(s, chartCaption, { x: ox, y: oy - 0.05, w: ow, h: 0.4 }, { face: F.xb, size: 16 });
    surveyRows.forEach(([label, val], i) => {
      const y = oy + 0.45 + i * (oh + gap), v = parseFloat(val.replace(',', '.'));
      const good = i === 0;
      s.addShape(pres.shapes.RECTANGLE, { x: ox, y, w: ow, h: oh, fill: { color: C.white }, line: { color: '14143A', width: 2.5 } });
      s.addShape(pres.shapes.RECTANGLE, { x: ox, y, w: ow * v / 100, h: oh, fill: { color: good ? C.mint : 'DCE3FF' }, line: { type: 'none' } });
      s.addShape(pres.shapes.RECTANGLE, { x: ox + 0.14, y: y + 0.13, w: 0.46, h: oh - 0.26, fill: { color: good ? '2E8B3E' : C.name }, line: { type: 'none' } });
      tx(s, ['А', 'Б', 'В', 'Г'][i], { x: ox + 0.14, y: y + 0.13, w: 0.46, h: oh - 0.26 }, { face: F.black, size: 16, color: C.white, align: 'center', valign: 'middle' });
      tx(s, label, { x: ox + 0.8, y, w: ow - 2.0, h: oh }, { face: F.xb, size: 18, color: '14143A', valign: 'middle' });
      tx(s, val + '%', { x: ox + ow - 1.25, y, w: 1.1, h: oh }, { face: F.black, size: 20, color: '14143A', align: 'right', valign: 'middle' });
    });
    s.addShape(pres.shapes.RECTANGLE, { x: 0, y: H - 0.55, w: W, h: 0.55, fill: { color: '000000', transparency: 30 }, line: { type: 'none' } });
    tx(s, T[3].line, { x: 0, y: H - 0.55, w: W, h: 0.55 }, { face: F.semi, size: 18, align: 'center', valign: 'middle' });
    s.addNotes(V2[3].notes);
  }
  await pres.writeFile({ fileName: path.join(ROOT, 'samples', 'A_game.pptx') });
}

// ======================= B: editorial poster =======================
async function directionB() {
  const pres = new pptxgen(); pres.layout = 'LAYOUT_WIDE';
  // B1 title: lime field, giant slogan, banner bleeding off the edge
  {
    const s = pres.addSlide(); s.background = { color: C.lime };
    tx(s, 'Знает?', { x: 0.5, y: 0.55, w: 8.5, h: 2.1 }, { face: F.black, size: 150, color: C.ink, lsm: 0.85 });
    tx(s, 'Знает.', { x: 0.5, y: 2.35, w: 8.5, h: 2.1 }, { face: F.black, size: 150, color: C.cobalt, lsm: 0.85 });
    tx(s, T[1].title, { x: 0.55, y: 4.85, w: 7.2, h: 1.0 }, { face: F.black, size: 28, color: C.ink, lsm: 0.95 });
    s.addText(T[1].lines.map((l, i) => ({ text: l, options: { breakLine: i < 2, paraSpaceAfter: 3 } })), { x: 0.55, y: 5.95, w: 7.2, h: 1.1, fontFace: F.semi, fontSize: 16, color: C.ink, margin: 0, valign: 'top', isTextBox: true });
    const bh = 6.4, bw = bh * 0.8;
    s.addImage({ path: A('b2_ru_feed.png'), x: 8.3, y: 0.75, w: bw, h: bh, rotate: -5 });
    s.addImage({ path: A('hero0_x10.png'), x: 7.2, y: 5.15, w: 1.6, h: 2.29 });
    logo(s, 0.55, 0.22, 0.9, true);
    s.addNotes(V2[1].notes);
  }
  // B2 problem: split field, giant number left, chart on ink right
  {
    const s = pres.addSlide(); s.background = { color: C.cobalt };
    const sx = 6.3;
    s.addShape(pres.shapes.RECTANGLE, { x: sx, y: 0, w: W - sx, h: H, fill: { color: C.ink }, line: { type: 'none' } });
    tx(s, T[3].big, { x: 0.4, y: 1.3, w: 5.9, h: 2.2 }, { face: F.black, size: 130, color: C.lime, lsm: 0.85 });
    tx(s, T[3].bigText, { x: 0.55, y: 3.75, w: 5.3, h: 1.6 }, { size: 24, lsm: 1.05 });
    tx(s, T[3].line, { x: 0.55, y: 6.55, w: 5.5, h: 0.5 }, { face: F.semi, size: 18 });
    logo(s, 0.55, 0.3, 0.9);
    tx(s, T[3].title, { x: sx + 0.5, y: 0.5, w: W - sx - 0.95, h: 2.1 }, { face: F.black, size: 32, color: C.white, lsm: 0.95 });
    tx(s, chartCaption, { x: sx + 0.5, y: 2.85, w: W - sx - 0.95, h: 0.4 }, { face: F.semi, size: 14, color: 'AEBBEF' });
    s.addChart(pres.charts.BAR, [{ name: '%', labels: surveyRows.map(r => r[0]), values: surveyRows.map(r => parseFloat(r[1].replace(',', '.'))) }], {
      x: sx + 0.35, y: 3.3, w: W - sx - 0.7, h: 3.8, barDir: 'bar', catAxisOrientation: 'maxMin',
      chartColors: [C.lime, '5D79D8', '5D79D8', '5D79D8'], barGapWidthPct: 55,
      showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: C.white, dataLabelFontSize: 16, dataLabelFontFace: 'Nunito', dataLabelFormatCode: '0.0',
      catAxisLabelColor: C.white, catAxisLabelFontSize: 13, catAxisLabelFontFace: 'Nunito', catAxisLineShow: false,
      valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 80, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, showTitle: false,
    });
    s.addNotes(V2[3].notes);
  }
  await pres.writeFile({ fileName: path.join(ROOT, 'samples', 'B_editorial.pptx') });
}

(async () => { await directionA(); await directionB(); console.log('ok'); })();
