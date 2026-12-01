// Parse SecureBala_presentation_v2.md section 3 into slides: title, text blocks, tables, notes.
// Text is taken from the file as-is; only markdown markers are interpreted.
const fs = require('fs');

function parseTable(lines) {
  const rows = lines
    .filter(l => !/^\|\s*-{2,}/.test(l))
    .map(l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim()));
  return rows;
}

function parseSection(body) {
  const lines = body.split('\n');
  const out = { title: null, blocks: [], notes: null, notesLead: null, visual: [], chart: null };
  let i = 0, mode = 'pre';
  const notes = [];
  while (i < lines.length) {
    const l = lines[i];
    if (l.startsWith('**Заголовок:**')) { out.title = l.replace('**Заголовок:**', '').trim(); i++; continue; }
    if (l.startsWith('**Текст слайда')) { mode = 'text'; i++; continue; }
    if (l.startsWith('**Выступление')) {
      mode = 'notes';
      const m = l.match(/^\*\*Выступление\*\*\s*(\(.*\))?:?/); if (m && m[1]) out.notesLead = m[1];
      i++; continue;
    }
    if (l.startsWith('**Визуал')) {             // visual brief: not slide text; skip to blank line
      while (i < lines.length && lines[i].trim() !== '') { out.visual.push(lines[i]); i++; }
      continue;
    }
    if (l.startsWith('**Данные для диаграммы**')) {
      out.chartCaption = l; i++;
      while (lines[i].trim() === '') i++;
      const t = []; while (i < lines.length && lines[i].startsWith('|')) { t.push(lines[i]); i++; }
      out.chart = parseTable(t);
      continue;
    }
    if (/^Столбец .* выделить лаймом\.$/.test(l.trim())) { i++; continue; }   // design instruction
    if (mode === 'notes') { if (l.trim()) notes.push(l.trim()); i++; continue; }
    if (mode !== 'text') { i++; continue; }
    if (l.startsWith('|')) {
      const t = []; while (i < lines.length && lines[i].startsWith('|')) { t.push(lines[i]); i++; }
      out.blocks.push({ type: 'table', rows: parseTable(t) }); continue;
    }
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^- (.*)$/))) out.blocks.push({ type: 'bullet', text: m[1] });
    else if ((m = l.match(/^(\d+)\. (.*)$/))) out.blocks.push({ type: 'num', n: m[1], text: m[2] });
    else if (/^\*[^*][^*]*\*(\s*(\[\d+\],?\s*)+)?$/.test(l.trim())) out.blocks.push({ type: 'sub', text: l.trim() });
    else out.blocks.push({ type: 'p', text: l.trim() });
    i++;
  }
  out.notes = notes.join('\n');
  return out;
}

function parse(file) {
  const md = fs.readFileSync(file, 'utf8');
  const s3 = md.slice(md.indexOf('## 3. Слайды'), md.indexOf('## 4. Ответы'));
  const parts = s3.split(/\n### /).slice(1);
  const slides = {};
  for (const p of parts) {
    const head = p.split('\n')[0];
    const body = p.slice(head.length);
    let m;
    if ((m = head.match(/^Слайд (\d+)/))) slides[+m[1]] = { head, ...parseSection(body) };
    else if (head.startsWith('Разделитель')) slides.divider = { head, title: head.match(/«(.*)»/)[1] };
  }
  // slide 19: sources list
  const s19 = parts.find(p => p.startsWith('Слайд 19'));
  const lines = s19.split('\n');
  slides[19].title = 'Источники';
  slides[19].header = lines.find(l => l.startsWith('Оформление:'));
  slides[19].sources = lines.filter(l => /^\d+\. /.test(l));
  slides[19].blocks = [];
  return slides;
}
module.exports = { parse };

if (require.main === module) {
  const s = parse(process.argv[2]);
  for (const [k, v] of Object.entries(s)) {
    console.log(`\n=== ${k}: ${v.title}`);
    (v.blocks || []).forEach(b => console.log(' ', b.type, b.type === 'table' ? `${b.rows.length}x${b.rows[0].length} | ${b.rows[0].join(' / ')}` : (b.text || '').slice(0, 90)));
    if (v.chart) console.log('  CHART', JSON.stringify(v.chart));
    if (v.notesLead) console.log('  NOTES LEAD', v.notesLead);
    console.log('  NOTES', (v.notes || '').slice(0, 70));
    if (v.sources) console.log('  SOURCES', v.sources.length, v.header.slice(0, 50));
  }
}
