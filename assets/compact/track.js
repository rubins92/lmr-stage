/* События OpenPanel для нового лендинга. Названия и поля как на старой главной (index.html до 30.11),
   чтобы отчёты и воронки в OpenPanel продолжили работать. Ссылки остаются чистыми: lumir_vid идёт глобальным свойством. */
(function () {
  function track(name, props) { try { if (window.op) window.op('track', name, props); } catch (e) {} }
  var page = location.pathname.replace(/\/index\.html$/, '/') || '/';
  function locationOf(el) {
    if (el.closest('.mnav .dd')) return 'nav_products';
    if (el.closest('.mnav, header .top__row')) return 'nav';
    if (el.closest('footer')) return 'footer';
    if (el.closest('.hero, .p-hero, .ts-hero')) return 'hero';
    if (el.closest('nav.toc')) return 'toc';
    if (el.closest('.lumir-choice')) return 'cookie';
    var s = el.closest('section[id]');
    return s ? s.id : 'other';
  }
  function labelOf(a) {
    var h = a.querySelector('h3, .dd__t'); var t = h ? (h.firstChild && h.firstChild.nodeType === 3 ? h.firstChild.textContent : h.textContent) : a.textContent;
    return (t || '').replace(/[✧✦→]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
  }
  function base(a) { return { href: a.href, label: labelOf(a), location: locationOf(a), page: page }; }

  // переход в приложение (регистрация / вход); на витрине это событие шлёт её собственный скрипт
  if (!document.body.classList.contains('is-shop')) {
    document.querySelectorAll('a[href*="fotoklass.lumir.photo"]').forEach(function (a) {
      a.addEventListener('click', function () { track('cta_to_app_clicked', base(a)); });
    });
  }
  // Фотокниги — отдельное приложение
  document.querySelectorAll('a[href*="photobook.lumir.photo"]').forEach(function (a) {
    a.addEventListener('click', function () { var p = base(a); p.product = 'fotobuk'; track('cta_to_app_clicked', p); });
  });
  // Telegram-бот: поддержка
  document.querySelectorAll('a[href*="t.me/lumirphoto_bot"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var p = base(a); p.intent = /демо/i.test(p.label) ? 'demo' : /стил|раздел|расскаж/i.test(p.label) ? 'feedback' : 'support';
      track('cta_contact_clicked', p);
    });
  });
  // соцсети и почта
  document.querySelectorAll('a[href^="https://t.me/lumir_photo"], a[href^="https://vk.ru/lumir.photo"], a[href^="mailto:"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var h = a.href, p = base(a);
      p.channel = h.indexOf('t.me') !== -1 ? 'telegram_channel' : h.indexOf('vk.ru') !== -1 ? 'vk' : h.indexOf('mailto:') === 0 ? 'email' : 'other';
      track('social_link_clicked', p);
    });
  });
  // вопросы: раскрыли ответ
  document.querySelectorAll('.faq details').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      var q = d.querySelector('summary');
      track('faq_question_opened', { question: (q ? q.textContent : '').replace(/\s+/g, ' ').trim().slice(0, 120), page: page });
    });
  });
  // новое: плитки продуктов и пункты меню «Продукты»
  document.querySelectorAll('a.prod, .dd__item').forEach(function (a) {
    a.addEventListener('click', function () {
      var p = base(a); p.product = (a.getAttribute('href') || '').replace(/\.html.*$/, '') || 'index';
      track('product_link_clicked', p);
    });
  });
  // новое: этапы в ленте оглавления
  document.querySelectorAll('nav.toc a').forEach(function (a) {
    a.addEventListener('click', function () { track('toc_stage_clicked', { stage: (a.getAttribute('href') || '').slice(1), page: page }); });
  });

  // ───────── движение трафика по страницам ─────────
  // какие блоки страницы человек реально увидел (один раз за заход)
  if ('IntersectionObserver' in window) {
    var secs = [].slice.call(document.querySelectorAll('header.top, main section')).filter(function (el) { return !el.parentElement.closest('main section'); }), seen = {};
    var nameOf = function (el) { var h = el.querySelector('h1, h2'); return el.getAttribute('data-name') || (h ? h.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) : '') || el.id || 'top'; };
    var keyOf = function (el) { return el.id || (el.className && String(el.className).split(' ').filter(function (c) { return c && c !== 'container'; })[0]) || 'top'; };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, key = keyOf(el);
        if (seen[key]) return; seen[key] = 1; io.unobserve(el);
        track('landing_section_viewed', { section: key, section_name: nameOf(el), order: secs.indexOf(el) + 1, page: page });
      });
    }, { threshold: 0.35 });
    secs.forEach(function (el) { io.observe(el); });
  }
  // глубина прокрутки
  var depths = [25, 50, 75, 90], sent = {};
  function depth() {
    var h = document.documentElement.scrollHeight - innerHeight; if (h <= 0) return;
    var p = Math.round(scrollY / h * 100);
    depths.forEach(function (d) { if (p >= d && !sent[d]) { sent[d] = 1; track('landing_scroll_depth', { depth: d, page: page }); } });
  }
  addEventListener('scroll', function () { clearTimeout(depth.t); depth.t = setTimeout(depth, 250); }, { passive: true });
  // переходы между страницами лендинга: откуда → куда
  document.querySelectorAll('a[href]').forEach(function (a) {
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(href)) return;
    a.addEventListener('click', function () {
      var to = href.split('#')[0] || page, p = base(a);
      track('landing_internal_link_clicked', { from: page, to: to, anchor: href.split('#')[1] || null, location: p.location, label: p.label });
    });
  });
  // время на странице
  [30, 60].forEach(function (sec) { setTimeout(function () { if (!document.hidden) track('landing_engaged_' + sec + 's', { page: page }); }, sec * 1000); });

  // ───────── витрина шаблонов ─────────
  if (document.body.classList.contains('is-shop')) {
    function card(el) {
      var c = el.closest('.tcard'); if (!c) return {};
      var h = c.querySelector('h3');
      return { template: h ? h.textContent.trim() : c.id, template_id: c.id, aud: c.getAttribute('data-aud'), author: c.closest('#studio') ? 'studio_mironova' : 'lumir' };
    }
    // кнопки на карточках: бесплатно / аренда / покупка (переход в приложение отдельно шлёт cta_to_app_clicked)
    document.querySelectorAll('.tcard .tbtn').forEach(function (a) {
      a.addEventListener('click', function () {
        var p = card(a), b = a.querySelector('b');
        p.kind = a.classList.contains('tbtn-rent') ? 'rent' : a.classList.contains('tbtn-buy') ? 'buy' : 'free';
        p.price = b ? parseInt(b.textContent.replace(/\D/g, ''), 10) || null : 0;
        track('shop_template_cta_clicked', p);
      });
    });
    // листание слайдеров: стрелками и свайпом
    document.querySelectorAll('.slider-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = b.closest('section[id]');
        track('shop_slider_scrolled', { slider: s ? s.id : 'other', via: 'arrow', dir: +b.getAttribute('data-dir') > 0 ? 'next' : 'prev' });
      });
    });
    document.querySelectorAll('.slider').forEach(function (sl) {
      var done = false;
      sl.addEventListener('scroll', function () {
        if (done || !sl.matches(':hover') && !('ontouchstart' in window)) return;
        clearTimeout(sl._t); sl._t = setTimeout(function () { done = true; var s = sl.closest('section[id]'); track('shop_slider_scrolled', { slider: s ? s.id : 'other', via: 'swipe' }); }, 400);
      }, { passive: true });
    });
    // окно просмотра шаблона: сколько страниц пролистали и сколько смотрели
    var lb = document.getElementById('lb');
    if (lb) {
      var opened = 0, flips = 0;
      var title = function () { var t = document.getElementById('lb-title'); return t ? t.textContent.trim() : null; };
      new MutationObserver(function () { if (lb.open && !opened) { opened = Date.now(); flips = 0; } }).observe(lb, { attributes: true, attributeFilter: ['open'] });
      ['lb-prev', 'lb-next'].forEach(function (id) {
        var b = document.getElementById(id); if (b) b.addEventListener('click', function () { flips++; track('shop_template_page_flipped', { template: title(), dir: id === 'lb-next' ? 'next' : 'prev' }); });
      });
      var th = document.getElementById('lb-thumbs'); if (th) th.addEventListener('click', function () { flips++; track('shop_template_page_flipped', { template: title(), dir: 'thumb' }); });
      lb.addEventListener('close', function () {
        if (!opened) return;
        track('shop_template_closed', { template: title(), pages_flipped: flips, seconds: Math.round((Date.now() - opened) / 1000) });
        opened = 0;
      });
    }
  }
})();
