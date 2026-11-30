/* Люмир: мини-сцены интерфейса, живое полотно точек, магия кнопки, тумблер темы */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* ---------- тумблер темы как на lumir.photo: ☀️ / 🌙 ---------- */
  var tbtn = document.getElementById('theme-toggle'), tic = document.getElementById('theme-toggle-icon');
  function setIcon() { if (tic) tic.textContent = root.dataset.theme === 'dark' ? '☀️' : '🌙'; }
  setIcon();
  if (tbtn) tbtn.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('lf-theme', next); } catch (e) {}
    setIcon();
    tbtn.classList.remove('spin'); void tbtn.offsetWidth; tbtn.classList.add('spin');
    paintColor();
  });

  /* ---------- мини-сцены ---------- */
  [].forEach.call(document.querySelectorAll('.scene'), function (sc) {
    var els = [].slice.call(sc.querySelectorAll('[data-at],[data-off],[data-tap]'));
    if (still) { els.forEach(function (e) { if (e.dataset.at) e.classList.add('on'); if (e.dataset.off) e.classList.add('off'); }); return; }
    sc.classList.add('js');
    var last = 0;
    els.forEach(function (e) { last = Math.max(last, +e.dataset.at || 0, +e.dataset.off || 0, +e.dataset.tap || 0); });
    var total = last + (+sc.dataset.hold || 4), tick = +sc.dataset.tick || 700, s = 0, timer = null;
    var cur = document.createElement('i'); cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true'); sc.appendChild(cur);
    function tapTo(e) {
      var a = sc.getBoundingClientRect(), b = e.getBoundingClientRect(), k = sc.offsetWidth / a.width || 1;
      cur.style.transform = 'translate(' + ((b.left - a.left + b.width / 2) * k) + 'px,' + ((b.top - a.top + b.height / 2) * k) + 'px)';
      cur.classList.add('show');
      setTimeout(function () { cur.classList.remove('tap'); void cur.offsetWidth; cur.classList.add('tap'); }, Math.min(560, tick - 80));
    }
    function step() {
      s = (s + 1) % (total + 1);
      if (s === 0) { els.forEach(function (e) { e.classList.remove('on', 'off'); }); cur.classList.remove('show', 'tap'); return; }
      if (s === last + 1) cur.classList.remove('show');
      els.forEach(function (e) {
        if (+e.dataset.tap === s) tapTo(e);
        if (+e.dataset.at === s) e.classList.add('on');
        if (+e.dataset.off === s) e.classList.add('off');
      });
    }
    function play() { if (!timer) { timer = setInterval(step, tick); step(); } }
    function stop() { clearInterval(timer); timer = null; }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es[0].isIntersecting ? play() : stop(); }, { threshold: 0.3 }).observe(sc);
    else play();
  });

  /* ---------- кнопка «Собрать первый класс»: магнит, блик, искры ---------- */
  [].forEach.call(document.querySelectorAll('.cta[data-go="signup"]'), function (b) {
    b.classList.add('cta--magic');
    for (var i = 0; i < 4; i++) { var sp = document.createElement('span'); sp.className = 'cta__spark'; sp.setAttribute('aria-hidden', 'true'); sp.textContent = i % 2 ? '✦' : '✧'; b.appendChild(sp); }
    if (still) return;
    b.addEventListener('pointermove', function (ev) {
      var r = b.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      b.style.setProperty('--mx', x + 'px'); b.style.setProperty('--my', y + 'px');
      b.style.setProperty('--tx', ((x / r.width - 0.5) * 10).toFixed(1) + 'px');
      b.style.setProperty('--ty', ((y / r.height - 0.5) * 8).toFixed(1) + 'px');
    });
    b.addEventListener('pointerleave', function () { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
  });

  /* ---------- слайдер обложек паков ---------- */
  [].forEach.call(document.querySelectorAll('.sc-slider'), function (sc) {
    var tr = sc.querySelector('.track'), box = sc.querySelector('.slider');
    var orig = [].slice.call(tr.children), n = orig.length;
    orig.forEach(function (c) { tr.appendChild(c.cloneNode(true)); });
    var all = [].slice.call(tr.children), i = 2, timer = null;
    function place(jump) {
      var c = all[i], x = box.clientWidth / 2 - (c.offsetLeft + c.offsetWidth / 2);
      tr.classList.toggle('jump', !!jump); tr.style.transform = 'translateX(' + x + 'px)';
      all.forEach(function (e, k) { e.classList.toggle('is-c', k === i); });
    }
    function next() {
      if (i >= n + 1) { /* бесшовно возвращаемся на ту же обложку в первой копии */
        i -= n; all.forEach(function (e) { e.style.transition = 'none'; }); place(true); void tr.offsetWidth;
        all.forEach(function (e) { e.style.transition = ''; });
      }
      i++; place(false);
    }
    place(true);
    addEventListener('resize', function () { place(true); });
    if (still) return;
    function play() { if (!timer) timer = setInterval(next, 1900); }
    function stop() { clearInterval(timer); timer = null; }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es[0].isIntersecting ? play() : stop(); }, { threshold: 0.3 }).observe(sc);
    else play();
  });

  /* ---------- кнопки блоков: мягкий свайп вправо «гоу» ---------- */
  [].forEach.call(document.querySelectorAll('main .cta--ghost[data-go="editor"]'), function (b, i) {
    b.classList.add('cta--go'); b.style.setProperty('--d', (i % 3) * 0.7 + 's');
    var ar = document.createElement('span'); ar.className = 'cta__go'; ar.setAttribute('aria-hidden', 'true'); ar.textContent = '→'; b.appendChild(ar);
  });

  /* ---------- мобильное меню: активный раздел подкручивается в видимую часть ---------- */
  var tocRow = document.querySelector('.toc__row'), lastOn = null;
  addEventListener('scroll', function () {
    var on = tocRow && tocRow.querySelector('.toc__btn.is-on');
    if (!on || on === lastOn || tocRow.scrollWidth <= tocRow.clientWidth) return; lastOn = on;
    tocRow.scrollTo({ left: on.offsetLeft - tocRow.clientWidth / 2 + on.offsetWidth / 2, behavior: still ? 'auto' : 'smooth' });
  }, { passive: true });

  /* ---------- живое полотно чернильных точек ---------- */
  var cv = document.createElement('canvas'); cv.className = 'inkfield'; cv.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(cv, document.body.firstChild);
  var cx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, GAP = 18, rgb = '127,162,255', alphaK = 0.75;
  var mouse = { x: -9999, y: -9999, k: 0 }, clouds = [], splashes = [], NEON = '232,255,58', HOVER_NEON = document.body.classList.contains('is-shop');
  function paintColor() { var light = root.dataset.theme === 'light'; rgb = light ? '47,91,216' : '127,162,255'; alphaK = light ? 0.55 : 0.75; if (still) draw(0); }
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var docH = document.documentElement.scrollHeight;
    var pageY = function (sel, frac) { var el = document.querySelector(sel); return el ? el.getBoundingClientRect().top + scrollY : docH * frac; };
    clouds = [
      { x: function () { return W * 0.8; }, y: 120, r: 360, ph: 0 },
      { x: function () { return W * 0.12; }, y: pageY('#retouch', 0.22) + 120, r: 320, ph: 2.1 },
      { x: function () { return W * 0.88; }, y: pageY('#approve', 0.4) + 200, r: 260, ph: 4.2 },
      /* участки паттерна: ровная сетка, которая изредка проявляется и тает */
      { x: function () { return W * 0.92; }, y: pageY('#print', 0.55) + 260, r: 200, ph: 1.0, pat: 1 },
      { x: function () { return W * 0.06; }, y: pageY('#galleries', 0.7) + 80, r: 220, ph: 3.3, pat: 1 },
      { x: function () { return W * 0.9; }, y: pageY('#templates', 0.32) + 340, r: 180, ph: 5.1, pat: 1 },
      { x: function () { return W * 0.08; }, y: pageY('#support', 0.85) + 160, r: 200, ph: 0.4, pat: 1 }
    ];
  }
  function draw(t) {
    cx.clearRect(0, 0, W, H);
    var sy = scrollY, T = t / 1000, list = [];
    clouds.forEach(function (c, i) {
      var amp, x, y;
      if (c.pat) { amp = Math.max(0, Math.sin(T * 0.21 + c.ph)); amp = amp * amp * 0.8; x = c.x(); y = c.y - sy; }
      else { amp = 0.55 + 0.45 * Math.sin(T * 0.32 + c.ph); x = c.x() + Math.sin(T * 0.11 + i) * 60; y = c.y - sy + Math.cos(T * 0.09 + i * 1.7) * 40; }
      if (amp > 0.01 && y > -c.r && y < H + c.r) list.push({ x: x, y: y, r2: c.r * c.r, a: amp, pat: c.pat });
    });
    var mk = mouse.k, mx = mouse.x, my = mouse.y, off = (T * 6) % GAP;
    /* клик: от курсора расходится кольцо неоново-жёлтых точек */
    splashes = splashes.filter(function (q) { return t - q.t0 < 1700; });
    var sp = splashes.map(function (q) { var p = (t - q.t0) / 1700; return { x: q.x, y: q.y - (sy - q.sy), r: 30 + p * 420, k: (1 - p) * (1 - p) }; });
    for (var y = -GAP + off * 0.5; y < H + GAP; y += GAP) {
      for (var x = -GAP + off; x < W + GAP; x += GAP) {
        var I = 0, P = 0;
        for (var j = 0; j < list.length; j++) {
          var dx = x - list[j].x, dy = y - list[j].y, d2 = dx * dx + dy * dy;
          if (d2 < list[j].r2 * 2.2) { var g = list[j].a * Math.exp(-d2 / list[j].r2 * 1.6); if (list[j].pat) P += g; else I += g; }
        }
        if (I > 0) I *= 0.72 + 0.28 * Math.sin(x * 0.013 + T * 0.7) * Math.cos(y * 0.017 - T * 0.5);
        I += P;
        var px = x, py = y, m = 0;
        if (mk > 0) {
          var ex = x - mx, ey = y - my, e2 = ex * ex + ey * ey;
          if (e2 < 40000) { m = mk * Math.exp(-e2 / 9000); var e = Math.sqrt(e2) || 1; px += ex / e * m * 7; py += ey / e * m * 7; }
        }
        var a = Math.min(1, I * 0.95 + m * 0.9) * alphaK, n = 0;
        for (var z = 0; z < sp.length; z++) { var qx = x - sp[z].x, qy = y - sp[z].y, dd = Math.sqrt(qx * qx + qy * qy) - sp[z].r; if (dd > -90 && dd < 40) n = Math.max(n, sp[z].k * Math.exp(-dd * dd / 1400)); }
        if (HOVER_NEON && m > 0.03) n = Math.max(n, m * 0.5);
        if (n > 0.04) { cx.fillStyle = 'rgba(' + NEON + ',' + Math.min(0.6, n * 0.8 + a * 0.2).toFixed(3) + ')'; cx.beginPath(); cx.arc(px, py, 0.6 + n * 1.2, 0, 6.2832); cx.fill(); continue; }
        if (a < 0.03) continue;
        cx.fillStyle = 'rgba(' + rgb + ',' + a.toFixed(3) + ')';
        cx.beginPath(); cx.arc(px, py, 0.5 + I * 0.7 + m * 0.9, 0, 6.2832); cx.fill();
      }
    }
  }
  var lastF = 0, raf = 0;
  function loop(t) {
    raf = requestAnimationFrame(loop);
    if (t - lastF < 33) return; lastF = t;
    if (mouse.k > 0 && mouse.idle) mouse.k = Math.max(0, mouse.k - 0.04);
    draw(t);
  }
  size(); paintColor();
  addEventListener('resize', function () { size(); if (still) draw(0); });
  if (still) { addEventListener('scroll', function () { draw(0); }, { passive: true }); draw(0); }
  else {
    addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; mouse.k = 1; mouse.idle = false; clearTimeout(mouse.t); mouse.t = setTimeout(function () { mouse.idle = true; }, 900); }, { passive: true });
    document.addEventListener('pointerleave', function () { mouse.idle = true; });
    document.addEventListener('pointerdown', function (e) { if (splashes.length > 5) splashes.shift(); splashes.push({ x: e.clientX, y: e.clientY, sy: scrollY, t0: performance.now() }); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) raf = requestAnimationFrame(loop); });
    addEventListener('load', size);
    raf = requestAnimationFrame(loop);
  }
})();
