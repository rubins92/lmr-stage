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
})();
