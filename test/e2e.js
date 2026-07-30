const puppeteer = require('puppeteer');
const path = require('path').resolve(__dirname, '..', 'index.html');
const URL = 'file://' + path;
let failures = 0;
const ok = (c, m) => { console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) failures++; };

const fs = require('fs');
const SHOTS = require('path').resolve(__dirname, 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 1100 });
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.googleapis/.test(m.text()) && !/status of 403/.test(m.text())) errs.push('console: ' + m.text()); });

  console.log('\n== load ==');
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));
  ok(errs.length === 0, 'no JS errors on load' + (errs.length ? ' -> ' + errs[0] : ''));
  ok((await page.$$('.nav .tab')).length === 5, '5 nav tabs render');
  ok((await page.$$('.pick')).length >= 8, 'drill options render');
  await page.screenshot({ path: SHOTS + '/drill-paper.png' });

  console.log('\n== theme ==');
  await page.click('#theme');
  await new Promise(r => setTimeout(r, 250));
  const th = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  ok(th === 'console', 'theme toggles to console');
  await page.screenshot({ path: SHOTS + '/drill-console.png' });

  console.log('\n== card drill ==');
  await page.evaluate(() => [...document.querySelectorAll('.pick')].find(b => b.textContent.includes('Mixed drill')).click());
  await new Promise(r => setTimeout(r, 400));
  ok(await page.$('.ring') !== null, 'chronograph ring renders');
  ok(await page.$('.card .qtext') !== null, 'question renders');
  await page.screenshot({ path: SHOTS + '/card.png' });

  // answer whatever the card is
  const kind = await page.evaluate(() => {
    if (document.querySelector('.card input[type=radio]')) return 'mc';
    if (document.querySelector('.card textarea')) return 'self';
    return 'text';
  });
  if (kind === 'mc') await page.click('.card input[type=radio]');
  else if (kind === 'self') await page.type('.card textarea', 'test decomposition');
  else await page.type('.card input[type=text]', '123');
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent === 'Check answer').click());
  await new Promise(r => setTimeout(r, 350));
  ok(await page.$('.verdict') !== null, 'verdict shows after checking (' + kind + ')');
  ok(await page.$('.work') !== null, 'worked solution shows');
  ok(await page.$('.tag') !== null, 'technique tag shows');
  await page.screenshot({ path: SHOTS + '/solution.png' });

  const stored = await page.evaluate(() => {
    const raw = localStorage.getItem('drill-trainer-v1');
    if (!raw) return null;
    const p = JSON.parse(raw);
    return { items: Object.keys(p.items).length, days: Object.keys(p.days).length };
  });
  ok(stored && stored.items === 1, 'answer written to localStorage (' + JSON.stringify(stored) + ')');

  console.log('\n== answer several more ==');
  for (let i = 0; i < 6; i++) {
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.textContent === 'Next card'); if (b) b.click(); });
    await new Promise(r => setTimeout(r, 220));
    const k = await page.evaluate(() => {
      if (document.querySelector('.card input[type=radio]')) return 'mc';
      if (document.querySelector('.card textarea')) return 'self';
      return 'text';
    });
    if (k === 'mc') await page.click('.card input[type=radio]');
    else if (k === 'self') await page.type('.card textarea', 'x');
    else await page.type('.card input[type=text]', '1');
    await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.textContent === 'Check answer'); if (b) b.click(); });
    await new Promise(r => setTimeout(r, 220));
  }
  const n2 = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('drill-trainer-v1')).items).length);
  ok(n2 === 7, '7 cards recorded, got ' + n2);

  console.log('\n== progress view ==');
  await page.evaluate(() => [...document.querySelectorAll('.tab')].find(t => t.textContent.includes('Progress')).click());
  await new Promise(r => setTimeout(r, 400));
  ok((await page.$$('.donut')).length === 6, '6 category donuts render');
  ok((await page.$$('.heat .cell')).length === 84, '84 heatmap cells render');
  ok(await page.$('.score .big') !== null, 'overall score renders');
  await page.screenshot({ path: SHOTS + '/progress.png', fullPage: true });

  console.log('\n== PERSISTENCE ACROSS RELOAD ==');
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));
  const after = await page.evaluate(() => {
    const raw = localStorage.getItem('drill-trainer-v1');
    return raw ? Object.keys(JSON.parse(raw).items).length : 0;
  });
  ok(after === 7, 'progress survives reload: ' + after + ' cards still recorded');
  const themeAfter = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  ok(themeAfter === 'console', 'theme preference survives reload');
  await page.evaluate(() => [...document.querySelectorAll('.tab')].find(t => t.textContent.includes('Progress')).click());
  await new Promise(r => setTimeout(r, 300));
  const graded = await page.evaluate(() => document.querySelector('.score .cap').textContent);
  ok(/\d+ answers graded/.test(graded), 'progress reads back after reload: "' + graded.slice(0, 60) + '"');

  console.log('\n== review + techniques + exam ==');
  await page.evaluate(() => [...document.querySelectorAll('.tab')].find(t => t.textContent.includes('Review')).click());
  await new Promise(r => setTimeout(r, 300));
  ok((await page.$$('.box')).length === 5, '5 Leitner boxes render');
  await page.evaluate(() => [...document.querySelectorAll('.tab')].find(t => t.textContent.includes('Techniques')).click());
  await new Promise(r => setTimeout(r, 300));
  const tcards = (await page.$$('.card')).length;
  ok(tcards === 55, 'technique library renders 55 cards, got ' + tcards);
  await page.evaluate(() => [...document.querySelectorAll('.tab')].find(t => t.textContent.includes('Exam')).click());
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => [...document.querySelectorAll('.pick')].find(b => b.textContent.includes('Quantitative sprint')).click());
  await new Promise(r => setTimeout(r, 900));
  ok((await page.$$('#view .card')).length === 10, 'exam renders 10 questions');
  const c1 = await page.evaluate(() => document.querySelector('.clock').textContent);
  await new Promise(r => setTimeout(r, 2200));
  const c2 = await page.evaluate(() => document.querySelector('.clock').textContent);
  ok(c1 !== c2, 'exam clock counts down (' + c1 + ' -> ' + c2 + ')');
  await page.screenshot({ path: SHOTS + '/exam.png' });
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent === 'Finish and mark').click());
  await new Promise(r => setTimeout(r, 500));
  ok(await page.$('.score .big') !== null, 'exam marks and scores');

  console.log('\n== mobile ==');
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));
  const oflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  ok(oflow, 'no horizontal overflow at 390px');
  await page.screenshot({ path: SHOTS + '/mobile.png' });

  console.log('\n== private-browsing fallback ==');
  const p2 = await browser.newPage();
  await p2.evaluateOnNewDocument(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('blocked', 'SecurityError'); }
    });
  });
  const e2 = [];
  p2.on('pageerror', e => e2.push(e.message));
  await p2.goto(URL, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 400));
  ok(e2.length === 0, 'app does not crash when storage is blocked' + (e2.length ? ' -> ' + e2[0] : ''));
  ok(await p2.$('.banner') !== null, 'warning banner shown when storage blocked');
  ok((await p2.$$('.pick')).length >= 8, 'app still usable without storage');

  console.log('\n== final errors ==');
  ok(errs.length === 0, 'no console errors across whole run' + (errs.length ? ' -> ' + errs.slice(0, 2).join(' | ') : ''));

  await browser.close();
  console.log('\n' + (failures ? 'FAILURES: ' + failures : 'ALL TESTS PASSED'));
  process.exit(failures ? 1 : 0);
})();
