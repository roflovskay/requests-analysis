// Render real game screens (stranger quiz, stars toast) at 3x internal resolution, RU and KK.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [,, gameFile, outDir] = process.argv;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 700 } });
  await p.route(/^https?:/, r => r.abort());
  p.on('pageerror', e => console.log('pageerror', e.message));
  await p.goto('file://' + gameFile);
  await p.waitForTimeout(1500);
  for (const lang of ['ru', 'kk']) {
    const shots = await p.evaluate(async (lang) => {
      setLang(lang);
      await document.fonts.ready;
      playing = false; // stop the rAF loop from drawing over us
      const S = 3; cv.width = W * S; cv.height = H * S;
      const frame = (setup) => {
        g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false;
        setup(); draw0(); drawOver();
        return cv.toDataURL();
      };
      const r = {};
      // Stranger quiz, question 2 ("mom asked me to pick you up"), correct answer picked.
      r.quiz = frame(() => {
        st = 'play'; ch = 0; learned = 4; toastT = 0;
        mg = mkQuiz(QZ.stranger); mg.si = 1; mg.ord = [0, 1, 2];
        quizPick(mg, 0); mg.wait = 0; mg.mt = 999;
      });
      // Same question before answering (selection screen).
      r.quiz_open = frame(() => {
        mg = mkQuiz(QZ.stranger); mg.si = 1; mg.ord = [0, 1, 2]; mg.mt = 0; toastT = 0;
      });
      // Level complete toast with 3 stars.
      // Toast alone on a solid ink background (the toast fill is semi-transparent in the game).
      g.setTransform(S, 0, 0, S, 0, 0); g.fillStyle = '#0b0d26'; g.fillRect(0, 0, W, H);
      toastT = 120; lastStars = 3; drawOver(); r.stars = cv.toDataURL();
      return r;
    }, lang);
    for (const [k, v] of Object.entries(shots))
      fs.writeFileSync(path.join(outDir, `${k}_${lang}.png`), Buffer.from(v.split(',')[1], 'base64'));
  }
  await b.close();
  console.log('ok');
})();
