/* صياناتي: تفاعل صفحة الهبوط. بلا مكتبات، ويعمل بفتح الملف مباشرة. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- المظهر ---------- */
  function setTheme(mode, save) {
    var dark = mode === 'dark';
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    if (save) try { localStorage.setItem('sy-theme', mode); } catch (e) {}
    $('meta[name=theme-color]').content = dark ? '#0A0A0D' : '#ECEBFB';
    $('#theme').setAttribute('aria-pressed', dark);
  }
  setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
  $('#theme').addEventListener('click', function () { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true); });

  /* ---------- القائمة ---------- */
  var menu = $('#menu'), mb = $('#menu-btn');
  function toggleMenu(open) { menu.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); }
  mb.addEventListener('click', function () { toggleMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) toggleMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { toggleMenu(false); mb.focus(); } });
  document.addEventListener('click', function (e) { if (!e.target.closest('.bar')) toggleMenu(false); });

  /* ---------- زر الشريط على الجوال يفتح متجر الجهاز مباشرة ---------- */
  var ua = navigator.userAgent, get = $('#get');
  var store = /iPhone|iPad|iPod/.test(ua) ? 'apps.apple.com' : /Android/.test(ua) ? 'play.google.com' : '';
  if (get && store) get.href = $('#download a[href*="' + store + '"]').href;

  /* ---------- كيف يشتغل ----------
     تُعرض الخطوات مرة واحدة عند الوصول، وتتوقف إذا اختار الزائر خطوة. */
  var steps = $('#steps'), stage = $('#stage');
  if (steps) {
    var lis = $$('li', steps), timer;
    var show = function (n, play) {
      clearTimeout(timer);
      stage.dataset.step = n;
      steps.classList.toggle('play', play);
      lis.forEach(function (li, i) {
        li.classList.toggle('done', i < n); li.classList.toggle('on', i === n);
        $('button', li).setAttribute('aria-pressed', i === n);
      });
      if (play && n < lis.length - 1) timer = setTimeout(function () { show(n + 1, true); }, 4400);
    };
    var arrive = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      arrive.disconnect(); timer = setTimeout(function () { show(0, true); }, 500);
    }, { threshold: .4 });
    if (!calm) { show(-1, false); arrive.observe(stage); }
    lis.forEach(function (li, i) { $('button', li).addEventListener('click', function () {
      arrive.disconnect(); show(i, false);
      // على الجوال الشاشة فوق الخطوات، فتظهر إذا كانت خارج العرض
      if (stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'start' });
    }); });
  }

  /* ---------- الظهور عند الوصول ---------- */
  if (!calm) {
    var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; seen.unobserve(e.target);
      e.target.classList.remove('wait'); e.target.classList.add('go'); }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.hl, .notes').forEach(function (h) { h.classList.add('wait'); seen.observe(h); });
  }
})();
