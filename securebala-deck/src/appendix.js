// Appendix document (v3 section 3): full v2 slide texts and tables, A4 .docx.
// Usage (from securebala-deck/): node src/appendix.js
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, ImageRun, LevelFormat, LineRuleType, Footer, PageNumber, BorderStyle, PageBreak, TableLayoutType,
} = require('docx');
const { parse } = require('./parse');
const { N } = require('./v4');

const ROOT = path.resolve(__dirname, '..');
const V2 = parse(path.join(ROOT, 'SecureBala_presentation_v2.md'));
const OUT = path.join(ROOT, 'appendix');
const IMG = f => fs.readFileSync(path.join(ROOT, f));
const C = { cobalt: '3047A8', ink: '0B0D26', pale: 'EEF1FB', line: 'AEBBEF' };
const PAGE_W = 11906, MARGIN = 1134, TEXT_W = PAGE_W - 2 * MARGIN;   // A4, 2 cm margins

// ---------- inline runs ----------
function runs(src, o = {}) {
  const out = [], re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0, m;
  const push = (text, x = {}) => { if (text) out.push(new TextRun({ text, size: o.size, bold: o.bold, color: o.color, font: o.font, ...x })); };
  while ((m = re.exec(src))) {
    push(src.slice(last, m.index));
    const t = m[0];
    if (t.startsWith('**')) push(t.slice(2, -2), { bold: true });
    else push(t.slice(1, -1), { bold: true, italics: true });
    last = m.index + t.length;
  }
  push(src.slice(last));
  return out;
}

// ---------- blocks ----------
let listId = 0;
function tableFrom(rows, opt = {}) {
  const ncol = rows[0].length;
  const len = rows[0].map((_, c) => Math.max(...rows.map(r => r[c].replace(/\*/g, '').length)));
  const weight = len.map((l, c) => Math.max(c === 0 ? 20 : 13, Math.min(l, 50)));
  const sum = weight.reduce((a, b) => a + b, 0);
  const widths = weight.map(w => Math.floor(TEXT_W * w / sum));
  widths[ncol - 1] += TEXT_W - widths.reduce((a, b) => a + b, 0);
  const size = opt.size || (ncol >= 6 ? 17 : 19);                      // half-points
  const border = { style: BorderStyle.SINGLE, size: 4, color: C.line };
  return new Table({
    width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED,
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0, cantSplit: true,
      children: r.map((c, ci) => new TableCell({
        width: { size: widths[ci], type: WidthType.DXA },
        shading: { type: ShadingType.CLEAR, color: 'auto', fill: ri === 0 ? C.cobalt : (ri % 2 ? 'FFFFFF' : C.pale) },
        borders: { top: border, bottom: border, left: border, right: border },
        margins: { top: 60, bottom: 60, left: 90, right: 90 },
        children: [new Paragraph({ keepNext: opt.keep && ri < rows.length - 1, keepLines: true, children: runs(c || ' ', { size, bold: ri === 0 || undefined, color: ri === 0 ? 'FFFFFF' : C.ink }) })],
      })),
    })),
  });
}
function blocks(list) {
  const out = [];
  let numInst = null;
  for (const b of list) {
    if (b.type !== 'num') numInst = null;
    if (b.type === 'table') { out.push(tableFrom(b.rows, { keep: b.keep }), new Paragraph({ spacing: { after: 120 }, children: [] })); continue; }
    if (b.type === 'sub') out.push(new Paragraph({ spacing: { before: 160, after: 80 }, keepNext: true, children: runs(b.text, { color: C.cobalt }) }));
    else if (b.type === 'bullet') out.push(new Paragraph({ numbering: { reference: 'bullets', level: 0 }, spacing: { after: 60 }, children: runs(b.text) }));
    else if (b.type === 'num') {
      if (numInst == null) numInst = ++listId;
      out.push(new Paragraph({ numbering: { reference: 'numbers', level: 0, instance: numInst }, spacing: { after: 60 }, children: runs(b.text) }));
    } else out.push(new Paragraph({ spacing: { after: 100 }, children: runs(b.text) }));
  }
  return out;
}
const h1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const h2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const caption = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: t, size: 18, color: '5A6390', italics: true })] });
function image(file, wPx, hPx, type = 'png') {
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 }, children: [new ImageRun({ type, data: IMG(file), transformation: { width: wPx, height: hPx } })] });
}
function imageRow(files, hPx) {
  // a borderless one-row table keeps banners side by side
  const w = Math.floor(TEXT_W / files.length), none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  return new Table({
    width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: files.map(() => w), layout: TableLayoutType.FIXED,
    rows: [new TableRow({ children: files.map(([f, ratio]) => new TableCell({
      width: { size: w, type: WidthType.DXA }, borders: { top: none, bottom: none, left: none, right: none },
      children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: 'png', data: IMG(f), transformation: { width: Math.round(hPx * ratio), height: hPx } })] })],
    })) })],
  });
}
const slide = (n, edit) => { const b = JSON.parse(JSON.stringify(V2[n].blocks)); if (edit) edit(b); return [h2(V2[n].title), ...blocks(b)]; };
// §1: paragraph after «Задача рекламы» (its text is the last block of slide 2)
const add1 = b => { const k = b.findIndex(x => x.type === 'sub' && x.text.includes('Задача рекламы')); b.splice(k + 2, 0, { type: 'p', text: N.appendix.p1 }); };
// §4: rows «Мотивация», «Факторы решения» (texts from the v4 slide)
const add4 = b => { const k = b.findIndex(x => x.type === 'table'); b[k].rows.push(...N.motive.table.slice(1)); b[k].keep = true; b.splice(k + 1, 0, { type: 'p', text: '*допущение' }); };
// §12: row «Охват и показы | Диагностика | Рекламный кабинет Meta», after the CTR row
const add12 = b => { const t = b.find(x => x.type === 'table'); const k = t.rows.findIndex(r => r[0].startsWith('CTR')); t.rows.splice(k + 1, 0, N.appendix.kpiRow); t.keep = true; };

// ---------- content ----------
execFileSync('python3', ['-I', path.join(ROOT, 'src/chart_appendix.py'), JSON.stringify(V2[3].chart.slice(1)), path.join(OUT, 'chart_s3.png')]);
const chartQuestion = V2[3].chartCaption.match(/«(.*)»/)[1] + ' (n = 91, несколько ответов)';

const body = [
  new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 120 }, children: [new ImageRun({ type: 'png', data: IMG('assets/logo_glyph_x8.png'), transformation: { width: 56, height: 74 } })] }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Приложение к презентации: рекламная стратегия SecureBala')] }),
  new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text: V2[1].title, color: C.cobalt, bold: true })] }),
  new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: 'Команда: ', bold: true }), new TextRun(N.team)] }),
  new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: 'Курс: ', bold: true }), new TextRun(N.course)] }),
  new Paragraph({ spacing: { after: 360 }, children: [new TextRun({ text: 'Дата: ', bold: true }), new TextRun('03.12.2026')] }),

  h1('1. Клиент и задача'), ...slide(2, add1),
  h1('2. Проблема и спрос'), ...slide(3),
  image('appendix/chart_s3.png', 600, 223), caption(chartQuestion),
  h1('3. Рынок и конкуренты'), ...slide(4),
  h1('4. Целевая аудитория'), ...slide(5, add4),
  h1('5. Позиционирование и Big Idea'), ...slide(6),
  image('appendix/map.png', 600, 264), caption('Карта позиционирования (слайд 7 презентации)'),
  ...slide(7),
  h1('6. Посыл, слоганы, тон'), ...slide(8),
  h1('7. Цель'), ...slide(9),
  h1('8. Каналы'), ...slide(10),
  h1('9. Медиаплан по неделям'), ...slide(11),
  h1('10. Бюджет'), ...slide(12),
  h1('11. Креатив'), ...slide(13),
  imageRow([['assets/b1_ru_feed.png', 0.8], ['assets/b2_ru_feed.png', 0.8], ['assets/b3_ru_feed.png', 0.8]], 230), caption('Карусель Instagram, RU (1080×1350)'),
  imageRow([['appendix/b1_kz_feed.png', 0.8], ['appendix/b2_kz_feed.png', 0.8], ['appendix/b3_kz_feed.png', 0.8]], 230), caption('Карусель Instagram, KZ (1080×1350)'),
  ...slide(14),
  imageRow([['assets/b3_kz_print.png', 0.8], ['assets/sticker.png', 1], ['assets/leaflet_ru.png', 1080 / 1528]], 220), caption('Печатный плакат KZ с QR · наклейка «Білемін! Знаю!» · листовка A6 с QR'),
  h1('12. KPI и предусловия запуска'), ...slide(15, add12),
  h1('13. Дополнительный челлендж'), ...slide(16), ...slide(17),
  h1('14. Допущения и ограничения'), ...slide(18),
  h1('15. Источники'),
  new Paragraph({ spacing: { after: 120 }, children: runs(V2[19].header, { size: 20, color: '5A6390' }) }),
  ...V2[19].sources.map(s => new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: s, size: 19 })] })),
];

const doc = new Document({
  creator: 'SecureBala', title: 'Приложение к презентации: рекламная стратегия SecureBala',
  styles: {
    default: { document: { run: { font: 'Nunito', size: 21, color: C.ink }, paragraph: { spacing: { line: 288, lineRule: LineRuleType.AUTO } } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', run: { font: 'Nunito Black', size: 44, color: C.ink }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Nunito Black', size: 32, color: C.cobalt }, paragraph: { spacing: { before: 360, after: 120 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Nunito ExtraBold', size: 24, color: C.ink }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [
    { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 240 } } } }] },
    { reference: 'numbers', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } } } }] },
  ] },
  sections: [{
    properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'SecureBala · приложение к презентации · ', size: 16, color: '5A6390' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '5A6390' })] })] }) },
    children: body,
  }],
});

Packer.toBuffer(doc).then(buf => {
  const out = path.join(OUT, 'SecureBala_appendix.docx');
  fs.writeFileSync(out, buf);
  console.log('written', out);
});
