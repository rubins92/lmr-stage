/* Режим комментариев (как в скилле mockup), общий для всех, кто открыл ссылку.
   Shift+клик = пин с комментарием · клик по пину = правка, галочка «Учтено», пусто = удалить
   Shift+S или S = скопировать новые · «Я закончил(а)» = остальные видят плашку
   Раунды: номер в <html data-round="N">. Новый раунд: учтённые пины прошлых раундов прячутся,
   неучтённые переезжают с пометкой «из раунда N». */
(function () {
  var API = 'https://notes.lizaost.com/notes', PAGE = location.pathname.replace(/index\.html$/, '') || '/';
  var ROUND = +document.documentElement.dataset.round || 1;
  var KEY = 'lf-notes-v3:' + PAGE, SENT = 'lf-notes-sent:' + PAGE, SEEN = 'lf-notes-seen:' + PAGE;
  var all = [], sent = {}, seen = {}, me = '', showPast = false;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  try { all = JSON.parse(ls(KEY) || '[]'); sent = JSON.parse(ls(SENT) || '{}'); seen = JSON.parse(ls(SEEN) || '{}'); } catch (e) {}
  me = ls('lf-author') || '';
  function save() { ls(KEY, JSON.stringify(all)); ls(SENT, JSON.stringify(sent)); ls(SEEN, JSON.stringify(seen)); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function notes() { return all.filter(function (n) { return n.kind !== 'done'; }); }
  function rnd(n) { return +n.round || 1; }
  function api(method, id, body) {
    return fetch(API + '?page=' + encodeURIComponent(PAGE) + (id ? '&id=' + encodeURIComponent(id) : ''), { method: method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  var offline = false;
  function pull() {
    if (pop.classList.contains('on')) return;
    api('GET').then(function (list) { offline = false; all = list.sort(function (a, b) { return (a.created || 0) - (b.created || 0); }); save(); paint(); })
      .catch(function () { if (!offline) { offline = true; flash('Нет связи с общими комментариями · пока сохраняю у вас'); } });
  }
  var NAMES = { top: 'Шапка', price: 'Цена', support: 'Поддержка', foot: 'Подвал', toc: 'Меню этапов', faq: 'Вопросы', products: 'Продукты' };

  var css = document.createElement('style');
  css.textContent = [
    '.nt-pin{position:absolute;z-index:60;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;background:#D87891;color:#fff;font:700 12px/24px system-ui;text-align:center;cursor:pointer;box-shadow:0 0 0 3px rgba(255,255,255,.85),0 4px 14px rgba(0,0,0,.45)}',
    '.nt-pin.sent{opacity:.55}.nt-pin.ok{background:#2FB56C;opacity:.6}.nt-pin.carry{box-shadow:0 0 0 3px #fff,0 0 0 5px #D87891,0 4px 14px rgba(0,0,0,.45)}',
    '.nt-pin b{position:absolute;left:26px;top:2px;padding:2px 7px;border-radius:9px;background:rgba(15,14,21,.88);color:#fff;font:600 11px/16px system-ui;white-space:nowrap;opacity:0;transition:opacity .15s;pointer-events:none}.nt-pin:hover b{opacity:1}',
    '.nt-pop{position:fixed;inset:0;z-index:70;display:none;place-items:center}.nt-pop.on{display:grid}',
    '.nt-pop form{background:#f6f1e7;color:#1a1a1a;padding:18px 22px 16px;border-radius:6px;width:min(92vw,560px);display:grid;gap:10px;box-shadow:0 30px 80px rgba(0,0,0,.6);cursor:move}',
    '.nt-pop small{font:italic 700 16px/1.3 Georgia,serif;color:#c8102e;white-space:pre-wrap}',
    '.nt-pop textarea{min-height:140px;background:transparent;color:#1a1a1a;border:0;border-bottom:1px solid #c9c2b4;outline:0;padding:6px 0;font:16px/1.45 system-ui;resize:vertical;cursor:text}',
    '.nt-pop .row{display:flex;justify-content:flex-end;align-items:center;gap:12px}.nt-me{flex:1;min-width:0;background:transparent;border:0;border-bottom:1px dashed #c9c2b4;outline:0;font:14px system-ui;color:#6b6455;padding:4px 0;cursor:text}',
    '.nt-ok{display:none;align-items:center;gap:6px;font:600 14px system-ui;color:#1F7A47;cursor:pointer;white-space:nowrap}.nt-ok.on{display:inline-flex}.nt-ok input{width:16px;height:16px;accent-color:#2FB56C;cursor:pointer}',
    '.nt-pop button{padding:7px 18px;border:0;border-radius:999px;background:#1a1a1a;color:#f6f1e7;font-size:14px;cursor:pointer}',
    '.nt-dock{position:fixed;left:14px;bottom:14px;z-index:65;display:none;gap:8px;align-items:center}.nt-dock.on{display:flex}',
    '.nt-dock button{height:36px;min-width:36px;padding:0 14px;border:0;border-radius:18px;cursor:pointer;color:#fff;font:700 13px/36px system-ui;background:#D87891;box-shadow:0 6px 18px rgba(0,0,0,.4);white-space:nowrap}',
    '.nt-dock .nt-done{background:#2FB56C}.nt-dock .nt-past{background:#2c2c34;color:#d6d6de;font-weight:600}.nt-dock .nt-past.on{background:#f6f1e7;color:#1a1a1a}.nt-dock [hidden]{display:none}',
    '.nt-ban span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nt-ban{max-width:calc(100vw - 28px);box-sizing:border-box;position:fixed;left:50%;top:14px;z-index:66;translate:-50% 0;display:none;align-items:center;gap:12px;padding:10px 12px 10px 18px;border-radius:999px;background:#f6f1e7;color:#1a1a1a;font:500 14px/1.2 system-ui;box-shadow:0 14px 40px rgba(0,0,0,.45)}.nt-ban.on{display:flex}',
    '.nt-ban button{border:0;border-radius:999px;padding:7px 14px;background:#1a1a1a;color:#f6f1e7;font:600 13px system-ui;cursor:pointer}.nt-ban .x{background:transparent;color:#6b6455;padding:4px 8px;font-size:16px}',
    '.nt-hint{position:fixed;left:50%;bottom:20px;z-index:66;translate:-50% 0;padding:10px 16px;border-radius:999px;background:#1a1a1a;color:#f6f1e7;font:500 14px/1.2 system-ui;opacity:0;transition:opacity .3s;pointer-events:none}.nt-hint.on{opacity:1}'
  ].join('\n');
  document.head.appendChild(css);

  var pop = document.createElement('div'); pop.className = 'nt-pop';
  pop.innerHTML = '<form><small></small><textarea placeholder="Что поправить в этом месте?"></textarea><div class="row"><input class="nt-me" placeholder="Ваше имя" maxlength="40"><label class="nt-ok"><input type="checkbox">Учтено</label><button>Сохранить</button></div></form>';
  document.body.appendChild(pop);
  var form = pop.querySelector('form'), head = pop.querySelector('small'), ta = pop.querySelector('textarea'), meIn = pop.querySelector('.nt-me'), okL = pop.querySelector('.nt-ok'), okIn = okL.querySelector('input');
  var dock = document.createElement('div'); dock.className = 'nt-dock';
  dock.innerHTML = '<button type="button" class="nt-s" title="Скопировать новые комментарии (Shift+S); все — Alt+Shift+S">S</button><button type="button" class="nt-done" title="Отметить, что вы закончили этот раунд">✓ Я закончил(а)</button><button type="button" class="nt-past" hidden></button>';
  document.body.appendChild(dock);
  var bS = dock.querySelector('.nt-s'), bDone = dock.querySelector('.nt-done'), bPast = dock.querySelector('.nt-past');
  var ban = document.createElement('div'); ban.className = 'nt-ban'; document.body.appendChild(ban);
  var hint = document.createElement('div'); hint.className = 'nt-hint'; document.body.appendChild(hint);
  function flash(t) { hint.textContent = t; hint.classList.add('on'); clearTimeout(flash.t); flash.t = setTimeout(function () { hint.classList.remove('on'); }, 2800); }

  function one(t) { return (t || '').replace(/\s+/g, ' ').trim(); }
  function hhmm(ts) { var d = new Date(ts); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function blockOf(el) {
    var s = el.closest('section[id], header, nav.toc, footer');
    if (!s) return { id: 'page', name: 'Страница' };
    var id = s.id || (s.matches('nav.toc') ? 'toc' : s.tagName === 'FOOTER' ? 'foot' : 'top');
    return { id: id, name: s.dataset.name || NAMES[id] || id, el: s };
  }
  function labelOf(el) {
    var f = el.closest('figure[aria-label]'); if (f) return 'анимация: ' + f.getAttribute('aria-label');
    var t = el.closest('h1, h2, h3, p, li, a, button, .pill, .tile, .kicker, .sl, .chat__chip, .msg, .opt, .row, .f, .lr');
    var txt = t ? one(t.innerText || t.textContent) : '';
    return txt ? txt.slice(0, 120) : '';
  }
  /* что видно в этом раунде: всё текущего раунда + неучтённое из прошлых; прошлое учтённое — по кнопке */
  function visible(n) { return rnd(n) >= ROUND || !n.resolved || showPast; }
  function numOf(n) { return notes().indexOf(n) + 1; }

  var edit = null, draft = null;
  function open(n, d) {
    edit = n; draft = d; var x = n || d;
    head.textContent = (n ? numOf(n) + '. ' : '') + x.block + (x.label ? ' · «' + x.label + '»' : '') +
      (n ? '\n— ' + (n.author || 'Без имени') + (rnd(n) < ROUND ? ' · из раунда ' + rnd(n) : '') + (n.resolved ? ' · учтено' + (n.resolvedBy ? ' (' + n.resolvedBy + ')' : '') : '') : '');
    meIn.value = me; ta.value = n ? n.t : '';
    okL.classList.toggle('on', !!n); okIn.checked = !!(n && n.resolved);
    form.style.translate = ''; pop.classList.add('on'); setTimeout(function () { ta.focus(); }, 0);
  }
  form.onsubmit = function (e) {
    e.preventDefault(); var t = ta.value.trim();
    var who = meIn.value.trim(); if (who && who !== me) { me = who; ls('lf-author', me); }
    var fail = function () { flash('Не сохранилось в общие · осталось только у вас'); };
    if (edit) {
      if (t) {
        var was = !!edit.resolved; edit.t = t; edit.resolved = okIn.checked;
        if (edit.resolved && !was) edit.resolvedBy = me || 'Без имени';
        if (!edit.resolved) edit.resolvedBy = '';
        delete sent[edit.id]; api('PUT', edit.id, edit).catch(fail);
      } else { all.splice(all.indexOf(edit), 1); api('DELETE', edit.id).catch(fail); }
    } else if (t) {
      draft.t = t; draft.id = uid(); draft.kind = 'note'; draft.round = ROUND; draft.author = me || 'Без имени'; draft.created = Date.now();
      all.push(draft); api('PUT', draft.id, draft).catch(fail);
    }
    pop.classList.remove('on'); save(); paint();
  };
  ta.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
    if (e.key === 'Escape') pop.classList.remove('on');
  });
  var moved = false;
  form.addEventListener('mousedown', function (e) {
    moved = false; if (e.target.closest('textarea, button, input, label')) return; e.preventDefault();
    var sx = e.clientX, sy = e.clientY, base = (form.style.translate || '0px 0px').split(' ').map(parseFloat);
    function mv(ev) { moved = true; form.style.translate = (base[0] + ev.clientX - sx) + 'px ' + ((base[1] || 0) + ev.clientY - sy) + 'px'; }
    addEventListener('mousemove', mv); addEventListener('mouseup', function () { removeEventListener('mousemove', mv); }, { once: true });
  });
  pop.addEventListener('click', function (e) { if (e.target === pop && !moved) form.requestSubmit(); moved = false; });

  /* пин привязан к блоку: доля ширины и отступ от верха блока, поэтому не съезжает при ресайзе */
  function place(n) {
    var s = n.bid === 'page' ? document.body : (n.bid === 'top' ? document.getElementById('top') : n.bid === 'toc' ? document.querySelector('nav.toc') : n.bid === 'foot' ? document.querySelector('footer') : document.getElementById(n.bid));
    if (!s) return null; var r = s.getBoundingClientRect();
    return { x: r.left + scrollX + n.fx * r.width, y: r.top + scrollY + n.dy };
  }
  function paint() {
    [].forEach.call(document.querySelectorAll('.nt-pin'), function (p) { p.remove(); });
    var list = notes(), hidden = 0;
    list.forEach(function (n, k) {
      if (!visible(n)) { hidden++; return; }
      var pt = place(n); if (!pt) return;
      var carry = rnd(n) < ROUND && !n.resolved;
      var d = document.createElement('div');
      d.className = 'nt-pin' + (n.resolved ? ' ok' : sent[n.id] ? ' sent' : '') + (carry ? ' carry' : '');
      d.textContent = n.resolved ? '✓' : k + 1;
      d.title = (n.author ? n.author + ': ' : '') + n.t;
      var tag = document.createElement('b');
      tag.textContent = (n.author || 'Без имени') + (carry ? ' · из раунда ' + rnd(n) : '') + (n.resolved ? ' · учтено' : '');
      d.appendChild(tag);
      d.style.left = pt.x + 'px'; d.style.top = pt.y + 'px';
      d.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); open(n); });
      document.body.appendChild(d);
    });
    var pastResolved = list.filter(function (n) { return rnd(n) < ROUND && n.resolved; }).length;
    bPast.hidden = !pastResolved; bPast.classList.toggle('on', showPast);
    bPast.textContent = showPast ? 'Скрыть прошлые раунды' : 'Прошлые раунды · ' + pastResolved;
    dock.classList.toggle('on', list.length > 0 || !!me);
    banner();
  }
  addEventListener('resize', paint); addEventListener('load', paint);

  document.addEventListener('click', function (e) {
    if (!e.shiftKey || e.target.closest('.nt-pop, .nt-pin, .nt-dock, .nt-ban')) return;
    e.preventDefault(); e.stopPropagation();
    var b = blockOf(e.target), r = (b.el || document.body).getBoundingClientRect();
    open(null, { bid: b.id, block: b.name, label: labelOf(e.target), fx: (e.clientX - r.left) / r.width, dy: e.clientY - r.top, t: '' });
  }, true);

  function line(n) { return '- ' + numOf(n) + '. [' + n.block + (n.label ? ' · «' + n.label + '»' : '') + ']' + (n.author ? ' (' + n.author + ')' : '') + (rnd(n) < ROUND ? ' [из раунда ' + rnd(n) + ']' : '') + ' → ' + one(n.t); }
  function toClip(txt, cb) {
    function legacy() { var t = document.createElement('textarea'); t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); cb(ok); }
    navigator.clipboard ? navigator.clipboard.writeText(txt).then(function () { cb(true); }, legacy) : legacy();
  }
  function header() { return ['## Комментарии · ' + document.title + ' · раунд ' + ROUND, 'страница: ' + location.href.split('#')[0], '']; }
  /* S: открытые (неучтённые) комментарии этого раунда и перенесённые, которые ещё не копировали; Alt — все открытые */
  function copy(allOpen) {
    var list = notes().filter(function (n) { return !n.resolved && visible(n) && (allOpen || !sent[n.id]); });
    if (!list.length) { flash(notes().length ? 'Новых комментариев нет · Alt+Shift+S скопирует все открытые' : 'Комментариев пока нет · Shift+клик по месту'); return; }
    toClip(header().concat(list.map(line)).join('\n'), function (ok) {
      if (ok) { list.forEach(function (n) { sent[n.id] = 1; }); save(); paint(); }
      flash(ok ? '✓ Скопировано: ' + list.length : '✗ Не скопировалось');
    });
  }
  bS.addEventListener('click', function (e) { copy(e.altKey); });
  addEventListener('keydown', function (e) {
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
    if (e.code === 'KeyS' && e.shiftKey) { e.preventDefault(); copy(e.altKey); }
  });
  bPast.addEventListener('click', function () { showPast = !showPast; paint(); });

  /* «Я закончил(а)»: одна отметка на автора и раунд, у остальных — плашка сверху */
  function mine() { return notes().filter(function (n) { return n.author === me && rnd(n) === ROUND; }); }
  bDone.addEventListener('click', function () {
    if (!me) { var v = (prompt('Как вас подписать?') || '').trim(); if (!v) return; me = v; ls('lf-author', me); }
    var id = 'done-' + me.toLowerCase().replace(/[^a-zа-яё0-9]+/gi, '-') + '-r' + ROUND;
    var ev = { kind: 'done', id: id, author: me, round: ROUND, count: mine().length, created: Date.now(), block: '', t: '' };
    all = all.filter(function (n) { return n.id !== id; }); all.push(ev); save();
    api('PUT', id, ev).then(function () { flash('✓ Отметили, что вы закончили · ' + ev.count + ' ' + plural(ev.count)); pull(); }, function () { flash('✗ Не отправилось, попробуйте ещё раз'); });
  });
  function plural(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'комментарий' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'комментария' : 'комментариев'; }
  function banner() {
    var evs = all.filter(function (n) { return n.kind === 'done' && rnd(n) === ROUND && n.author !== me && !seen[n.id + ':' + n.updated]; });
    var ev = evs.sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); })[0];
    if (!ev) { ban.classList.remove('on'); return; }
    ban.innerHTML = '';
    var s = document.createElement('span'); s.textContent = ev.author + ' закончил(а) · ' + ev.count + ' ' + plural(ev.count) + ' · ' + hhmm(ev.updated || ev.created);
    var c = document.createElement('button'); c.type = 'button'; c.textContent = 'Скопировать';
    c.onclick = function () {
      var list = notes().filter(function (n) { return n.author === ev.author && rnd(n) === ROUND && !n.resolved; });
      toClip(header().concat(list.map(line)).join('\n'), function (ok) { flash(ok ? '✓ Скопировано: ' + list.length : '✗ Не скопировалось'); });
    };
    var x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '×'; x.title = 'Скрыть';
    x.onclick = function () { seen[ev.id + ':' + ev.updated] = 1; save(); banner(); };
    ban.appendChild(s); ban.appendChild(c); ban.appendChild(x); ban.classList.add('on');
  }

  paint(); pull();
  setInterval(function () { if (!document.hidden) pull(); }, 20000);
  addEventListener('focus', pull);
})();
