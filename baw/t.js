/* Статистика демо BAW для руководителя (22.12.2026): кто открыл, с чего, что смотрел и нажимал — Эйве, она присылает руководителю.
   Свои визиты не считаем: один раз открыть сайт с ?me=1 на своём телефоне и компьютере. Роботы и проверки не считаются. */
(function () {
  var go = function () {
  try {
    var U = 'https://script.google.com/macros/s/AKfycbwNdmm_m1GDOMexQ_gjI70Z6ZsqdmpNyc0CtMMKkzHzwWt12B4IijpwE2_zyGM3RL68/exec?api=bawev';
    var LS = window.localStorage, SS = window.sessionStorage, q = location.search;
    /* отметка «это я» — и в памяти, и в cookie: иконка на экране «Домой» на iPhone получает cookie браузера, а память у неё своя */
    if (/[?&]me=1/.test(q)) { try { LS.setItem('baw_me', '1'); } catch (e) {} document.cookie = 'baw_me=1; path=/; max-age=63072000; SameSite=Lax; Secure'; }
    if (/[?&]me=0/.test(q)) { try { LS.removeItem('baw_me'); } catch (e) {} document.cookie = 'baw_me=; path=/; max-age=0'; }
    if (/(^|; )baw_me=1/.test(document.cookie)) return;
    try { if (LS.getItem('baw_me') === '1') return; } catch (e) {}
    if (navigator.webdriver || /HeadlessChrome|bot|crawl|spider|TelegramBot|facebookexternalhit/i.test(navigator.userAgent)) return;
    var rnd = function () { return Math.random().toString(36).slice(2, 10); };
    var vid = ''; try { vid = LS.getItem('baw_vid') || ''; if (!vid) { vid = rnd() + rnd(); LS.setItem('baw_vid', vid); } } catch (e) { vid = 'x' + rnd(); }
    var sid = ''; try { sid = SS.getItem('baw_sid') || ''; if (!sid) { sid = rnd(); SS.setItem('baw_sid', sid); } } catch (e) { sid = rnd(); }
    var page = /presentation/.test(location.pathname) ? 'презентация' : /desktop|desk\./.test(location.pathname) ? 'сайт на компьютере' : 'приложение';
    var Q = [], sent = 0, lid = rnd(), secs = 0, pinged = 0;
    var seen = function () { if (document.visibilityState === 'hidden') return false; if (!pv) return true; return pv.classList.contains('on'); };
    /* личное не отправляем (24.12.2026): телефоны и почта скрыты, из полей — только «заполнено», имя из ссылки-приглашения убрано */
    var hide = function (v) { return String(v || '').replace(/\+?\d(?:[\s().\-–—]*\d){9,}/g, '[номер скрыт]').replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[почта скрыта]'); };
    var noName = function (u) { return String(u || '').replace(/([?&])n=[^&#]*/g, '$1'); };
    var add = function (k, v) { if (k !== 'open') v = hide(v); if (Q.length + sent > 400) return; Q.push({ k: k, v: String(v || '').slice(0, k === 'open' ? 900 : 200), t: Date.now(), p: page }); };
    var flush = function (end, ping) {
      if (!Q.length && !end && !ping) return;
      var body = JSON.stringify({ vid: vid, sid: sid, ev: Q.splice(0), end: end ? 1 : 0, lid: lid, d: secs, page: page });
      if (!ping) sent++; pinged = secs;
      try { if (navigator.sendBeacon && navigator.sendBeacon(U, new Blob([body], { type: 'text/plain' }))) return; } catch (e) {}
      try { fetch(U, { method: 'POST', mode: 'no-cors', keepalive: true, body: body }); } catch (e) {}
    };
    var tg = !!(window.Telegram && Telegram.WebApp && Telegram.WebApp.initData) || /Telegram/i.test(navigator.userAgent);
    var st = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    add('open', JSON.stringify({ ua: navigator.userAgent, sw: screen.width, sh: screen.height, tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || ''), mt: navigator.maxTouchPoints || 0, lang: navigator.language || '', ref: noName(document.referrer), tg: tg ? 1 : 0, home: st ? 1 : 0, q: noName(q).slice(0, 100) }));
    flush();
    var lbl = function (el) {
      for (var i = 0; el && i < 6; i++, el = el.parentElement) {
        if (el.matches && el.matches('button,a,[role=button],[data-t],[data-m],[onclick],label,.pill,.chip,.tab,input[type=range]')) {
          var s = (el.getAttribute('aria-label') || el.getAttribute('title') || el.innerText || el.value || el.getAttribute('alt') || '').replace(/\s+/g, ' ').trim();
          if (!s && el.querySelector) { var im = el.querySelector('img[alt]'); if (im) s = im.getAttribute('alt'); }
          return s.replace(/[×✕↗→←]/g, '').trim().slice(0, 60);
        }
      }
      return '';
    };
    window.bawT = function (k, v) { add(k, v); flush(); };   /* заявка отправлена — сразу */
    var asked = '';
    document.addEventListener('click', function (e) { var s = lbl(e.target); if (s) add('tap', s);
      try { var c = e.target; for (var i = 0; c && i < 4; i++) c = c.parentElement; var f = c && c.querySelector('#cIn');   /* только чат: поля форм не вопрос */
        if (f && f.value && f.value !== asked) { asked = f.value; add('ask', f.value); } } catch (x) {} }, true);
    document.addEventListener('change', function (e) {
      var el = e.target; if (!el || !el.tagName) return;
      if (el.type === 'tel' || /phone|tel|пароль|password/i.test(el.name + el.placeholder)) { add('form', (el.placeholder || el.name || 'телефон') + ' заполнено'); return; }
      if (el.type === 'range') { add('range', (el.getAttribute('aria-label') || 'ползунок') + ' ' + el.value); return; }
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && el.value) add('input', (el.placeholder || el.name || 'поле') + (el.tagName === 'SELECT' ? ' — ' + el.value : ' заполнено'));
    }, true);
    document.addEventListener('keydown', function (e) { var el = e.target; if (e.key === 'Enter' && el && el.id === 'cIn' && el.value && el.value !== asked) { asked = el.value; add('ask', el.value); } }, true);
    /* время на сайте — только пока страницу видно; пока смотрят, раз в 30 с отметка (до часа) */
    setInterval(function () { if (seen()) secs++; }, 1000);
    setInterval(function () { flush(false, secs - pinged >= 30 && secs < 3600); }, 15000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(true); });
    window.addEventListener('pagehide', function () { flush(true); });
  } catch (e) {}
  };
  /* презентация заранее грузится в скрытой рамке — считаем её открытой, только когда показали */
  var pv = null;
  try { if (window !== window.top && window.frameElement) pv = window.frameElement.closest('#pv'); } catch (e) {}
  if (!pv || pv.classList.contains('on')) return go();
  var w = setInterval(function () { if (pv.classList.contains('on')) { clearInterval(w); go(); } }, 500);
})();
