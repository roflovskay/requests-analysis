const pptxgen = require('pptxgenjs'); const fs = require('fs');
const G = process.argv[2], OUT = process.argv[3]; const SZ = JSON.parse(fs.readFileSync(G + '/sizes.json'));
const C = { cob: '003B8E', sky: '42B6FF', cor: 'FF5B5B', wh: 'FFFFFF', ink: '141A26', mut: '4E5D74', bg: 'F6F8FC', pale: 'BFDDFB' };
const UB = 'Unbounded Black', U = 'Unbounded', B = 'Golos Text', BS = 'Golos Text SemiBold', M = 'IBM Plex Mono', CV = 'Caveat';
const p = new pptxgen(); p.layout = 'LAYOUT_WIDE';
const dims = (name, o) => { const [w0, h0] = SZ[name]; let w = o.w, h = o.h; if (w && !h) h = w * h0 / w0; if (h && !w) w = h * w0 / h0; return [w, h]; };
const img = (s, name, o) => { const [w, h] = dims(name, o); s.addImage({ path: `${G}/${name}.png`, x: o.x, y: o.y, w, h, rotate: o.rot || 0 }); return [w, h]; };
const T = (s, text, o) => s.addText(text, Object.assign({ margin: 0, valign: 'top', fontFace: B, color: C.ink, fontSize: 14 }, o));
// rotated group helper: positions relative to centre (cx,cy), angle deg
function grp(s, cx, cy, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
  const at = (rx, ry) => [cx + rx * c - ry * sn, cy + rx * sn + ry * c];
  return {
    text(t, rx, ry, w, h, o) { const [x, y] = at(rx + w / 2, ry + h / 2); T(s, t, Object.assign({ x: x - w / 2, y: y - h / 2, w, h, rotate: deg }, o)); },
    img(name, rx, ry, o) { const [w, h] = dims(name, o); const [x, y] = at(rx + w / 2, ry + h / 2); s.addImage({ path: `${G}/${name}.png`, x: x - w / 2, y: y - h / 2, w, h, rotate: deg }); },
    line(rx, ry, w, o) { const [x, y] = at(rx + w / 2, ry); s.addShape(p.shapes.LINE, { x: x - w / 2, y, w, h: 0, rotate: deg, line: o }); },
  };
}
const label = (s, t, x, y, col) => T(s, t, { x, y, w: 4, h: 0.3, fontFace: M, fontSize: 11, color: col, charSpacing: 1 });

// ===== A: poster
{ const s = p.addSlide(); s.background = { color: C.bg };
  label(s, 'НАПРАВЛЕНИЕ A · ПЛАКАТ', 0.6, 0.12, C.cor);
  img(s, 'pageR_cor', { x: 9.2, y: 3.7, w: 5.0, rot: 14 });
  img(s, 'star_cor', { x: 8.55, y: 3.35, w: 0.75 });
  img(s, 'logo_color', { x: 0.6, y: 0.55, w: 2.3 });
  T(s, '01 / 14', { x: 11.6, y: 0.62, w: 1.1, h: 0.3, fontFace: M, fontSize: 12, color: C.mut, align: 'right' });
  T(s, 'Студенческие', { x: 0.6, y: 1.55, w: 8, h: 0.7, fontFace: U, bold: true, fontSize: 36, color: C.cob });
  img(s, 'w_skidki', { x: 0.42, y: 2.25, w: 11.4 });
  T(s, 'Казахстана', { x: 0.6, y: 4.6, w: 8, h: 0.7, fontFace: U, bold: true, fontSize: 36, color: C.cor });
  T(s, 'Амина · Дамелия · Ясмин', { x: 0.6, y: 6.05, w: 6, h: 0.4, fontFace: BS, fontSize: 17, color: C.cob });
  T(s, 'Стартап-проект · сентябрь — декабрь 2026', { x: 0.6, y: 6.5, w: 6, h: 0.4, fontSize: 15, color: C.mut });
}
{ const s = p.addSlide(); s.background = { color: C.bg };
  label(s, 'НАПРАВЛЕНИЕ A · ПЛАКАТ', 0.6, 0.12, C.cor);
  T(s, 'К чему мы пришли', { x: 0.6, y: 0.55, w: 8, h: 0.6, fontFace: U, bold: true, fontSize: 28, color: C.cob });
  T(s, '11 / 14', { x: 11.6, y: 0.62, w: 1.1, h: 0.3, fontFace: M, fontSize: 12, color: C.mut, align: 'right' });
  T(s, '7', { x: 0.45, y: 1.05, w: 2.6, h: 3.6, fontFace: UB, fontSize: 250, color: C.cob });
  T(s, 'заведений-партнёров в каталоге', { x: 2.9, y: 3.55, w: 2.6, h: 0.8, fontFace: BS, fontSize: 17, color: C.ink });
  T(s, '50', { x: 5.7, y: 1.2, w: 5.2, h: 2.6, fontFace: UB, fontSize: 170, color: C.cor });
  T(s, 'сканов QR на первом ивенте', { x: 10.3, y: 2.95, w: 2.5, h: 0.8, fontFace: BS, fontSize: 17, color: C.ink });
  const sm = [['15+', 'постов в Instagram'], ['3', 'ролика Reels'], ['1', 'рабочий прототип сайта с QR-проверкой на кассе'], ['1', 'коммерческое предложение для заведений']];
  sm.forEach(([a, b], i) => { const x = 0.6 + i * 3.1;
    s.addShape(p.shapes.LINE, { x, y: 4.75, w: 0.6, h: 0, line: { color: C.cor, width: 3 } });
    T(s, a, { x, y: 4.95, w: 2.8, h: 0.9, fontFace: UB, fontSize: 48, color: C.cob });
    T(s, b, { x, y: 5.9, w: 2.7, h: 0.8, fontSize: 14, color: C.ink }); });
}
// ===== B: receipt
{ const s = p.addSlide(); s.background = { color: C.sky };
  label(s, 'НАПРАВЛЕНИЕ B · ЧЕК', 0.6, 0.12, C.wh);
  img(s, 'star_wh', { x: 11.6, y: 0.5, w: 1.0 }); img(s, 'star_cor', { x: 7.0, y: 5.9, w: 0.7 });
  const [rw, rh] = img(s, 'receipt_tall', { x: 0.9, y: 0.1, h: 7.3, rot: -3 });
  const g = grp(s, 0.9 + rw / 2, 0.1 + rh / 2, -3), L = -rw / 2 + 0.55, IW = rw - 1.1;
  g.img('logo_color', L + (IW - 2.4) / 2, -3.05, { w: 2.4 });
  g.text('СТАРТАП-ПРОЕКТ · ЧЕК № 01', L, -2.4, IW, 0.3, { fontFace: M, fontSize: 12, color: C.mut, align: 'center' });
  g.line(L, -1.95, IW, { color: C.ink, width: 1, dashType: 'dash' });
  g.text('Студенческие скидки Казахстана', L, -1.75, IW, 1.8, { fontFace: UB, fontSize: 27, color: C.cob, lineSpacingMultiple: 1.0 });
  g.line(L, 0.2, IW, { color: C.ink, width: 1, dashType: 'dash' });
  [['ПЕРИОД', 'СЕН — ДЕК 2026'], ['ПРОДУКТ', 'АМИНА'], ['ПАРТНЁРЫ', 'ДАМЕЛИЯ'], ['СОЦСЕТИ', 'ЯСМИН']].forEach(([a, b], i) => {
    const y = 0.4 + i * 0.42; g.text(a, L, y, IW, 0.32, { fontFace: M, fontSize: 13, color: C.mut }); g.text(b, L, y, IW, 0.32, { fontFace: M, bold: true, fontSize: 13, color: C.ink, align: 'right' }); });
  g.line(L, 2.25, IW, { color: C.ink, width: 1, dashType: 'dash' });
  g.img('barcode', L + 0.3, 2.5, { w: IW - 0.6 });
  img(s, 'ph_home', { x: 8.0, y: 0.75, h: 6.1, rot: 6 });
}
{ const s = p.addSlide(); s.background = { color: C.cob };
  label(s, 'НАПРАВЛЕНИЕ B · ЧЕК', 0.6, 0.12, C.pale);
  T(s, 'итоги семестра', { x: 0.7, y: 1.0, w: 5, h: 0.35, fontFace: M, fontSize: 14, color: C.sky });
  T(s, 'К чему мы пришли', { x: 0.7, y: 1.4, w: 5.6, h: 2.4, fontFace: UB, fontSize: 50, color: C.wh, lineSpacingMultiple: 1.0 });
  img(s, 'star_cor', { x: 0.75, y: 5.4, w: 0.9 });
  const [rw, rh] = img(s, 'receipt_res', { x: 6.55, y: 0.05, h: 7.4, rot: 2 });
  const g = grp(s, 6.55 + rw / 2, 0.05 + rh / 2, 2), L = -rw / 2 + 0.6, IW = rw - 1.2;
  g.text('UNICOUNT · ИТОГ СЕМЕСТРА', L, -3.1, IW, 0.3, { fontFace: M, bold: true, fontSize: 13, color: C.ink, align: 'center' });
  g.text('СЕНТЯБРЬ — ДЕКАБРЬ 2026', L, -2.75, IW, 0.3, { fontFace: M, fontSize: 12, color: C.mut, align: 'center' });
  g.line(L, -2.3, IW, { color: C.ink, width: 1, dashType: 'dash' });
  const rows = [['заведений-партнёров в каталоге', '7'], ['сканов QR на первом ивенте', '50'], ['постов в Instagram', '15+'], ['ролика Reels', '3'], ['рабочий прототип сайта с QR-проверкой на кассе', '1'], ['коммерческое предложение для заведений', '1']];
  rows.forEach(([a, b], i) => { const y = -2.1 + i * 0.78;
    g.text(a, L, y, IW - 1.3, 0.7, { fontFace: M, fontSize: 14, color: C.ink, valign: 'middle' });
    g.text(b, L, y, IW, 0.7, { fontFace: UB, fontSize: 28, color: i % 2 ? C.cor : C.cob, align: 'right', valign: 'middle' }); });
  g.line(L, 2.65, IW, { color: C.ink, width: 1, dashType: 'dash' });
  g.img('barcode', L + 0.5, 2.85, { w: IW - 1.0 });
}
// ===== C: brand shapes + handwriting
{ const s = p.addSlide(); s.background = { color: C.cob };
  label(s, 'НАПРАВЛЕНИЕ C · ФОРМЫ БРЕНДА', 0.6, 0.12, C.pale);
  img(s, 'book_big', { x: 6.4, y: 1.2, w: 8.2 });
  img(s, 'ph_home', { x: 9.3, y: 1.35, h: 5.3, rot: -7 });
  img(s, 'logo_white', { x: 0.7, y: 0.6, w: 2.4 });
  T(s, [{ text: 'Студенческие скидки ', options: {} }, { text: 'Казахстана', options: { color: C.sky } }], { x: 0.7, y: 1.85, w: 6.2, h: 2.7, fontFace: UB, fontSize: 42, color: C.wh, lineSpacingMultiple: 1.0 });
  T(s, 'стартап-проект, сентябрь — декабрь 2026', { x: 0.7, y: 4.75, w: 5.6, h: 0.6, fontFace: CV, bold: true, fontSize: 28, color: C.cor });
  T(s, 'Амина · Дамелия · Ясмин', { x: 0.7, y: 5.75, w: 6, h: 0.5, fontFace: U, bold: true, fontSize: 18, color: C.wh });
}
{ const s = p.addSlide(); s.background = { color: C.bg };
  label(s, 'НАПРАВЛЕНИЕ C · ФОРМЫ БРЕНДА', 0.6, 0.12, C.cor);
  T(s, 'К чему мы пришли', { x: 0.6, y: 0.5, w: 8, h: 0.7, fontFace: U, bold: true, fontSize: 30, color: C.cob });
  T(s, 'итоги семестра', { x: 8.3, y: 0.45, w: 3, h: 0.6, fontFace: CV, bold: true, fontSize: 30, color: C.cor, rotate: -4 });
  img(s, 'arrow_coral', { x: 7.55, y: 0.25, h: 0.95, rot: 205 });
  const it = [['7', 'заведений-партнёров в каталоге', 'pageL_cob', C.wh, -5], ['50', 'сканов QR на первом ивенте', 'pageR_cor', C.wh, 6], ['1', 'рабочий прототип сайта с QR-проверкой на кассе', 'pageL_sky', C.cob, -3],
    ['15+', 'постов в Instagram', 'pageR_sky', C.cob, 4], ['3', 'ролика Reels', 'pageL_cob', C.wh, -6], ['1', 'коммерческое предложение для заведений', 'pageR_cor', C.wh, 5]];
  it.forEach(([a, b, shp, col, r], i) => { const x = 0.75 + (i % 3) * 4.2 + (i >= 3 ? 0.5 : 0), y = 1.35 + Math.floor(i / 3) * 3.0;
    const [w, h] = img(s, shp, { x, y, h: 2.4, rot: r });
    T(s, a, { x: x - 0.5, y: y + 0.2, w: w + 1.0, h: 2.0, fontFace: UB, fontSize: a.length > 1 ? 40 : 56, color: col, align: 'center', valign: 'middle', rotate: r });
    T(s, b, { x: x + w + 0.45, y: y + 0.6, w: 1.9, h: 1.2, fontFace: BS, fontSize: 14, color: C.ink, valign: 'middle' }); });
}
p.writeFile({ fileName: OUT }).then(f => console.log('ok', f));
