// "Avoiding Mistakes in Student Projects and Events" — zine / notebook collage. Text is verbatim from the brief.
const path = require('path');
const [ROOT, OUT] = process.argv.slice(2);
const pptxgen = require(path.join(ROOT, 'build/node_modules/pptxgenjs'));
const CUT = ROOT + '/cut/', TEX = ROOT + '/tex/';
const pres = new pptxgen(); pres.layout = 'LAYOUT_WIDE';
pres.title = 'Avoiding Mistakes in Student Projects and Events'; pres.author = 'Dameliya Kaziyeva, Amina Tuyakbayeva';
const C = { noir: '1A050D', float: 'B1CACF', adv: '6EA2BC', art: '938A7B', royal: '3E3743', oasis: '296E92', paper: 'F1F4F3', white: 'FFFFFF' };
const HEAD = 'Bebas Neue', BODY = 'Courier Prime';
const W = 13.333, L = 0.75, R = W - 0.75;
const T = (s, t, o) => s.addText(t, Object.assign({ isTextBox: true, margin: 0, valign: 'top', fontFace: BODY, fontSize: 16, color: C.noir }, o));
const IMG = (s, f, o) => s.addImage(Object.assign({ path: (f.endsWith('.jpg') ? TEX : CUT) + f }, o));
// asset pixel sizes, to keep proportions
const SZ = { oval_pencil: [745, 505], oval_marker: [918, 459], arrow_down: [509, 971], arrow_curved: [720, 1031], sketch_calendar_clock: [958, 729], sketch_calendar: [800, 800],
  torn_strip: [576, 216], torn_sheet: [464, 568], tape_white: [664, 271], tape_beige: [1079, 324], paper_lined: [508, 367], note_gray_tape: [784, 785], paper_grid_clip: [664, 865],
  binder_page: [799, 865], clip_binder: [353, 433], pin_halftone: [305, 403], pin_silver: [333, 338], clock_halftone: [638, 875], laptop_halftone: [943, 841], phone_hand: [1057, 1057],
  phone_arm: [624, 1154], people_table: [735, 417], people_coffee: [187, 801], people_typewriter: [941, 840], bubble_light: [505, 128], bubble_oasis: [505, 128],
  paint_block: [1812, 2560], paint_block_wide: [2560, 1812], cyan_panel: [1800, 2160],
  print_meeting: [1500, 1150], print_typewriter: [1150, 1150], print_chair: [1300, 1000], print_photographer: [900, 1200] };
const put = (s, name, x, y, w, o = {}) => { const [pw, ph] = SZ[name]; const h = w * ph / pw; IMG(s, name + (name === 'cyan_panel' ? '.jpg' : '.png'), Object.assign({ x, y, w, h }, o)); return h; };
const putH = (s, name, x, y, h, o = {}) => { const [pw, ph] = SZ[name]; return put(s, name, x, y, h * pw / ph, o); };
function slide(bg) { const s = pres.addSlide(); s.background = { path: TEX + bg + '.jpg' }; return s; }
const folio = (s, n, dark) => T(s, String(n).padStart(2, '0') + ' / 08', { x: R - 1.4, y: 6.95, w: 1.4, h: 0.3, fontSize: 12, color: dark ? C.float : C.royal, align: 'right' });
const title = (s, text, o = {}) => T(s, text.toUpperCase(), Object.assign({ x: L, y: 0.45, w: R - L, h: 1.0, fontFace: HEAD, fontSize: 60, color: C.noir, charSpacing: 0.5 }, o));

// 1 — title
{ const s = slide('paper_a');
  put(s, 'print_meeting', 7.15, 0.95, 5.7, { rotate: 2.5 });
  put(s, 'tape_beige', 9.15, 0.62, 2.1, { rotate: -5 });
  put(s, 'clock_halftone', 6.55, 4.15, 1.95, { rotate: -10 });
  T(s, 'B2 English Final Research Project', { x: L, y: 0.6, w: 6.5, h: 0.35, fontSize: 15, color: C.oasis, bold: true });
  T(s, [{ text: 'AVOIDING', options: { breakLine: true } }, { text: 'MISTAKES', options: { color: C.oasis } }, { text: ' IN', options: { breakLine: true } }, { text: 'STUDENT PROJECTS', options: { breakLine: true } }, { text: 'AND EVENTS', options: {} }],
    { x: L, y: 1.15, w: 6.9, h: 4.0, fontFace: HEAD, fontSize: 76, lineSpacingMultiple: 0.88 });
  put(s, 'oval_marker', L - 0.4, 1.62, 3.75);
  T(s, 'What goes wrong in group work and how to prevent it', { x: L, y: 5.75, w: 5.6, h: 0.8, fontSize: 18, color: C.royal });
  T(s, 'Dameliya Kaziyeva, Amina Tuyakbayeva', { x: L, y: 6.85, w: 6, h: 0.35, fontSize: 14, color: C.noir, bold: true }); }

// 2 — introduction
{ const s = slide('paper_b');
  title(s, 'Introduction');
  T(s, 'Why this topic?', { x: L, y: 1.6, w: 5.6, h: 0.4, fontSize: 20, bold: true, color: C.oasis });
  T(s, [{ text: 'We do group projects and organise events every semester.', options: { bullet: { code: '2013' }, breakLine: true } },
        { text: 'They often go wrong, even when everyone is motivated.', options: { bullet: { code: '2013' } } }],
    { x: L, y: 2.1, w: 5.4, h: 1.5, fontSize: 17, paraSpaceAfter: 8 });
  // aim on a taped sheet of lined paper
  put(s, 'paper_lined', L - 0.15, 3.65, 6.0, { rotate: -1.5 });
  put(s, 'tape_white', 2.6, 3.45, 1.9, { rotate: 3 });
  T(s, [{ text: 'Aim (research question): ', options: { bold: true, color: C.oasis } }, { text: 'Which mistakes happen most often in student projects and events, and how can teams avoid them?', options: {} }],
    { x: L + 0.35, y: 4.25, w: 5.1, h: 2.2, fontSize: 17, rotate: -1.5, lineSpacingMultiple: 1.15 });
  // objectives
  T(s, 'Objectives:', { x: 7.35, y: 1.6, w: 5, h: 0.4, fontSize: 20, bold: true, color: C.oasis });
  ['Read sources about typical mistakes', 'Survey students about their experience', 'Suggest practical actions'].forEach((t, i) => { const y = 2.25 + i * 1.3;
    T(s, String(i + 1), { x: 7.35, y: y - 0.2, w: 0.8, h: 1.1, fontFace: HEAD, fontSize: 72, color: C.oasis });
    T(s, t, { x: 8.3, y: y + 0.18, w: 4.3, h: 0.8, fontSize: 18 }); });
  put(s, 'arrow_curved', 6.1, 3.0, 0.95, { rotate: -20 });
  put(s, 'sketch_calendar', 10.9, 5.55, 1.45, { rotate: 6 });
  folio(s, 2); }

// 3 — method: painted cyanotype block on the left, survey on paper on the right
{ const s = slide('paper_c');
  put(s, 'paint_block', -0.55, -0.35, 6.4);
  title(s, 'Method', { color: C.paper, x: 0.6 });
  T(s, 'Sources (3, in English):', { x: 0.6, y: 1.65, w: 4.9, h: 0.4, fontSize: 18, bold: true, color: C.float });
  ['PMI report on communication in projects (2013)', 'Buehler, Griffin and Ross (1994), the "planning fallacy"', 'Google re:Work (2015), research on effective teams'].forEach((t, i) => {
    const y = 2.3 + i * 1.35; s.addShape(pres.shapes.LINE, { x: 0.6, y, w: 4.6, h: 0, line: { color: C.adv, width: 0.75 } });
    T(s, t, { x: 0.6, y: y + 0.15, w: 4.6, h: 1.0, fontSize: 17, color: C.paper }); });
  T(s, 'Survey:', { x: 6.4, y: 0.7, w: 4, h: 0.45, fontSize: 20, bold: true, color: C.oasis });
  T(s, 'Anonymous Google Form, 12 questions, December 2026', { x: 6.4, y: 1.25, w: 6.2, h: 0.7, fontSize: 17 });
  T(s, '15', { x: 6.3, y: 1.85, w: 2.0, h: 1.9, fontFace: HEAD, fontSize: 150, color: C.oasis });
  T(s, 'students: 7 first-year, 3 second-year, 5 third-year', { x: 8.15, y: 2.45, w: 4.4, h: 1.0, fontSize: 18 });
  T(s, 'Majors: marketing, psychology, data science, finance and others', { x: 6.4, y: 4.0, w: 6.2, h: 0.8, fontSize: 17 });
  put(s, 'print_typewriter', 6.35, 4.85, 2.4, { rotate: -4 });
  put(s, 'tape_white', 7.0, 4.66, 1.2, { rotate: 6 });
  put(s, 'note_gray_tape', 8.6, 4.95, 2.45, { rotate: 5 });
  T(s, 'Small sample, so the results are limited', { x: 8.9, y: 5.75, w: 1.95, h: 1.4, fontSize: 15, rotate: 4, bold: true, color: C.royal });
  folio(s, 3); }

// 4 — findings 1 and 2: hand-made bar list + quotes as chat messages on a phone
{ const s = slide('paper_a');
  title(s, 'Findings 1 and 2: planning and communication', { fontSize: 44, h: 0.75 });
  T(s, 'Most common mistakes (choose up to 3, 15 respondents):', { x: L, y: 1.3, w: 8, h: 0.4, fontSize: 15, color: C.royal });
  const rows = [['Unrealistic deadlines, poor planning', 7, '7 of 15 (47%)'], ['Poor communication in the team', 7, '7 of 15 (47%)'], ["Not understanding each other's work", 7, '7 of 15 (47%)'],
                ['Risks not considered, no plan B', 5, '5 of 15 (33%)'], ['Unclear goals', 4, '4 of 15 (27%)'], ["Someone didn't do their part", 4, '4 of 15 (27%)']];
  const unit = 0.42;
  rows.forEach(([lab, n, val], i) => { const y = 1.95 + i * 0.78;
    T(s, lab, { x: L, y, w: 6.6, h: 0.35, fontSize: 15 });
    s.addShape(pres.shapes.RECTANGLE, { x: L, y: y + 0.36, w: n * unit, h: 0.22, fill: { color: i < 3 ? C.oasis : C.adv }, line: { type: 'none' } });
    T(s, val, { x: L + n * unit + 0.15, y: y + 0.3, w: 2.0, h: 0.32, fontSize: 14, bold: true, color: i < 3 ? C.oasis : C.royal }); });
  // phone with the two quotes
  put(s, 'phone_hand', 8.75, 1.35, 4.9, { rotate: -6 });
  putH(s, 'bubble_light', 7.55, 2.35, 1.05);
  T(s, '"Teammate ignored the tasks and we missed a deadline."', { x: 7.95, y: 2.42, w: 3.45, h: 0.9, fontSize: 14, valign: 'middle' });
  putH(s, 'bubble_oasis', 8.2, 3.75, 1.05);
  T(s, 'Teammates "ignored messages during project preparation".', { x: 8.45, y: 3.82, w: 3.55, h: 0.9, fontSize: 14, color: C.white, valign: 'middle' });
  T(s, 'Anonymous quotes, used with permission.', { x: 7.6, y: 6.95, w: 4.2, h: 0.3, fontSize: 12, color: C.royal, italic: true });
  folio(s, 4); }

// 5 — finding 3: three big numbers, then the contrast with the most popular solution
{ const s = slide('paper_b');
  title(s, 'Finding 3: knowing other roles', { fontSize: 56, h: 0.85 });
  T(s, 'Students think it helps, but few see it as a solution', { x: L, y: 1.3, w: 9, h: 0.4, fontSize: 17, color: C.oasis, italic: true });
  const st = [['60%', '(9 of 15) agree that people who understand several areas make fewer mistakes. Nobody disagreed.', C.oasis],
              ['40%', '(6 of 15) say knowing another area helped them find or fix a mistake.', C.oasis],
              ['13%', 'Only 13% (2 of 15) chose "learning the basics of colleagues\' work" as a top solution.', C.royal]];
  st.forEach(([n, t, col], i) => { const x = L + i * 4.0;
    if (i === 2) T(s, 'Only', { x, y: 1.75, w: 3, h: 0.35, fontSize: 16, bold: true, color: col });
    T(s, n, { x, y: 1.85, w: 3.7, h: 1.5, fontFace: HEAD, fontSize: 104, color: col });
    T(s, i === 2 ? '(2 of 15) chose "learning the basics of colleagues\' work" as a top solution.' : t, { x, y: 3.35, w: 3.55, h: 1.6, fontSize: 15 }); });
  // the popular solution, pinned on a torn strip
  put(s, 'torn_strip', 3.9, 5.05, 7.6, { rotate: -1 });
  put(s, 'pin_silver', 4.0, 4.85, 0.7);
  T(s, 'Most popular solution: a clear plan with extra time, 11 of 15 (73%).', { x: 4.75, y: 5.55, w: 6.2, h: 0.9, fontSize: 17, bold: true, rotate: -1, valign: 'middle' });
  put(s, 'arrow_down', 10.35, 4.6, 0.55, { rotate: 35 });
  T(s, 'Scale 1–5; answers 4 and 5 counted as "agree".', { x: L, y: 6.95, w: 6, h: 0.3, fontSize: 12, color: C.royal });
  folio(s, 5); }

// 6 — recommendations: three notes pinned and taped like a board
{ const s = slide('paper_c');
  title(s, 'Recommendations');
  const notes = [
    { img: 'paper_grid_clip', x: 0.7, y: 1.55, w: 3.75, rot: -2.5, tx: 1.05, ty: 2.45, tw: 3.0,
      n: '1', head: 'Plan with a buffer.', body: 'Your own deadline 2–3 days before the real one; small tasks with dates.', f: '(finding 1)' },
    { img: 'note_gray_tape', x: 4.75, y: 1.75, w: 3.95, rot: 1.8, tx: 5.15, ty: 2.55, tw: 3.15,
      n: '2', head: 'One shared task board.', body: 'Trello, Notion or Google Sheets; an owner and a status for every task; reply to team messages within 24 hours.', f: '(finding 2)' },
    { img: 'binder_page', x: 8.95, y: 1.6, w: 3.8, rot: -1.2, tx: 9.45, ty: 2.45, tw: 2.95,
      n: '3', head: 'Peer check.', body: 'Each member explains their part to a teammate before submission.', f: '(finding 3)' }];
  notes.forEach(o => { put(s, o.img, o.x, o.y, o.w, { rotate: o.rot });
    T(s, [{ text: o.n, options: { fontFace: HEAD, fontSize: 54, color: C.oasis, breakLine: true } },
          { text: o.head, options: { bold: true, fontSize: 17, breakLine: true } },
          { text: o.body, options: { fontSize: 14, breakLine: true } },
          { text: o.f, options: { fontSize: 13, italic: true, color: C.oasis } }],
      { x: o.tx, y: o.ty, w: o.tw, h: 3.3, rotate: o.rot, lineSpacingMultiple: 1.05, paraSpaceAfter: 4 }); });
  folio(s, 6); }

// 7 — conclusion on the painted block
{ const s = slide('paper_a');
  put(s, 'paint_block_wide', 0.25, -0.1, 12.8);
  title(s, 'Conclusion', { color: C.paper, x: 1.25, y: 0.85 });
  const pts = ['Most mistakes come from time and communication.', 'Money was rarely the problem: only 1 of 15 students chose it.', 'A buffer, a shared board and a peer check can help avoid many mistakes.'];
  pts.forEach((t, i) => { const y = 2.2 + i * 1.35;
    T(s, String(i + 1).padStart(2, '0'), { x: 1.25, y, w: 0.9, h: 0.7, fontFace: HEAD, fontSize: 44, color: C.adv });
    const runs = i === 1 ? [{ text: 'Money was rarely the problem: only ' }, { text: '1 of 15', options: { bold: true, color: C.float } }, { text: ' students chose it.' }].map(r => ({ text: r.text, options: r.options || {} })) : t;
    T(s, runs, { x: 2.3, y: y + 0.1, w: 6.7, h: 1.1, fontSize: 21, color: C.paper }); });
  put(s, 'print_chair', 9.2, 2.35, 3.55, { rotate: 4 });
  put(s, 'tape_white', 10.3, 2.1, 1.4, { rotate: -3 });
  put(s, 'clip_binder', 11.4, -0.05, 1.0, { rotate: 8 });
  T(s, '07 / 08', { x: R - 2.0, y: 6.45, w: 1.4, h: 0.3, fontSize: 12, color: C.float, align: 'right' }); }

// 8 — references
{ const s = slide('paper_b');
  title(s, 'References');
  const refs = [
    [{ text: 'Buehler, R., Griffin, D. and Ross, M. (1994) \'Exploring the "planning fallacy": Why people underestimate their task completion times\', ' }, { text: 'Journal of Personality and Social Psychology', options: { italic: true } }, { text: ', 67(3), pp. 366–381. Available at: https://bear.warrington.ufl.edu/brenner/mar7588/Papers/buehler-et-al-1994.pdf' }],
    [{ text: 'Google re:Work (2015) ' }, { text: 'Guide: Understand team effectiveness', options: { italic: true } }, { text: '. Available at: https://rework.withgoogle.com/intl/en/guides/understand-team-effectiveness' }],
    [{ text: 'Project Management Institute (2013) ' }, { text: 'The High Cost of Low Performance: The Essential Role of Communications', options: { italic: true } }, { text: '. Pulse of the Profession In-Depth Report. Available at: https://www.pmi.org/learning/thought-leadership/pulse/essential-role-communications' }],
    [{ text: 'Our survey (2026) ' }, { text: 'Mistakes in Projects and Events', options: { italic: true } }, { text: '. Google Forms, 15 anonymous responses, December 2026.' }]];
  let y = 1.65;
  refs.forEach((r, i) => { const h = [1.35, 0.95, 1.2, 0.7][i];
    s.addShape(pres.shapes.LINE, { x: L, y: y - 0.12, w: 9.6, h: 0, line: { color: C.float, width: 0.75 } });
    T(s, r.map(x => ({ text: x.text, options: x.options || {} })), { x: L, y, w: 9.6, h, fontSize: 14, lineSpacingMultiple: 1.1 });
    y += h + 0.25; });
  put(s, 'pin_halftone', 11.15, 1.4, 1.05, { rotate: 10 });
  put(s, 'sketch_calendar_clock', 10.6, 4.65, 2.0, { rotate: -4 });
  folio(s, 8); }

pres.writeFile({ fileName: OUT }).then(() => console.log('wrote', OUT));
