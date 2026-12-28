// Перед выкладкой открывает главную на всех размерах экрана (данные выдуманные, сервер не трогается) и не выпускает,
// если экран мигает при переключении вкладок, завис, перерисовывается по кругу, падает с ошибкой, меню не переключается или есть прокрутка вбок. Без ИИ.
// node .github/scripts/screens.js [index.html] [размер,размер]
const { chromium } = require('playwright'), path = require('path');
const html = path.resolve(process.argv[2] || path.join(__dirname, '../../index.html'));
// tg — Telegram на весь экран, web — браузер
const SIZES = ['tg 375x600', 'tg 375x667', 'tg 390x740', 'tg 390x844', 'tg 393x659', 'tg 430x740', 'tg 430x932',
  'web 375x548', 'web 390x664', 'web 390x700', 'web 430x740',
  'web 744x1133', 'web 1133x744', 'web 820x1180', 'web 1180x820', 'web 1366x1024', 'web 1440x790', 'web 1470x956'];
const BLINK = ['tg 390x844', 'tg 375x667', 'web 390x664'];
const ROLES = ['руководитель', 'менеджер'];
const MENU = ['tasks', 'day', 'feed', 'me', 'day', 'eywa', 'day'];
const wait = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('ЗАВИС')), ms))]);

async function one(b, size, role) {
  const [mode, wh] = size.split(' '), [w, h] = wh.split('x').map(Number), tg = mode === 'tg', phone = w < 700;
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1400, isMobile: phone }), p = await c.newPage(), bad = [], errs = [];
  p.on('pageerror', e => errs.push(e.message));
  try {
    await p.addInitScript(([tg, h, out]) => {
      if (!tg && !out) localStorage.setItem('nv:t', 'x');   // вход в браузере — по пропуску на телефоне
      sessionStorage.setItem('nv:intro', '1'); localStorage.setItem('nv:th', 'air'); localStorage.setItem('nv:theme', 'air');
      const hd = { get: (t, k) => k in t ? t[k] : () => {} }, n = () => new Proxy({}, hd), top = h > 700 ? 47 : 20, bot = h > 700 ? 34 : 0;
      if (tg) document.addEventListener('DOMContentLoaded', () => { const s = document.documentElement.style; for (const [k, v] of [['safe-area-inset-top', top], ['content-safe-area-inset-top', 46], ['safe-area-inset-bottom', bot], ['viewport-stable-height', h], ['viewport-height', h]]) s.setProperty('--tg-' + k, v + 'px'); });
      window.Telegram = { WebApp: new Proxy({ initData: tg ? 'q' : '', initDataUnsafe: tg ? { user: { id: 1 } } : {}, platform: tg ? 'ios' : 'unknown', version: '8.0', themeParams: {}, BackButton: n(), MainButton: n(), HapticFeedback: n(), isFullscreen: tg,
        safeAreaInset: { top: tg ? top : 0, bottom: tg ? bot : 0, left: 0, right: 0 }, contentSafeAreaInset: { top: tg ? 46 : 0, bottom: 0 }, isVersionAtLeast: () => true, viewportHeight: h, viewportStableHeight: h }, hd) };
    }, [tg, h, role === 'без входа']);
    await p.route(/^https?:/, r => r.abort());
    await p.goto('file://' + html, { waitUntil: 'domcontentloaded', timeout: 15000 }); await p.waitForTimeout(900);
    if (role === 'без входа') {
      await p.waitForTimeout(1500);
      const text = await wait(p.evaluate(() => document.body.innerText.trim()), 8000);
      if (!text) bad.push('экран входа пустой');
      if (errs.length) bad.push('ошибка на странице, ' + errs[0]);
      wait(c.close(), 5000).catch(() => {});
      return bad.map(x => role + ', ' + size + ' — ' + x);
    }
    await wait(p.evaluate(lead => {
      window.SB = { nick: 'test', lead }; window.sbReady = cb => cb && cb(); window.BOARDS = []; window.sbq = (q, cb) => setTimeout(() => cb && cb([]), 5); window.sbw = window.sbq; window.run = () => {};
      for (const f of ['revLoad', 'needTasks', 'needDone']) window[f] = () => {};
      window.REV = null; window.MGT = [];
      const P = n => ({ n, pn: n.toUpperCase(), pN: 1, pD: 0, dn: [], sN: 1, sD: 0 });
      const dash = { date: 'понедельник, 28 декабря', pubs: ['Eliokap Москва', 'Eliokap Дубай', 'Aurique', 'Baw', 'Cardiva', 'Credition', 'Sovavto', 'Priperich', 'Perfectly', 'Index RU', 'Index ENG', 'Tradeshow', 'Dama', 'Aplus', 'AAM'].map(P), done: 1, total: 15,
        team: [{ n: 'Катрин', ok: 1, all: 4 }, { n: 'Диана', ok: 0, all: 6 }, { n: 'Виктория', ok: 0, all: 2 }, { n: 'Алина', ok: 0, all: 3 }], eb: { n: 1, m: 4 }, ebN: 1, teamN: 4 };
      window.NX = { need: [{ k: 'ldn', id: 'a', t: 'Балансы команды — к выплате 10 880', s: 'Виктория 7 470, Катрин 2 511, Алина 1 640, на проверке 50', html: 'x', btns: [{ t: 'Понятно', d: 'ok' }] }], ev: [] };
      window.TODAY = { at: '11:14', name: 'Тест', dash, md: lead ? undefined : dash };
      window.DD = 0; const dd = window.dashDraw; window.dashDraw = function () { window.DD++; return dd.apply(this, arguments); };
      window.VIEW = 'day'; setTimeout(() => go('day'), 30);
    }, role === 'руководитель' ? 1 : 0), 8000);
    await p.waitForTimeout(2200);
    const before = await wait(p.evaluate(() => window.DD), 8000);
    await p.waitForTimeout(1500);
    const st = await wait(p.evaluate(() => ({ dd: window.DD, side: document.scrollingElement.scrollWidth - innerWidth })), 8000);
    if (st.dd - before > 3 || st.dd > 25) bad.push('главная перерисовывается по кругу (' + st.dd + ' раз)');
    if (st.side > 1) bad.push('прокрутка вбок ' + st.side + ' px');
    for (const v of MENU) {
      const at = await wait(p.evaluate(v => {
        const L = [...document.querySelectorAll(v === 'me' ? '#bme,[data-v="me"]' : '[data-v="' + v + '"]')];
        for (const x of L) { const r = x.getBoundingClientRect(); if (!r.width || !r.height) continue; const cx = r.left + r.width / 2, cy = r.top + r.height / 2, top = document.elementFromPoint(cx, cy); if (top && (top === x || x.contains(top))) return [cx, cy]; }
        return L.length ? 'закрыта' : 'нет';
      }, v), 8000);
      if (at === 'нет') { if (phone) bad.push('в меню нет кнопки ' + v); continue; }
      if (at === 'закрыта') { if (phone) bad.push('кнопка меню ' + v + ' не нажимается, её что-то закрывает'); continue; }
      await wait(p.mouse.click(at[0], at[1]), 8000); await p.waitForTimeout(350);
      const now = await wait(p.evaluate(() => VIEW), 8000);
      if (now !== v) { bad.push('меню не переключило на ' + v); break; }
    }
    /* кадр переключения (руководитель 28.12.2026): пока раздел проявляется, он прозрачный, и слои могут встать иначе — сравниваем обычный кадр с таким же в этот момент */
    if (BLINK.includes(size)) for (const th of ['soft', 'air']) {
      await wait(p.evaluate(th => { window.thResolve = () => {}; TH = th; thApply(); go('day'); }, th), 8000); await p.waitForTimeout(900);
      const st9 = await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' }); await p.waitForTimeout(250);
      const A = (await p.screenshot()).toString('base64');
      await p.evaluate(() => { document.getElementById('tk').style.opacity = '0.999'; }); await p.waitForTimeout(250);
      const B = (await p.screenshot()).toString('base64');
      await p.evaluate(() => { document.getElementById('tk').style.opacity = ''; }); await st9.evaluate(x => x.remove());
      const n = await wait(p.evaluate(async L => { const D = await Promise.all(L.map(async u => { const i = new Image(); i.src = 'data:image/png;base64,' + u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; }));
        let n = 0; for (let i = 0; i < D[0].length; i += 4) if (Math.abs(D[0][i] - D[1][i]) + Math.abs(D[0][i + 1] - D[1][i + 1]) + Math.abs(D[0][i + 2] - D[1][i + 2]) > 12) n++; return n; }, [A, B]), 15000);
      if (n > 300) bad.push('мигание при переключении вкладок, тема ' + th + ', точек ' + n);
    }
    if (errs.length) bad.push('ошибка на странице, ' + errs[0]);
  } catch (e) { bad.push(/ЗАВИС|Timeout/.test(e.message) ? 'экран завис' : e.message.split('\n')[0]); }
  wait(c.close(), 5000).catch(() => {});
  return bad.map(x => role + ', ' + size + ' — ' + x);
}

(async () => {
  const sizes = process.argv[3] ? process.argv[3].split(',') : SIZES, jobs = [];
  for (const s of sizes) for (const r of ROLES) jobs.push([s, r]);
  for (const s of sizes) if (s === 'web 390x664' || s === 'web 1440x790') jobs.push([s, 'без входа']);
  const bad = [];
  for (let i = 0; i < jobs.length; i += 3) {
    const b = await chromium.launch();   // свой браузер на каждую тройку, зависшая страница не держит остальные
    (await Promise.all(jobs.slice(i, i + 3).map(j => one(b, j[0], j[1])))).forEach(x => bad.push(...x));
    await wait(b.close(), 5000).catch(() => {});
  }
  console.log('Проверено экранов ' + jobs.length + ', поломок ' + bad.length);
  for (const x of bad) console.log('✗ ' + x);
  process.exit(bad.length ? 1 : 0);
})();
