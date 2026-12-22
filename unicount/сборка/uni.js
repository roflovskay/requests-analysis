const pptxgen = require('pptxgenjs');
const fs = require('fs');
const G = process.argv[2], OUT = process.argv[3];
const SZ = JSON.parse(fs.readFileSync(G + '/sizes.json'));
const C = { cob: '003B8E', sky: '42B6FF', cor: 'FF5B5B', wh: 'FFFFFF', ink: '0B1F3B', mut: '5B6B82', bg: 'F3F6FB', line: 'D6DFEC', tint: 'E4EEFB', mid: '1E5FC0', pale: 'A9CDF5' };
const H = 'Montserrat ExtraBold', HB = 'Montserrat', HS = 'Montserrat SemiBold', B = 'Golos Text', BM = 'Golos Text Medium', BS = 'Golos Text SemiBold';
const p = new pptxgen(); p.layout = 'LAYOUT_WIDE'; p.title = 'Unicount';
const img = (s, name, o) => { const [w0, h0] = SZ[name]; let w = o.w, h = o.h; if (w && !h) h = w * h0 / w0; if (h && !w) w = h * w0 / h0; s.addImage({ path: `${G}/${name}.png`, x: o.x, y: o.y, w, h, rotate: o.rot || 0 }); return { w, h }; };
const T = (s, text, o) => s.addText(text, Object.assign({ margin: 0, valign: 'top', fontFace: B, color: C.ink, fontSize: 14 }, o));
let n = 0;
function light(kicker, title, opt = {}) {
  const s = p.addSlide(); n++; s.background = { color: C.bg };
  if (opt.corner !== false) img(s, 'pat_light', { x: 11.05, y: -0.55, w: 2.6 });
  if (kicker) T(s, kicker.toUpperCase(), { x: opt.kx || 0.7, y: opt.ky || 0.55, w: 9, h: 0.3, fontFace: HS, fontSize: 12, color: C.cor, charSpacing: 3 });
  T(s, title, { x: 0.7, y: 0.85, w: opt.tw || 10, h: 0.8, fontFace: H, fontSize: opt.ts || 34, color: C.cob });
  img(s, 'mark_color', { x: 0.7, y: 7.0, h: 0.24 });
  T(s, String(n).padStart(2, '0'), { x: 12.13, y: 6.98, w: 0.5, h: 0.3, fontFace: HS, fontSize: 11, color: C.mut, align: 'right' });
  return s;
}
function dark(kicker, title, opt = {}) {
  const s = p.addSlide(); n++; s.background = { color: C.cob };
  if (opt.subtle !== false) img(s, 'pat_subtle', { x: 0, y: 0, w: 13.333 });
  if (kicker) T(s, kicker.toUpperCase(), { x: 0.7, y: 0.55, w: 9, h: 0.3, fontFace: HS, fontSize: 12, color: C.cor, charSpacing: 3 });
  if (title) T(s, title, { x: 0.7, y: 0.85, w: 10, h: 0.8, fontFace: H, fontSize: 34, color: C.wh });
  if (opt.foot !== false) { img(s, 'mark_white', { x: 0.7, y: 7.0, h: 0.24 }); T(s, String(n).padStart(2, '0'), { x: 12.13, y: 6.98, w: 0.5, h: 0.3, fontFace: HS, fontSize: 11, color: C.pale, align: 'right' }); }
  return s;
}
const bullets = (arr, o) => arr.map((t, i) => ({ text: t, options: { bullet: { indent: 14 }, paraSpaceAfter: o && o.gap != null ? o.gap : 6, breakLine: i < arr.length - 1 } }));

// 1 — title
{
  const s = p.addSlide(); n++; s.background = { color: C.cob };
  img(s, 'pat_dark', { x: 7.33, y: 0, w: 6.0 });
  img(s, 'logo_white', { x: 0.75, y: 0.75, w: 2.7 });
  T(s, [{ text: 'Студенческие', options: { breakLine: true } }, { text: 'скидки', options: { breakLine: true } }, { text: 'Казахстана', options: { color: C.sky } }], { x: 0.75, y: 1.85, w: 7.4, h: 2.7, fontFace: H, fontSize: 50, color: C.wh, lineSpacingMultiple: 0.95 });
  T(s, 'Стартап-проект · сентябрь — декабрь 2026', { x: 0.75, y: 4.75, w: 6.5, h: 0.4, fontFace: BM, fontSize: 18, color: C.pale });
  s.addShape(p.shapes.LINE, { x: 0.75, y: 5.55, w: 0.6, h: 0, line: { color: C.cor, width: 3 } });
  T(s, 'Амина · Дамелия · Ясмин', { x: 0.75, y: 5.75, w: 6, h: 0.4, fontFace: HS, fontSize: 18, color: C.wh });
  img(s, 'ph_home', { x: 8.75, y: 0.85, h: 5.9, rot: 5 });
}
// 2 — UNiDAYS
{
  const s = light('С чего всё началось', 'Идея пришла из UNiDAYS');
  T(s, 'UNiDAYS — британский сервис студенческих скидок: студент один раз подтверждает статус и получает скидки брендов онлайн и в магазинах. Мы захотели сделать такой же для студентов Казахстана.', { x: 0.7, y: 1.75, w: 9.6, h: 0.9, fontSize: 16, color: C.ink, lineSpacingMultiple: 1.15 });
  const st = [['2011', 'год основания, Ноттингем, Великобритания'], ['29 млн', 'участников с подтверждённым статусом'], ['800+', 'брендов-партнёров, среди них Apple и Nike'], ['115', 'рынков по всему миру']];
  st.forEach(([a, b], i) => {
    const x = 0.7 + i * 3.0;
    if (i) s.addShape(p.shapes.LINE, { x: x - 0.25, y: 2.95, w: 0, h: 1.45, line: { color: C.line, width: 1 } });
    T(s, a, { x, y: 2.9, w: 2.7, h: 0.7, fontFace: H, fontSize: 40, color: C.cob });
    T(s, b, { x, y: 3.65, w: 2.45, h: 0.8, fontSize: 13, color: C.mut, lineSpacingMultiple: 1.1 });
  });
  s.addShape(p.shapes.RECTANGLE, { x: 0, y: 4.85, w: 13.333, h: 2.0, fill: { color: C.cob }, line: { type: 'none' } });
  img(s, 'pat_strip', { x: 0, y: 6.85, w: 13.333 });
  T(s, '624,5 тыс.', { x: 0.95, y: 5.35, w: 4.4, h: 1.0, fontFace: H, fontSize: 50, color: C.wh });
  img(s, 'oval_coral', { x: 0.3, y: 4.98, w: 5.1, h: 1.75, rot: -3 });
  T(s, 'студентов учились в вузах Казахстана в 2024/2025 учебном году. Единого сервиса студенческих скидок для них мы не нашли — так появился Unicount.', { x: 5.6, y: 5.3, w: 6.9, h: 1.1, fontSize: 17, color: C.wh, valign: 'middle', lineSpacingMultiple: 1.15 });
}
// 3 — timeline
{
  const s = light('Как мы шли', 'Сентябрь — декабрь', { corner: false });
  img(s, 'sk_calendar', { x: 11.0, y: 0.35, w: 1.75, rot: 6 });
  const cols = [
    ['Сентябрь', ['выбрали тему и референс', 'разобрали бизнес-модель UNiDAYS', 'сделали айдентику: логотип, цвета, шрифты']],
    ['Октябрь', ['прототип сайта: 9 разделов, RU и EN', 'коммерческое предложение для заведений', 'схема QR-проверки на кассе', 'рубежный контроль']],
    ['Ноябрь', ['в команду пришла Ясмин', 'запустили Instagram @unicount.student', '28.11 — QR Unicount на кейс-чемпионате SDG Legion']],
    ['Декабрь', ['7 заведений-партнёров', '15+ постов и 3 ролика', 'сайт по открытой ссылке, видео на сайте']],
  ];
  s.addShape(p.shapes.LINE, { x: 0.7, y: 2.35, w: 11.9, h: 0, line: { color: C.pale, width: 2 } });
  cols.forEach(([m, b], i) => {
    const x = 0.7 + i * 3.05, last = i === 3;
    s.addShape(p.shapes.OVAL, { x: x, y: 2.21, w: 0.28, h: 0.28, fill: { color: last ? C.cor : C.cob }, line: { color: C.bg, width: 3 } });
    T(s, String(i + 9 > 12 ? 12 : [9, 10, 11, 12][i]).padStart(2, '0'), { x: x, y: 2.7, w: 2.8, h: 0.35, fontFace: HS, fontSize: 12, color: last ? C.cor : C.sky, charSpacing: 2 });
    if (last) s.addShape(p.shapes.ROUNDED_RECTANGLE, { x: x - 0.25, y: 3.0, w: 3.0, h: 3.55, fill: { color: C.cob }, line: { type: 'none' }, rectRadius: 0.12 });
    T(s, m, { x: x, y: 3.15, w: 2.6, h: 0.5, fontFace: H, fontSize: 22, color: last ? C.wh : C.cob });
    T(s, bullets(b, { gap: 8 }), { x: x, y: 3.8, w: 2.55, h: 2.6, fontSize: 14, color: last ? C.wh : C.ink, lineSpacingMultiple: 1.08 });
  });
}
// 4 — team
{
  const s = light('Команда', 'Кто что делал');
  const tm = [
    ['Амина', 'продукт и сайт', C.cob, ['прототип сайта и панель модерации', 'QR-проверка скидки на кассе', 'коммерческое предложение', 'презентации и видеоролики']],
    ['Дамелия', 'партнёры', C.sky, ['писала заведениям и рассказывала о проекте', 'вела переговоры об условиях скидок', 'собрала базу партнёров: 7 заведений']],
    ['Ясмин', 'соцсети', C.cor, ['ведёт Instagram @unicount.student', 'посты и Reels в фирменном стиле', 'опросы аудитории о нужных скидках']],
  ];
  tm.forEach(([nm, role, col, b], i) => {
    const x = 0.7 + i * 4.05;
    s.addShape(p.shapes.ROUNDED_RECTANGLE, { x, y: 1.95, w: 3.75, h: 4.75, fill: { color: C.wh }, line: { color: C.line, width: 0.75 }, rectRadius: 0.14 });
    s.addShape(p.shapes.RECTANGLE, { x: x + 0.35, y: 1.95, w: 1.0, h: 0.09, fill: { color: col }, line: { type: 'none' } });
    s.addShape(p.shapes.OVAL, { x: x + 0.35, y: 2.35, w: 0.95, h: 0.95, fill: { color: col }, line: { type: 'none' } });
    T(s, nm[0], { x: x + 0.35, y: 2.35, w: 0.95, h: 0.95, fontFace: H, fontSize: 30, color: C.wh, align: 'center', valign: 'middle' });
    T(s, nm, { x: x + 1.5, y: 2.38, w: 2.2, h: 0.5, fontFace: H, fontSize: 24, color: C.cob });
    T(s, role, { x: x + 1.5, y: 2.9, w: 2.2, h: 0.35, fontFace: BS, fontSize: 14, color: col === C.sky ? '1E8FD6' : col });
    T(s, bullets(b, { gap: 9 }), { x: x + 0.35, y: 3.6, w: 3.1, h: 2.9, fontSize: 14, color: C.ink, lineSpacingMultiple: 1.08 });
  });
}
// 5 — how it works
{
  const s = light('Продукт', 'Как работает Unicount');
  const col = (x, title, steps, darkc) => {
    s.addShape(p.shapes.ROUNDED_RECTANGLE, { x, y: 1.9, w: 5.85, h: 3.75, fill: { color: darkc ? C.cob : C.wh }, line: darkc ? { type: 'none' } : { color: C.line, width: 0.75 }, rectRadius: 0.14 });
    T(s, title, { x: x + 0.45, y: 2.2, w: 5, h: 0.45, fontFace: H, fontSize: 20, color: darkc ? C.wh : C.cob });
    steps.forEach((t, i) => {
      const y = 2.95 + i * 0.85;
      T(s, String(i + 1), { x: x + 0.45, y: y - 0.06, w: 0.5, h: 0.6, fontFace: H, fontSize: 30, color: darkc ? C.sky : C.cor });
      T(s, t, { x: x + 1.05, y, w: 4.5, h: 0.7, fontSize: 15, color: darkc ? C.wh : C.ink, lineSpacingMultiple: 1.08 });
    });
  };
  col(0.7, 'Студенту — бесплатно', ['подтверждает статус один раз: почта вуза или фото студенческого', 'выбирает скидку в каталоге', 'на кассе сканирует QR камерой телефона'], true);
  col(6.78, 'Заведению — новые гости', ['получает наклейку с QR для кассы', 'кассир видит экран с зелёной галочкой — ничего устанавливать не нужно', 'раз в месяц получает отчёт: сколько студентов пришло'], false);
  T(s, 'Защита от обмана:', { x: 0.7, y: 6.0, w: 2.2, h: 0.45, fontFace: BS, fontSize: 14, color: C.cob, valign: 'middle' });
  let x = 2.85;
  ['живые часы на экране', 'скидка раз в день', 'перевыпуск QR', 'журнал сканов'].forEach(t => {
    const w = 0.42 + t.length * 0.098;
    s.addShape(p.shapes.ROUNDED_RECTANGLE, { x, y: 6.0, w, h: 0.45, fill: { color: C.tint }, line: { type: 'none' }, rectRadius: 0.22 });
    T(s, t, { x, y: 6.0, w, h: 0.45, fontFace: BM, fontSize: 13, color: C.cob, align: 'center', valign: 'middle' });
    x += w + 0.15;
  });
}
// 6 — site
{
  const s = dark('Продукт', 'Сайт: попробуйте сами');
  img(s, 'ph_catalog', { x: 0.75, y: 2.0, h: 4.75, rot: -4 });
  img(s, 'ph_detail', { x: 3.25, y: 1.8, h: 4.75, rot: 0 });
  img(s, 'ph_confirm', { x: 5.75, y: 2.0, h: 4.75, rot: 4 });
  s.addShape(p.shapes.ROUNDED_RECTANGLE, { x: 9.0, y: 1.9, w: 3.6, h: 4.35, fill: { color: C.wh }, line: { type: 'none' }, rectRadius: 0.16, rotate: 2 });
  img(s, 'qr', { x: 9.45, y: 2.25, w: 2.7, rot: 2 });
  T(s, 'Откройте сайт', { x: 9.1, y: 5.05, w: 3.4, h: 0.45, fontFace: H, fontSize: 20, color: C.cob, align: 'center', rotate: 2 });
  T(s, 'наведите камеру телефона — покажем вживую', { x: 9.25, y: 5.5, w: 3.1, h: 0.6, fontSize: 13, color: C.mut, align: 'center', rotate: 2 });
  img(s, 'arrow_coral', { x: 8.05, y: 0.55, h: 1.6, rot: 70 });
}
// 7 — admin
{
  const s = light('Продукт', 'Панель модерации и QR для партнёров', { corner: false, ts: 30, tw: 12 });
  img(s, 'ph_admin', { x: 0.45, y: 1.85, w: 7.7 });
  const cards = [['Заявки студентов', 'фото студенческого, одобрение или отказ с причиной'], ['Партнёр → QR-наклейка', 'создаём заведение, сайт сам делает наклейку для кассы'], ['Журнал и отчёт', 'каждый скан записывается, отчёт за месяц — для партнёра']];
  cards.forEach(([a, b], i) => {
    const y = 2.0 + i * 1.55;
    T(s, String(i + 1).padStart(2, '0'), { x: 8.6, y, w: 0.7, h: 0.5, fontFace: H, fontSize: 22, color: C.cor });
    T(s, a, { x: 9.35, y: y + 0.02, w: 3.5, h: 0.45, fontFace: H, fontSize: 17, color: C.cob });
    T(s, b, { x: 9.35, y: y + 0.48, w: 3.3, h: 0.75, fontSize: 14, color: C.ink, lineSpacingMultiple: 1.08 });
    if (i < 2) s.addShape(p.shapes.LINE, { x: 8.6, y: y + 1.35, w: 4.05, h: 0, line: { color: C.line, width: 1 } });
  });
}
// 8 — partners
{
  const s = light('Партнёры', '7 заведений Алматы уже с нами');
  const rows = [['SAHAR & VOSK', 'салон красоты', '−10%', 'постоянная скидка'], ['Laser Shuga Studio', 'студия красоты', '−50%', 'на первый визит'], ['Almaty Hair · Davines', 'салон красоты', '−20%', '+ массаж головы и укладка'], ['BarbarossA', 'барбершоп', '−20%', 'на первый визит'], ['Balance', 'фитнес-студия', 'бесплатное', 'пробное занятие'], ['Dusha Spa', 'спа-салон', '−10%', 'на первое посещение'], ['Cozy Lab', 'салон красоты', '−10%', 'на первый визит']];
  const y0 = 1.95;
  [['Заведение', 0.7], ['Что это', 4.6], ['Условия для студентов', 7.3]].forEach(([t, x]) => T(s, t.toUpperCase(), { x, y: y0, w: 4, h: 0.3, fontFace: HS, fontSize: 11, color: C.mut, charSpacing: 2 }));
  s.addShape(p.shapes.LINE, { x: 0.7, y: y0 + 0.38, w: 11.9, h: 0, line: { color: C.cob, width: 1.5 } });
  rows.forEach(([a, b, c, d], i) => {
    const y = y0 + 0.52 + i * 0.6;
    T(s, a, { x: 0.7, y, w: 3.8, h: 0.45, fontFace: H, fontSize: 16, color: C.cob, valign: 'middle' });
    T(s, b, { x: 4.6, y, w: 2.6, h: 0.45, fontSize: 15, color: C.mut, valign: 'middle' });
    T(s, [{ text: c + ' ', options: { fontFace: H, color: C.cor, fontSize: 17 } }, { text: d, options: { color: C.ink } }], { x: 7.3, y, w: 5.3, h: 0.45, fontSize: 15, valign: 'middle' });
    if (i < rows.length - 1) s.addShape(p.shapes.LINE, { x: 0.7, y: y + 0.53, w: 11.9, h: 0, line: { color: C.line, width: 0.75 } });
  });
}
// 9 — event
{
  const s = light('28 ноября · первый ивент', 'Кейс-чемпионат SDG Legion', { corner: false });
  T(s, 'На фуршете в AlmaU у стола Wendy’s стоял наш постер: участники сканировали QR и бесплатно получали бургер и Coca-Cola.', { x: 0.7, y: 1.75, w: 8.2, h: 0.8, fontSize: 16, lineSpacingMultiple: 1.15 });
  img(s, 'ph_event1', { x: 0.6, y: 2.75, w: 4.15, rot: -3 });
  img(s, 'ph_event2', { x: 4.55, y: 2.9, w: 4.15, rot: 3 });
  T(s, '50', { x: 9.6, y: 2.75, w: 2.8, h: 1.2, fontFace: H, fontSize: 72, color: C.cob });
  img(s, 'oval_sky', { x: 9.25, y: 2.65, w: 2.0, rot: -4 });
  T(s, 'участников отсканировали QR', { x: 9.6, y: 4.1, w: 3.0, h: 0.7, fontSize: 15, color: C.ink });
  s.addShape(p.shapes.LINE, { x: 9.6, y: 4.85, w: 2.9, h: 0, line: { color: C.line, width: 1 } });
  T(s, '8', { x: 9.6, y: 5.0, w: 2.8, h: 1.1, fontFace: H, fontSize: 72, color: C.cor });
  T(s, 'вузов и колледжей', { x: 9.6, y: 6.15, w: 3.0, h: 0.4, fontSize: 15, color: C.ink });
}
// 10 — instagram
{
  const s = light('Соцсети', '', { corner: false, kx: 5.6, ky: 0.45 });
  img(s, 'pat_light', { x: 0, y: 1.25, w: 5.2, rot: 0 });
  img(s, 'ph_insta', { x: 1.0, y: 0.45, h: 6.6, rot: -3 });
  T(s, [{ text: 'Instagram', options: { breakLine: true } }, { text: '@unicount.student', options: { color: C.sky } }], { x: 5.6, y: 0.8, w: 7, h: 1.3, fontFace: H, fontSize: 34, color: C.cob, lineSpacingMultiple: 0.95 });
  T(s, '15+', { x: 5.6, y: 2.5, w: 2.5, h: 0.9, fontFace: H, fontSize: 54, color: C.cob });
  T(s, 'постов с конца ноября', { x: 5.6, y: 3.4, w: 2.6, h: 0.6, fontSize: 14, color: C.mut });
  T(s, '3', { x: 8.6, y: 2.5, w: 2.5, h: 0.9, fontFace: H, fontSize: 54, color: C.cor });
  T(s, 'ролика Reels: про кофе, 3 шага и для бизнеса', { x: 8.6, y: 3.4, w: 3.8, h: 0.6, fontSize: 14, color: C.mut });
  s.addShape(p.shapes.LINE, { x: 5.6, y: 4.3, w: 7.0, h: 0, line: { color: C.line, width: 1 } });
  T(s, 'Рубрики', { x: 5.6, y: 4.5, w: 4, h: 0.4, fontFace: H, fontSize: 17, color: C.cob });
  T(s, bullets(['мемы о студенческой жизни: «Бинго студента», «Типы студентов на кассе»', 'польза: «Сколько ты тратишь на кофе», «Миф или правда»', 'опросы: где нужна скидка, какие скидки к Новому году', 'для бизнеса: «Ваше кафе рядом с вузом?»'], { gap: 6 }), { x: 5.6, y: 5.0, w: 7.0, h: 1.8, fontSize: 14, color: C.ink, lineSpacingMultiple: 1.05 });
}
// 11 — results
{
  const s = dark('Итоги семестра', 'К чему мы пришли');
  const tl = [['7', 'заведений-партнёров в каталоге', C.wh], ['50', 'сканов QR на первом ивенте', C.sky], ['1', 'рабочий прототип сайта с QR-проверкой на кассе', C.cor], ['15+', 'постов в Instagram', C.sky], ['3', 'ролика Reels', C.cor], ['1', 'коммерческое предложение для заведений', C.wh]];
  tl.forEach(([a, b, col], i) => {
    const x = 0.7 + (i % 3) * 4.1, y = 2.0 + Math.floor(i / 3) * 2.35;
    s.addShape(p.shapes.LINE, { x, y, w: 3.7, h: 0, line: { color: C.mid, width: 1.5 } });
    T(s, a, { x, y: y + 0.2, w: 3.6, h: 1.1, fontFace: H, fontSize: 64, color: col });
    T(s, b, { x, y: y + 1.35, w: 3.4, h: 0.7, fontSize: 15, color: C.pale, lineSpacingMultiple: 1.08 });
  });
}
// 12 — next
{
  const s = light('Дальше', 'Что дальше', { corner: false });
  img(s, 'sk_calclock', { x: 9.9, y: 3.7, w: 3.0, rot: -4 });
  const st = [['Пилот с 7 партнёрами', 'напечатать наклейки с QR и собрать первые реальные сканы'], ['Настоящая регистрация', 'перенести данные из браузера в базу на сервере'], ['Кофейни и фастфуд рядом с вузами', 'следующие партнёры — по итогам опросов в Instagram'], ['Проверка статуса', 'уточнить почтовые домены вузов и изучить электронный студенческий в eGov']];
  st.forEach(([a, b], i) => {
    const y = 1.95 + i * 1.18;
    s.addShape(p.shapes.OVAL, { x: 0.7, y, w: 0.72, h: 0.72, fill: { color: i === 0 ? C.cor : C.cob }, line: { type: 'none' } });
    T(s, String(i + 1), { x: 0.7, y, w: 0.72, h: 0.72, fontFace: H, fontSize: 22, color: C.wh, align: 'center', valign: 'middle' });
    T(s, a, { x: 1.7, y: y - 0.02, w: 8, h: 0.42, fontFace: H, fontSize: 19, color: C.cob });
    T(s, b, { x: 1.7, y: y + 0.42, w: 8, h: 0.4, fontSize: 15, color: C.mut });
    if (i < 3) s.addShape(p.shapes.LINE, { x: 1.06, y: y + 0.78, w: 0, h: 0.36, line: { color: C.pale, width: 2, dashType: 'dash' } });
  });
}
// 13 — thanks
{
  const s = dark('', '', { subtle: false, foot: false });
  img(s, 'pat_dark', { x: 7.33, y: 0, w: 6.0 });
  img(s, 'logo_white', { x: 0.75, y: 0.75, w: 2.7 });
  T(s, 'Спасибо!', { x: 0.75, y: 2.5, w: 6.5, h: 1.3, fontFace: H, fontSize: 72, color: C.wh });
  T(s, [{ text: 'Instagram: ', options: { color: C.pale } }, { text: '@unicount.student', options: { color: C.wh, fontFace: BS } }], { x: 0.75, y: 4.0, w: 6.5, h: 0.5, fontSize: 20 });
  s.addShape(p.shapes.ROUNDED_RECTANGLE, { x: 8.55, y: 1.35, w: 3.7, h: 4.55, fill: { color: C.wh }, line: { type: 'none' }, rectRadius: 0.16, rotate: -2 });
  img(s, 'qr', { x: 8.95, y: 1.7, w: 2.9, rot: -2 });
  T(s, 'Сайт Unicount', { x: 8.6, y: 4.75, w: 3.6, h: 0.45, fontFace: H, fontSize: 20, color: C.cob, align: 'center', rotate: -2 });
  T(s, 'наведите камеру телефона', { x: 8.6, y: 5.2, w: 3.6, h: 0.4, fontSize: 13, color: C.mut, align: 'center', rotate: -2 });
  img(s, 'st_phone_hand', { x: 6.2, y: 4.2, h: 3.0, rot: -14 });
}
// 14 — sources
{
  const s = light('', 'Источники', { corner: false });
  s.background = { color: C.bg };
  const src = ['UNiDAYS Corporate. Student Affinity Network — corporate.myunidays.com', 'UNiDAYS. Free Student Discounts, раздел часто задаваемых вопросов — myunidays.com', 'ProductMint. The UNiDAYS Business Model: How Does UNiDAYS Make Money?', 'Kapital.kz и Kazinform по данным Бюро национальной статистики АСПиР РК: число вузов и студентов на начало 2024/2025 учебного года', 'Условия партнёров — по договорённостям команды, декабрь 2026'];
  T(s, src.map((t, i) => ({ text: t, options: { bullet: { type: 'number' }, paraSpaceAfter: 10, breakLine: i < src.length - 1 } })), { x: 0.7, y: 1.9, w: 11.2, h: 4.5, fontSize: 15, color: C.ink, lineSpacingMultiple: 1.1 });
}
p.writeFile({ fileName: OUT }).then(f => console.log('ok', f));
