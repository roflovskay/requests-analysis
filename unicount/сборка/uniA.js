const pptxgen = require('pptxgenjs'); const fs = require('fs');
const G = process.argv[2], OUT = process.argv[3]; const SZ = JSON.parse(fs.readFileSync(G + '/sizes.json'));
const C = { cob: '003B8E', sky: '42B6FF', cor: 'FF5B5B', wh: 'FFFFFF', ink: '141A26', mut: '4E5D74', bg: 'F6F8FC', pale: 'BFDDFB', line: 'D3DCEA' };
const UB = 'Unbounded Black', U = 'Unbounded', B = 'Golos Text', BS = 'Golos Text SemiBold', M = 'IBM Plex Mono';
const p = new pptxgen(); p.layout = 'LAYOUT_WIDE'; p.title = 'Unicount';
const dims = (name, o) => { const [w0, h0] = SZ[name]; let w = o.w, h = o.h; if (w && !h) h = w * h0 / w0; if (h && !w) w = h * w0 / h0; return [w, h]; };
const img = (s, name, o) => { const [w, h] = dims(name, o); s.addImage({ path: `${G}/${name}.png`, x: o.x, y: o.y, w, h, rotate: o.rot || 0 }); return [w, h]; };
const T = (s, text, o) => s.addText(text, Object.assign({ margin: 0, valign: 'top', fontFace: B, color: C.ink, fontSize: 14 }, o));
const TOT = 14; let n = 0;
function slide(sec, bg = C.bg, dark = false) {
  const s = p.addSlide(); n++; s.background = { color: bg };
  T(s, (sec ? sec + '   ' : '') + String(n).padStart(2, '0') + ' / ' + TOT, { x: 6.2, y: 0.5, w: 6.5, h: 0.3, fontFace: M, fontSize: 11, color: dark ? C.pale : C.mut, align: 'right' });
  return s;
}
const bl = (arr, gap = 6) => arr.map((t, i) => ({ text: t, options: { bullet: { indent: 14 }, paraSpaceAfter: gap, breakLine: i < arr.length - 1 } }));
const H1 = (s, t, o) => T(s, t, Object.assign({ x: 0.6, y: 0.85, w: 9, h: 0.75, fontFace: U, bold: true, fontSize: 30, color: C.cob }, o));
const LN = (s, x, y, w, col = C.cor, wd = 3) => s.addShape(p.shapes.LINE, { x, y, w, h: 0, line: { color: col, width: wd } });

// 1 title
{ const s = slide('');
  img(s, 'pageR_cor', { x: 9.2, y: 3.7, w: 5.0, rot: 14 }); img(s, 'star_cor', { x: 8.55, y: 3.35, w: 0.75 });
  img(s, 'logo_color', { x: 0.6, y: 0.45, w: 2.3 });
  T(s, 'Студенческие', { x: 0.6, y: 1.55, w: 8, h: 0.7, fontFace: U, bold: true, fontSize: 36, color: C.cob });
  img(s, 'w_skidki', { x: 0.42, y: 2.25, w: 11.4 });
  T(s, 'Казахстана', { x: 0.6, y: 4.6, w: 8, h: 0.7, fontFace: U, bold: true, fontSize: 36, color: C.cor });
  T(s, 'Амина · Дамелия · Ясмин', { x: 0.6, y: 6.05, w: 6, h: 0.4, fontFace: BS, fontSize: 17, color: C.cob });
  T(s, 'Стартап-проект · сентябрь — декабрь 2026', { x: 0.6, y: 6.5, w: 6, h: 0.4, fontSize: 15, color: C.mut });
}
// 2 UNiDAYS
{ const s = slide('с чего всё началось');
  H1(s, 'Идея пришла из UNiDAYS', { y: 0.5 });
  T(s, 'UNiDAYS — британский сервис студенческих скидок: студент один раз подтверждает статус и получает скидки брендов онлайн и в магазинах. Мы захотели сделать такой же для студентов Казахстана.', { x: 0.6, y: 1.35, w: 7.4, h: 1.1, fontSize: 16, lineSpacingMultiple: 1.15 });
  [['2011', 'год основания, Ноттингем, Великобритания'], ['29 млн', 'участников с подтверждённым статусом'], ['800+', 'брендов-партнёров, среди них Apple и Nike'], ['115', 'рынков по всему миру']].forEach(([a, b], i) => {
    const x = 8.55 + (i % 2) * 2.25, y = 1.3 + Math.floor(i / 2) * 1.45;
    T(s, a, { x, y, w: 2.2, h: 0.55, fontFace: UB, fontSize: 26, color: C.cob }); T(s, b, { x, y: y + 0.58, w: 2.05, h: 0.75, fontSize: 12, color: C.mut }); });
  LN(s, 0.6, 4.25, 0.6);
  T(s, '624,5 тыс.', { x: 0.45, y: 4.35, w: 10, h: 1.6, fontFace: UB, fontSize: 92, color: C.cor });
  T(s, 'студентов учились в вузах Казахстана в 2024/2025 учебном году. Единого сервиса студенческих скидок для них мы не нашли — так появился Unicount.', { x: 0.6, y: 6.05, w: 9.0, h: 0.9, fontFace: BS, fontSize: 17, color: C.ink, lineSpacingMultiple: 1.12 });
  img(s, 'pageL_cob', { x: 11.25, y: 4.5, w: 2.4, rot: -10 });
}
// 3 timeline
{ const s = slide('как мы шли');
  H1(s, 'Сентябрь — декабрь', { y: 0.5 });
  img(s, 'sk_calendar', { x: 6.6, y: 0.3, w: 1.25, rot: 7 });
  const cols = [['СЕН', ['выбрали тему и референс', 'разобрали бизнес-модель UNiDAYS', 'сделали айдентику: логотип, цвета, шрифты']],
    ['ОКТ', ['прототип сайта: 9 разделов, RU и EN', 'коммерческое предложение для заведений', 'схема QR-проверки на кассе', 'рубежный контроль']],
    ['НОЯ', ['в команду пришла Ясмин', 'запустили Instagram @unicount.student', '28.11 — QR Unicount на кейс-чемпионате SDG Legion']],
    ['ДЕК', ['7 заведений-партнёров', '15+ постов и 3 ролика', 'сайт по открытой ссылке, видео на сайте']]];
  cols.forEach(([m, b], i) => { const x = 0.6 + i * 3.1, last = i === 3;
    T(s, m, { x: x - 0.04, y: 1.75, w: 3.0, h: 1.3, fontFace: UB, fontSize: 70, color: last ? C.cor : C.cob });
    LN(s, x, 3.2, 2.7, last ? C.cor : C.cob, last ? 3 : 1.25);
    T(s, bl(b, 9), { x, y: 3.45, w: 2.7, h: 3.4, fontSize: 15, color: C.ink, lineSpacingMultiple: 1.08 }); });
}
// 4 team
{ const s = slide('команда');
  H1(s, 'Кто что делал', { y: 0.5 });
  const tm = [['Амина', 'продукт и сайт', ['прототип сайта и панель модерации', 'QR-проверка скидки на кассе', 'коммерческое предложение', 'презентации и видеоролики']],
    ['Дамелия', 'партнёры', ['писала заведениям и рассказывала о проекте', 'вела переговоры об условиях скидок', 'собрала базу партнёров: 7 заведений']],
    ['Ясмин', 'соцсети', ['ведёт Instagram @unicount.student', 'посты и Reels в фирменном стиле', 'опросы аудитории о нужных скидках']]];
  tm.forEach(([nm, role, b], i) => { const y = 1.5 + i * 1.95;
    s.addShape(p.shapes.LINE, { x: 0.6, y, w: 12.1, h: 0, line: { color: C.line, width: 1 } });
    T(s, nm, { x: 0.55, y: y + 0.2, w: 5.6, h: 1.1, fontFace: UB, fontSize: 56, color: i === 1 ? C.cor : C.cob });
    T(s, role, { x: 0.6, y: y + 1.32, w: 5, h: 0.35, fontFace: M, fontSize: 14, color: C.mut });
    const half = Math.ceil(b.length / 2);
    T(s, bl(b.slice(0, half), 6), { x: 6.3, y: y + 0.35, w: 3.0, h: 1.4, fontSize: 14.5, lineSpacingMultiple: 1.05 });
    T(s, bl(b.slice(half), 6), { x: 9.6, y: y + 0.35, w: 3.0, h: 1.4, fontSize: 14.5, lineSpacingMultiple: 1.05 }); });
}
// 5 how it works
{ const s = slide('продукт'); 
  s.addShape(p.shapes.RECTANGLE, { x: 0, y: 0, w: 6.67, h: 7.5, fill: { color: C.cob }, line: { type: 'none' } });
  H1(s, 'Как работает Unicount', { y: 0.5, w: 6, color: C.wh, fontSize: 28 });
  const col = (x, title, steps, dk) => { T(s, title, { x, y: 1.6, w: 5.6, h: 0.5, fontFace: U, bold: true, fontSize: 19, color: dk ? C.sky : C.cor });
    steps.forEach((t, i) => { const y = 2.4 + i * 1.3;
      T(s, String(i + 1), { x: x - 0.05, y: y - 0.12, w: 0.9, h: 1.0, fontFace: UB, fontSize: 54, color: dk ? C.wh : C.cob });
      T(s, t, { x: x + 0.95, y: y + 0.05, w: 4.6, h: 1.0, fontSize: 16, color: dk ? C.wh : C.ink, lineSpacingMultiple: 1.1 }); }); };
  col(0.6, 'Студенту — бесплатно', ['подтверждает статус один раз: почта вуза или фото студенческого', 'выбирает скидку в каталоге', 'на кассе сканирует QR камерой телефона'], true);
  col(7.2, 'Заведению — новые гости', ['получает наклейку с QR для кассы', 'кассир видит экран с зелёной галочкой — ничего устанавливать не нужно', 'раз в месяц получает отчёт: сколько студентов пришло'], false);
  T(s, 'Защита от обмана:', { x: 0.6, y: 6.45, w: 5, h: 0.3, fontFace: M, fontSize: 12, color: C.pale });
  T(s, 'живые часы на экране / скидка раз в день / перевыпуск QR / журнал сканов', { x: 0.6, y: 6.75, w: 5.9, h: 0.6, fontFace: BS, fontSize: 13, color: C.wh });
}
// 6 site
{ const s = slide('продукт');
  T(s, 'Сайт: попробуйте сами', { x: 0.6, y: 0.75, w: 8.6, h: 1.5, fontFace: UB, fontSize: 44, color: C.cob, lineSpacingMultiple: 0.95 });
  img(s, 'ph_catalog', { x: 0.65, y: 2.5, h: 5.6, rot: -3 });
  img(s, 'ph_detail', { x: 3.45, y: 2.25, h: 5.6 });
  img(s, 'ph_confirm', { x: 6.25, y: 2.5, h: 5.6, rot: 3 });
  T(s, 'Откройте сайт', { x: 9.75, y: 1.05, w: 3.4, h: 0.45, fontFace: U, bold: true, fontSize: 20, color: C.cob });
  T(s, 'наведите камеру телефона — покажем вживую', { x: 9.75, y: 1.5, w: 3.0, h: 0.6, fontSize: 14, color: C.mut });
  img(s, 'pageR_cor', { x: 10.35, y: 2.35, w: 3.0, rot: 8 });
  img(s, 'qr', { x: 9.8, y: 2.65, w: 2.6, rot: 3 });
}
// 7 admin
{ const s = slide('продукт');
  img(s, 'ph_admin', { x: -0.55, y: 1.25, w: 8.6 });
  T(s, 'Панель модерации и QR для партнёров', { x: 8.35, y: 0.95, w: 4.5, h: 1.9, fontFace: UB, fontSize: 27, color: C.cob, lineSpacingMultiple: 1.0 });
  [['Заявки студентов', 'фото студенческого, одобрение или отказ с причиной'], ['Партнёр → QR-наклейка', 'создаём заведение, сайт сам делает наклейку для кассы'], ['Журнал и отчёт', 'каждый скан записывается, отчёт за месяц — для партнёра']].forEach(([a, b], i) => {
    const y = 3.2 + i * 1.3; LN(s, 8.35, y, 0.45, C.cor, 2.5);
    T(s, a, { x: 8.35, y: y + 0.15, w: 4.4, h: 0.4, fontFace: BS, fontSize: 17, color: C.cob });
    T(s, b, { x: 8.35, y: y + 0.55, w: 4.3, h: 0.65, fontSize: 14, color: C.ink }); });
}
// 8 partners
{ const s = slide('партнёры');
  T(s, '7', { x: 0.35, y: 0.6, w: 3.4, h: 4.2, fontFace: UB, fontSize: 300, color: C.cor });
  T(s, 'заведений Алматы уже с нами', { x: 0.6, y: 4.95, w: 3.7, h: 1.6, fontFace: U, bold: true, fontSize: 24, color: C.cob, lineSpacingMultiple: 1.05 });
  const rows = [['SAHAR & VOSK', 'салон красоты', '−10%', 'постоянная скидка'], ['Laser Shuga Studio', 'студия красоты', '−50%', 'на первый визит'], ['Almaty Hair · Davines', 'салон красоты', '−20%', '+ массаж головы и укладка'], ['BarbarossA', 'барбершоп', '−20%', 'на первый визит'], ['Balance', 'фитнес-студия', 'бесплатное', 'пробное занятие'], ['Dusha Spa', 'спа-салон', '−10%', 'на первое посещение'], ['Cozy Lab', 'салон красоты', '−10%', 'на первый визит']];
  const x0 = 4.75;
  [['заведение', x0], ['что это', x0 + 3.1], ['условия для студентов', x0 + 5.2]].forEach(([t, x]) => T(s, t, { x, y: 1.2, w: 3, h: 0.3, fontFace: M, fontSize: 11, color: C.mut }));
  rows.forEach(([a, b, c, d], i) => { const y = 1.6 + i * 0.76;
    s.addShape(p.shapes.LINE, { x: x0, y, w: 7.95, h: 0, line: { color: i ? C.line : C.cob, width: i ? 0.75 : 1.5 } });
    T(s, a, { x: x0, y: y + 0.1, w: 3.0, h: 0.56, fontFace: BS, fontSize: 15, color: C.cob, valign: 'middle' });
    T(s, b, { x: x0 + 3.1, y: y + 0.1, w: 2.0, h: 0.56, fontSize: 13.5, color: C.mut, valign: 'middle' });
    T(s, [{ text: c, options: { fontFace: UB, color: C.cor, fontSize: c.length > 5 ? 13 : 19, breakLine: true } }, { text: d, options: { fontSize: 12.5, color: C.ink } }], { x: x0 + 5.2, y: y + 0.07, w: 2.8, h: 0.62, valign: 'middle' }); });
}
// 9 event
{ const s = slide('');
  T(s, '28 ноября · первый ивент', { x: 0.6, y: 0.5, w: 6, h: 0.3, fontFace: M, fontSize: 13, color: C.cor });
  T(s, 'Кейс-чемпионат SDG Legion', { x: 0.6, y: 0.85, w: 8.4, h: 1.5, fontFace: UB, fontSize: 40, color: C.cob, lineSpacingMultiple: 0.98 });
  T(s, 'На фуршете в AlmaU у стола Wendy’s стоял наш постер: участники сканировали QR и бесплатно получали бургер и Coca-Cola.', { x: 0.6, y: 2.45, w: 4.6, h: 1.3, fontSize: 15, lineSpacingMultiple: 1.15 });
  T(s, '50', { x: 0.5, y: 3.9, w: 3.6, h: 1.6, fontFace: UB, fontSize: 104, color: C.cor });
  T(s, 'участников отсканировали QR', { x: 0.6, y: 5.5, w: 2.4, h: 0.6, fontSize: 14 });
  T(s, '8', { x: 3.75, y: 3.9, w: 1.8, h: 1.6, fontFace: UB, fontSize: 104, color: C.cob });
  T(s, 'вузов и колледжей', { x: 3.85, y: 5.5, w: 1.9, h: 0.6, fontSize: 14 });
  img(s, 'ph_event1', { x: 5.6, y: 2.2, w: 4.3, rot: -3 });
  img(s, 'ph_event2', { x: 9.1, y: 2.9, w: 4.5, rot: 4 });
}
// 10 instagram (inverse)
{ const s = slide('соцсети', C.cob, true);
  img(s, 'ph_insta', { x: 8.9, y: 1.0, w: 3.9, rot: 4 });
  T(s, 'Instagram', { x: 0.6, y: 0.75, w: 8, h: 0.6, fontFace: U, bold: true, fontSize: 26, color: C.sky });
  T(s, '@unicount.student', { x: 0.55, y: 1.35, w: 8.4, h: 1.0, fontFace: UB, fontSize: 44, color: C.wh });
  T(s, '15+', { x: 0.55, y: 2.65, w: 3, h: 1.3, fontFace: UB, fontSize: 80, color: C.wh });
  T(s, 'постов с конца ноября', { x: 0.6, y: 3.95, w: 3, h: 0.5, fontSize: 15, color: C.pale });
  T(s, '3', { x: 4.2, y: 2.65, w: 2, h: 1.3, fontFace: UB, fontSize: 80, color: C.cor });
  T(s, 'ролика Reels: про кофе, 3 шага и для бизнеса', { x: 4.25, y: 3.95, w: 3.9, h: 0.6, fontSize: 15, color: C.pale });
  T(s, 'рубрики', { x: 0.6, y: 4.85, w: 3, h: 0.3, fontFace: M, fontSize: 12, color: C.sky });
  T(s, bl(['мемы о студенческой жизни: «Бинго студента», «Типы студентов на кассе»', 'польза: «Сколько ты тратишь на кофе», «Миф или правда»', 'опросы: где нужна скидка, какие скидки к Новому году', 'для бизнеса: «Ваше кафе рядом с вузом?»'], 5), { x: 0.6, y: 5.2, w: 7.9, h: 1.9, fontSize: 14.5, color: C.wh });
}
// 11 results
{ const s = slide('итоги семестра');
  H1(s, 'К чему мы пришли', { y: 0.5, fontSize: 28 });
  T(s, '7', { x: 0.45, y: 1.05, w: 2.6, h: 3.6, fontFace: UB, fontSize: 250, color: C.cob });
  T(s, 'заведений-партнёров в каталоге', { x: 2.9, y: 3.55, w: 2.6, h: 0.8, fontFace: BS, fontSize: 17 });
  T(s, '50', { x: 5.7, y: 1.2, w: 5.2, h: 2.6, fontFace: UB, fontSize: 170, color: C.cor });
  T(s, 'сканов QR на первом ивенте', { x: 10.3, y: 2.95, w: 2.5, h: 0.8, fontFace: BS, fontSize: 17 });
  [['15+', 'постов в Instagram'], ['3', 'ролика Reels'], ['1', 'рабочий прототип сайта с QR-проверкой на кассе'], ['1', 'коммерческое предложение для заведений']].forEach(([a, b], i) => { const x = 0.6 + i * 3.1;
    LN(s, x, 4.75, 0.6); T(s, a, { x, y: 4.95, w: 2.8, h: 0.9, fontFace: UB, fontSize: 48, color: C.cob }); T(s, b, { x, y: 5.9, w: 2.7, h: 0.8, fontSize: 14 }); });
}
// 12 next
{ const s = slide('дальше');
  T(s, 'Что дальше', { x: 0.6, y: 0.85, w: 4, h: 2.6, fontFace: UB, fontSize: 54, color: C.cob, lineSpacingMultiple: 0.95 });
  img(s, 'pageL_cor', { x: -0.6, y: 4.3, w: 3.6, rot: -12 }); img(s, 'star_cor', { x: 2.75, y: 4.2, w: 0.6 });
  [['Пилот с 7 партнёрами', 'напечатать наклейки с QR и собрать первые реальные сканы'], ['Настоящая регистрация', 'перенести данные из браузера в базу на сервере'], ['Кофейни и фастфуд рядом с вузами', 'следующие партнёры — по итогам опросов в Instagram'], ['Проверка статуса', 'уточнить почтовые домены вузов и изучить электронный студенческий в eGov']].forEach(([a, b], i) => {
    const y = 1.0 + i * 1.5;
    T(s, String(i + 1).padStart(2, '0'), { x: 4.7, y: y - 0.05, w: 1.6, h: 1.0, fontFace: UB, fontSize: 48, color: i === 0 ? C.cor : C.sky });
    T(s, a, { x: 6.5, y: y + 0.05, w: 6.3, h: 0.45, fontFace: BS, fontSize: 20, color: C.cob });
    T(s, b, { x: 6.5, y: y + 0.55, w: 6.2, h: 0.65, fontSize: 15, color: C.ink }); });
}
// 13 thanks
{ const s = slide('');
  img(s, 'pageR_cor', { x: 9.3, y: 3.9, w: 4.6, rot: 14 });
  img(s, 'logo_color', { x: 0.6, y: 0.45, w: 2.3 });
  T(s, 'Спасибо!', { x: 0.45, y: 1.6, w: 11, h: 2.2, fontFace: UB, fontSize: 118, color: C.cob });
  T(s, 'Instagram', { x: 0.6, y: 4.3, w: 4, h: 0.35, fontFace: M, fontSize: 13, color: C.mut });
  T(s, '@unicount.student', { x: 0.6, y: 4.65, w: 6, h: 0.6, fontFace: U, bold: true, fontSize: 26, color: C.cor });
  s.addShape(p.shapes.RECTANGLE, { x: 8.0, y: 3.95, w: 2.9, h: 3.0, fill: { color: C.wh }, line: { color: C.line, width: 0.75 } });
  img(s, 'qr', { x: 8.25, y: 4.15, w: 2.4 });
  T(s, 'Сайт Unicount — наведите камеру телефона', { x: 5.15, y: 5.7, w: 2.6, h: 0.9, fontSize: 14, color: C.mut, align: 'right' });
  img(s, 'arrow_coral', { x: 6.95, y: 4.3, h: 1.2, rot: -60 });
}
// 14 sources
{ const s = slide('');
  H1(s, 'Источники', { y: 0.5 });
  const src = ['UNiDAYS Corporate. Student Affinity Network — corporate.myunidays.com', 'UNiDAYS. Free Student Discounts, раздел часто задаваемых вопросов — myunidays.com', 'ProductMint. The UNiDAYS Business Model: How Does UNiDAYS Make Money?', 'Kapital.kz и Kazinform по данным Бюро национальной статистики АСПиР РК: число вузов и студентов на начало 2024/2025 учебного года', 'Условия партнёров — по договорённостям команды, декабрь 2026'];
  src.forEach((t, i) => { const y = 1.6 + i * 0.95;
    T(s, String(i + 1).padStart(2, '0'), { x: 0.6, y, w: 0.8, h: 0.4, fontFace: M, fontSize: 14, color: C.cor });
    T(s, t, { x: 1.4, y, w: 10.5, h: 0.8, fontSize: 15 }); });
}
p.writeFile({ fileName: OUT }).then(f => console.log('ok', f));
