// Раз в сутки нажимает все кнопки «Нужен ты» на выдуманных данных: настоящие дела не трогаются, сервер заменён заглушкой.
// Кнопка «не работает», если на странице ошибка, после нажатия ничего не произошло или карточка убралась и не запомнилась.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const html = path.resolve(__dirname, '../../index.html');
const LEAD = ['ads', 'agw', 'att', 'cp', 'ctl', 'fine', 'folwk', 'hld', 'ldn', 'ltk', 'nlauto', 'rvauto', 'rvspot', 'spam', 'spg', 'stw', 'sty', 'trl', 'trv', 'ver', 'xpf', 'prp', 'ai', 'grt', 'skip', 'cmt'];
const TEAM = ['ask', 'stat', 'hl', 'cmt'];
const run1 = async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true }), p = await c.newPage();
  await p.addInitScript(() => { sessionStorage.setItem('nv:intro', '1'); const h = { get: (t, k) => k in t ? t[k] : () => {} }, n = () => new Proxy({}, h); window.Telegram = { WebApp: new Proxy({ initData: 'q', initDataUnsafe: { user: { id: 1 } }, platform: 'ios', version: '8.0', themeParams: {}, BackButton: n(), MainButton: n(), HapticFeedback: n(), SettingsButton: n(), CloudStorage: n() }, h) }; });
  await p.route(/^https?:/, r => r.abort());
  await p.goto('file://' + html, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1200);
  const res = await p.evaluate(async ({ LEAD, TEAM }) => {
    const S = ms => new Promise(r => setTimeout(r, ms)), bad = [], errs = []; let calls = [], total = 0;
    addEventListener('error', e => errs.push(e.message));
    for (const id of ['intro9', 'fs9']) { const e = document.getElementById(id); if (e) e.remove(); }
    window.TEST = null; window.SB = { nick: 'test', lead: 1 }; window.sbReady = cb => cb && cb(); window.BOARDS = [{ id: 'b1', name: 'Проект', codes: ['P'] }];
    window.sbq = (q, cb) => setTimeout(() => cb && cb([]), 5); window.sbw = window.sbq;
    window.run = (fn, args, ok) => { calls.push(fn); setTimeout(() => ok && ok({ ok: 1, t: 'ok', all: 1, miss: 0, nets: [], per: { col: 'Январь', label: 'с 1 по 31 января' }, name: 'Проект' }), 5); };
    window.openExt9 = () => calls.push('open'); window.open = () => calls.push('open');
    for (const f of ['openLink', 'openTelegramLink']) window.Telegram.WebApp[f] = () => calls.push('open');
    for (const f of ['revLoad', 'needTasks']) window[f] = () => {};
    window.REV = null; window.MGT = []; window.TODAY = { at: '12:00', name: 'Тест', dash: { date: 'суббота, 1 января', pubs: [] } }; window.VIEW = 'day';
    let mk = k => ({ k, id: k === 'ltk' ? 'a|1|2' : k === 'agw' ? 'st' : k + '1', n: k + '1', t: 'Дело ' + k, x: 'Дело ' + k, s: 'строка', w: 'сегодня', p: 'Проект', pn: 'P', code: 'P', c: 'x', u: 'https://example.com', board: 'b1',
      fav: ['Отзывы'], btns: [{ t: 'Понятно', d: 'ok' }], ps: ['P'], html: 'x', tot: 1, top: [], days: [{ d: '2026-01-01', v: 1 }],
      list: [{ n: 'P', p: 'Проект', t: 'пункт', need: 1, ok: 0, vk: 'ok', i: { sum: 1, lk: [] } }], it: [{ x: 'a', t: 'b' }] });
    const dia = j => ({ p: 'Проект ' + j, who: 'Тест', tg: 'test', task: 'Задача', sum: 10, r: j, no: j, lk: [], v: { ok: 1, t: 'видит' } });
    const host = document.createElement('div'); document.body.appendChild(host);
    const closeSheets = () => document.querySelectorAll('.sh9,.cal9').forEach(x => x.remove());
    const showLead = async k => { closeSheets(); window.SB.lead = 1; window.VIEW = 'day'; window.NEEDT = []; window.DLT = []; window.DIA9 = null; window.NDP9 = {}; window.DSH9 = null;
      window.NX = { need: k === 'diag' ? [] : [mk(k)], ev: [] }; window.REV = k === 'diag' ? { ok: [dia(1), dia(2)], eye: [], no: [] } : null; window.RVD9 = {}; localStorage.removeItem('nv:nx'); dashDraw(); await S(20); const el = document.getElementById('dsnd'); if (!el) return null; el._h = ''; el.innerHTML = ''; ntNeed(); return el.querySelector('.nd9'); };
    const showTeam = async k => { closeSheets(); window.SB.lead = 0; window.VIEW = 'day'; window.MGT = []; window.ND9I = 0; window.NX = { need: [mk(k)], ev: [] }; localStorage.removeItem('nv:nx'); host._h = ''; host.innerHTML = ''; mgrNeed(host); await S(20); return host.querySelector('.nd9'); };
    for (const [who, list, show] of [['', LEAD, showLead], ['у команды ', TEAM, showTeam], ['', ['diag'], showLead], ['с выбором ', ['ldn'], async k => { const o = mk; mk = j => Object.assign(o(j), { acts: [['n', 'Не надо'], ['y', 'Заказать']] }); const r = await showLead(k); mk = o; return r; }], ['с причиной ', ['ldn'], async k => { const o = mk; mk = j => Object.assign(o(j), { id: 'week', acts: [['n', 'Не буду'], ['y', 'Сделал']], next: { n: { t: 'Почему не будешь?', s: 'строка', acts: [['skip', 'Не важно'], ['team', 'Сделает команда'], ['later', 'Позже']] } } }); const r = await showLead(k); mk = o; return r; }]]) for (const k of list) {
      let card; errs.length = 0;
      try { card = await show(k); } catch (e) { bad.push(who + k + ' — карточка не рисуется, ' + e.message); continue; }
      if (!card) { bad.push(who + k + ' — карточка не показалась'); continue; }
      const labels = [...card.querySelectorAll('.nd9b span')].map(x => x.textContent.trim());
      for (let i = 0; i < labels.length; i++) {
        const c2 = await show(k), btn = c2 && c2.querySelectorAll('.nd9b span')[i]; if (!btn) continue;
        const name = who + k + ' «' + labels[i] + '»'; calls = []; errs.length = 0; const before = document.body.innerHTML.length, card0 = c2.innerHTML; total++;
        try { btn.click(); } catch (e) { bad.push(name + ' — ' + e.message); continue; }
        await S(120);
        if (errs.length) { bad.push(name + ' — ' + errs[0]); continue; }
        const acted = calls.length || document.body.innerHTML.length !== before || c2.innerHTML !== card0 || !c2.isConnected;
        if (!acted) { bad.push(name + ' — после нажатия ничего не происходит'); continue; }
        if (calls.some(x => /^(needDo|skipDo|spamDo|revDo)$/.test(x)) && !(window.NX.need || []).length && !localStorage.getItem('nv:nx')) bad.push(name + ' — нажатие не запоминается');
      }
    }
    return { bad, total };
  }, { LEAD, TEAM });
  await b.close();
  return res;
};
(async () => {
  let res = await run1();
  if (res.bad.length) { const two = await run1(); res = { total: two.total, bad: res.bad.filter(x => two.bad.includes(x)) }; }   // ложную тревогу не поднимаем
  const NAMES = { ads: 'Реклама', agw: 'Ждёт неделю', att: 'Не получилось', cp: 'Темы', ctl: 'Контроль', fine: 'Сторис — были?', folwk: 'Подписки за неделю', hld: 'Решение', ldn: 'Сводка', ltk: 'Задача — сделано?', nlauto: 'Само дальше', rvauto: 'Проверка алмазов сама', rvspot: 'Выборочная проверка', spam: 'Антиспам', spg: 'Продвижение', stw: 'Статистика', sty: 'Паспорт стиля', trl: 'Идея на пробу', trv: 'Готово — проверь', ver: 'Чистка', xpf: 'Срок доступа', prp: 'Предложения', ai: 'Расход', grt: 'Поздравление', skip: 'Пропуск поста', cmt: 'Сообщение', diag: 'Проверка списком', ask: 'Вопрос команде', stat: 'Скрины статистики', hl: 'Актуальные' };
  res.bad = res.bad.map(x => x.replace(/^(у команды )?([a-z]+)/, (m, t, k) => (t || '') + 'карточка «' + (NAMES[k] || k) + '»'));
  console.log('Нажато кнопок ' + res.total + ', не работает ' + res.bad.length);
  for (const x of res.bad) console.log('::error::' + x.replace(/\n/g, ' '));
  if (!res.total || res.bad.length) process.exit(1);
})().catch(e => { console.log('::error::проверка не запустилась — ' + String(e.message).split('\n')[0]); process.exit(1); });
