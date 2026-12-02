// Appendix document (v3 section 3): full v2 slide texts and tables, A4 .docx.
// Usage (from securebala-deck/): node src/appendix.js
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType,
  AlignmentType, ImageRun, LevelFormat, LineRuleType, BorderStyle, TableLayoutType,
} = require('docx');
const { parse } = require('./parse');
const { N } = require('./v4');

const ROOT = path.resolve(__dirname, '..');
const V2 = parse(path.join(ROOT, 'SecureBala_presentation_v2.md'));
const OUT = path.join(ROOT, 'appendix');
const IMG = f => fs.readFileSync(path.join(ROOT, f));
const FONT = 'Times New Roman';
const PAGE_W = 11906, ML = 1701, MR = 850, MTB = 1134, TEXT_W = PAGE_W - ML - MR;   // A4: left 3 cm, right 1.5 cm, top/bottom 2 cm
const lc = t => (t && /^[А-ЯЁ][а-яё]/.test(t)) ? t.charAt(0).toLowerCase() + t.slice(1) : t;   // only ordinary Russian words, not A/B, KPI, Instagram   // header cells and captions start lower-case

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
  const weight = len.map((l, c) => Math.max(c === 0 ? 20 : 16, Math.min(l, 50)));
  const sum = weight.reduce((a, b) => a + b, 0);
  const widths = weight.map(w => Math.floor(TEXT_W * w / sum));
  widths[ncol - 1] += TEXT_W - widths.reduce((a, b) => a + b, 0);
  const size = opt.size || (ncol >= 6 ? 20 : 22);                      // half-points: 10 / 11 pt
  const border = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
  return new Table({
    width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED,
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0, cantSplit: true,
      children: r.map((c, ci) => new TableCell({
        width: { size: widths[ci], type: WidthType.DXA },
        borders: { top: border, bottom: border, left: border, right: border },
        margins: { top: 30, bottom: 30, left: 80, right: 80 },
        children: [new Paragraph({ keepNext: opt.keep && ri < rows.length - 1, keepLines: true, children: runs((ri === 0 ? lc(c) : c) || ' ', { size, bold: ri === 0 || undefined }) })],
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
    if (b.type === 'sub') out.push(new Paragraph({ spacing: { before: 160, after: 80 }, keepNext: true, children: runs(b.text) }));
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
const caption = t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: lc(t), size: 22 })] });
function image(file, wPx, hPx, type = 'png') {
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 }, children: [new ImageRun({ type, data: IMG(file), transformation: { width: wPx, height: hPx } })] });
}
function imageRow(files, hPx, cap) {
  // a borderless one-row table keeps banners side by side
  const w = Math.floor(TEXT_W / files.length), none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  return new Table({
    width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: files.map(() => w), layout: TableLayoutType.FIXED,
    rows: [new TableRow({ cantSplit: true, children: files.map(([f, ratio]) => new TableCell({
      width: { size: w, type: WidthType.DXA }, borders: { top: none, bottom: none, left: none, right: none },
      children: [new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, children: [new ImageRun({ type: 'png', data: IMG(f), transformation: { width: Math.round(hPx * ratio), height: hPx } })] })],
    })) }),
    // caption as a second row of the same table, so it can never be separated from the pictures
    ...(cap ? [new TableRow({ cantSplit: true, children: [new TableCell({ columnSpan: files.length, width: { size: w * files.length, type: WidthType.DXA }, borders: { top: none, bottom: none, left: none, right: none },
      children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: lc(cap), size: 22 })] })] })] })] : [])],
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
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Приложение к презентации: рекламная стратегия SecureBala')] }),
  new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text: V2[1].title })] }),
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
  imageRow([['assets/b1_ru_feed.png', 0.8], ['assets/b2_ru_feed.png', 0.8], ['assets/b3_ru_feed.png', 0.8]], 230, 'Карусель Instagram, RU (1080×1350)'),
  imageRow([['appendix/b1_kz_feed.png', 0.8], ['appendix/b2_kz_feed.png', 0.8], ['appendix/b3_kz_feed.png', 0.8]], 230, 'Карусель Instagram, KZ (1080×1350)'),
  ...slide(14),
  imageRow([['assets/b3_kz_print.png', 0.8], ['assets/sticker.png', 1], ['assets/leaflet_ru.png', 1080 / 1528]], 220, 'Печатный плакат KZ с QR · наклейка «Білемін! Знаю!» · листовка A6 с QR'),
  h1('12. KPI и предусловия запуска'), ...slide(15, add12),
  h1('13. Дополнительный челлендж'), ...slide(16), ...slide(17),
  h1('14. Допущения и ограничения'), ...slide(18),
  h1('15. Источники'),
  ...V2[19].sources.map(s => new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: s, size: 22 })] })),
];

const doc = new Document({
  creator: N.team, title: 'Приложение к презентации: рекламная стратегия SecureBala',
  styles: {
    default: {
      document: { run: { font: FONT, size: 24, color: '000000' }, paragraph: { spacing: { line: 276, lineRule: LineRuleType.AUTO } } },
      title: { run: { font: FONT, size: 28, bold: true, color: '000000' }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
      heading1: { run: { font: FONT, size: 28, bold: true, color: '000000' }, paragraph: { spacing: { before: 300, after: 120 }, keepNext: true } },
      heading2: { run: { font: FONT, size: 24, bold: true, color: '000000' }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true } },
      heading3: { run: { font: FONT, size: 24, bold: true, color: '000000' }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true } },
      heading4: { run: { font: FONT, size: 24, bold: true, color: '000000' }, paragraph: { spacing: { before: 160, after: 80 }, keepNext: true } },
      heading5: { run: { font: FONT, size: 24, color: '000000' }, paragraph: { spacing: { before: 120, after: 60 }, keepNext: true } },
      heading6: { run: { font: FONT, size: 24, color: '000000' }, paragraph: { spacing: { before: 120, after: 60 }, keepNext: true } },
      hyperlink: { run: { color: '000000', underline: {} } },
    },
  },
  numbering: { config: [
    { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '–', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 240 } } } }] },
    { reference: 'numbers', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } } } }] },
  ] },
  sections: [{
    properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: MTB, bottom: MTB, left: ML, right: MR } } },
    children: body,
  }],
});

Packer.toBuffer(doc).then(buf => {
  const out = path.join(OUT, 'SecureBala_appendix.docx');
  fs.writeFileSync(out, buf);
  console.log('written', out);
});
