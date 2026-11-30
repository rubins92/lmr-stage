/* Компактная главная Люмира: меню продуктов, бургер, липкая лента этапов, появление секций */
(function () {
  var root = document.documentElement;
  root.dataset.theme = 'dark'; /* только тёмная тема */

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () {
    /* меню «Продукты» */
    [].forEach.call(document.querySelectorAll('.dd'), function (dd) {
      var b = dd.querySelector('.mnav__a'), t = null, hover = matchMedia('(hover: hover) and (min-width: 961px)');
      function set(on) { dd.classList.toggle('open', on); b.setAttribute('aria-expanded', on ? 'true' : 'false'); }
      b.addEventListener('click', function (e) { e.stopPropagation(); set(hover.matches ? true : !dd.classList.contains('open')); });
      dd.addEventListener('mouseenter', function () { if (hover.matches) { clearTimeout(t); set(true); } });
      dd.addEventListener('mouseleave', function () { if (hover.matches) t = setTimeout(function () { set(false); }, 180); });
      document.addEventListener('click', function (e) { if (!dd.contains(e.target)) set(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    });
    /* бургер */
    var burger = document.querySelector('.burger');
    if (burger) burger.addEventListener('click', function () { root.classList.toggle('menu-open'); });
    [].forEach.call(document.querySelectorAll('.mnav a'), function (a) { a.addEventListener('click', function () { root.classList.remove('menu-open'); }); });

    /* лента этапов: липкая + активный этап */
    var toc = document.querySelector('nav.toc'), sent = document.querySelector('.toc-sentinel');
    if (toc && sent && 'IntersectionObserver' in window)
      new IntersectionObserver(function (e) { toc.classList.toggle('is-stuck', !e[0].isIntersecting); }).observe(sent);
    var btns = {};
    [].forEach.call(document.querySelectorAll('.toc__btn'), function (b) { btns[b.getAttribute('href').slice(1)] = b; });
    var secs = [].slice.call(document.querySelectorAll('main section[id]'));
    function upd() {
      var y = innerHeight * 0.4, cur = null;
      if (scrollY > 40) secs.forEach(function (s) { if (s.getBoundingClientRect().top <= y) cur = s.id; });
      if (cur && !btns[cur]) cur = null;
      Object.keys(btns).forEach(function (k) { btns[k].classList.toggle('is-on', k === cur); });
    }
    addEventListener('scroll', upd, { passive: true }); upd();

    /* появление секций */
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!still && 'IntersectionObserver' in window) {
      root.classList.add('js-reveal');
      var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); ro.unobserve(e.target); } }); }, { threshold: 0.08 });
      [].forEach.call(document.querySelectorAll('main section'), function (el) { ro.observe(el); });
    }
    var go = function () { var id = location.hash.slice(1), el = id && document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' }); };
    if (document.fonts) document.fonts.ready.then(function () { setTimeout(function () { go(); root.classList.add('ready'); }, 0); });
  });
})();
