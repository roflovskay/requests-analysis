# SecureBala — презентация защиты и приложение

| Файл | Что это |
|---|---|
| `SecureBala_strategy_v4.pptx` / `.pdf` | **Основная версия.** 29 слайдов: правки команды из `SecureBala_slides_v4_update.md` (новые и разделённые слайды, шапка без «Уровень N»). Сборка: `./build_v4.sh` (`src/build_v4.js`, тексты правок в `src/v4.js` со сверкой) |
| `SecureBala_strategy_game.pptx` / `.pdf` | Предыдущая версия в стиле игры. Презентация 16:9 в стиле игры (направление A): фоны, спрайты и элементы интерфейса из securebala.html. 21 слайд: 19 слайдов v3, разделитель, источники на двух слайдах. Сборка: `./build_game.sh` (`src/build_game.js`) |
| `SecureBala_strategy_v3.pptx` / `.pdf` | Предыдущая версия с теми же текстами (простая вёрстка) |
| `samples/` | Пробные слайды направлений A и B |
| `appendix/SecureBala_appendix.docx` / `.pdf` | Приложение (раздел 3 v3): полные тексты и таблицы v2, A4, 15 страниц |
| `fonts/` | Nunito (OFL), статические начертания. **Установите перед открытием .pptx/.docx**: иначе PowerPoint/Word подставят другой шрифт |

## Откуда тексты
- Слайды: `SecureBala_slides_v3_short.md`. Все строки лежат в `src/v3.js`; сборка останавливается, если строка не найдена в файле v3 дословно.
- Заметки докладчика, данные диаграмм, источники, полный текст приложения: `SecureBala_presentation_v2.md`, разбор в `src/parse.js`.
  Слайд v3 №4 и №5 получили две части выступления v2 к слайду 4; слайд v3 №11 — выступления v2 к слайдам 10 и 11.

## Сборка
```
NODE_PATH=<node_modules с pptxgenjs, react, react-dom, react-icons, sharp> ./build_v3.sh   # .pptx, .pdf, рендер в render/
NODE_PATH=<... + docx> node src/appendix.js                                              # приложение .docx
```
PDF экспортирован LibreOffice в локали ru_RU, чтобы десятичный разделитель на диаграммах был запятой.
