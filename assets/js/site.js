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

  /* ---------- القطع على الرف تلتفت مع المؤشر والتمرير ----------
     كل صورة شريط من 17 زاوية، وتُحمّل بعد الصفحة وعلى الكمبيوتر فقط. */
  var FRAMES = 17, shelf = $('#shelf'), parts = $$('.part', shelf);
  if (!calm && matchMedia('(min-width: 821px) and (hover: hover)').matches) addEventListener('load', function () {
    var px = .5, now = null, busy = false;
    parts.forEach(function (el) {
      var im = new Image(); im.src = el.dataset.sprite;
      im.decode().then(function () { el.style.backgroundImage = 'url("' + im.src + '")'; turn(); el.classList.add('live'); }).catch(function () {});
    });
    function goal() { return Math.min(1, Math.max(0, px * .75 + scrollY / innerHeight * .5)); }
    function turn() {
      if (now === null) now = goal();
      parts.forEach(function (el) { el.style.backgroundPositionX = Math.round((1 - now) * (FRAMES - 1)) / (FRAMES - 1) * 100 + '%'; });
    }
    function step() { var d = goal() - now; now += d * .14; turn(); if (Math.abs(d) > .004) requestAnimationFrame(step); else busy = false; }
    function wake() { if (!busy) { busy = true; if (now === null) now = goal(); requestAnimationFrame(step); } }
    addEventListener('pointermove', function (e) { px = e.clientX / innerWidth; if (scrollY < innerHeight * 1.2) wake(); }, { passive: true });
    addEventListener('scroll', function () { if (scrollY < innerHeight * 1.2) wake(); }, { passive: true });
  });

  /* ---------- الظهور عند الوصول ---------- */
  if (!calm) {
    var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; seen.unobserve(e.target);
      e.target.classList.remove('wait'); e.target.classList.add('go'); }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.hl').forEach(function (h) { h.classList.add('wait'); seen.observe(h); });
  }
})();
