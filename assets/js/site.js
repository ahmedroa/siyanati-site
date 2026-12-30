/* صياناتي: تفاعل صفحة الهبوط. بلا مكتبات، ويعمل بفتح الملف مباشرة. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };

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

  /* ---------- حالة القطع: نفس حساب التطبيق ----------
     «قريبة» في آخر عُشر الفترة، بين 300 و1,000 كم، و«مستحقة» عند الموعد. */
  var START = 48250, PER_DAY = 2250 / 30;
  var items = [
    { id: 'oil', name: 'زيت المكينة', every: 10000, last: 39200 },
    { id: 'filter', name: 'فلتر الهواء', every: 20000, last: 34000 },
    { id: 'brake', name: 'فحمات الفرامل', every: 40000, last: 30000 },
    { id: 'battery', name: 'البطارية', every: 50000, last: 30000 },
    { id: 'tire', name: 'الكفرات', every: 40000, last: 20000 }
  ];
  var WORD = { ok: 'سليمة', near: 'قريبة', due: 'مستحقة' };
  var km = START, shown = START, stale = 2, cast = $('#cast');

  function state(p) {
    var due = p.last + p.every, left = due - km, used = (km - p.last) / p.every;
    var s = left <= 0 ? 'due' : left <= Math.min(1000, Math.max(300, p.every * .1)) ? 'near' : 'ok';
    return { due: due, left: left, s: s, n: s === 'due' ? 10 : Math.min(9, Math.max(0, Math.ceil(used * 10))), c: used <= .5 ? 'g' : used <= .8 ? 'y' : 'r' };
  }
  function count(n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : (n % 100 >= 3 && n % 100 <= 10) ? n + ' ' + few : n + ' ' + many; }
  function after(left) {
    var d = Math.max(0, Math.round(left / PER_DAY - stale));
    if (d === 0) return 'اليوم تقريبًا';
    if (d < 14) return 'بعد ' + count(d, 'يوم', 'يومين', 'أيام', 'يومًا') + ' تقريبًا';
    if (d < 60) return 'بعد ' + count(Math.round(d / 7), 'أسبوع', 'أسبوعين', 'أسابيع', 'أسبوعًا') + ' تقريبًا';
    return 'بعد ' + count(Math.round(d / 30), 'شهر', 'شهرين', 'أشهر', 'شهرًا') + ' تقريبًا';
  }

  items.forEach(function (p) {
    var c = document.createElement('div'); c.className = 'cell';
    c.innerHTML = '<h3>' + p.name + '</h3><div class="wear" aria-hidden="true">' + new Array(11).join('<i></i>') + '</div>' +
      '<p class="left"><b><span class="num"></span> <small>كم</small></b><span class="s"></span></p>';
    cast.appendChild(c); p.cell = c;
  });

  function render() {
    var worst = 'ok', n = { due: 0, near: 0 }, next = null;
    items.forEach(function (p) {
      var s = state(p); p.now = s; p.cell.dataset.s = s.s;
      $('.left .num', p.cell).textContent = fmt(Math.abs(s.left));
      var w = $('.left .s', p.cell); w.className = 's ' + s.s; w.textContent = s.s === 'due' && s.left < 0 ? 'تجاوزت الموعد' : WORD[s.s];
      var bar = $('.wear', p.cell); bar.dataset.c = s.c; $$('i', bar).forEach(function (t, i) { t.className = i < s.n ? 'on' : ''; });
      if (s.s !== 'ok') n[s.s]++;
      if (!next || s.left < next.now.left) next = p;
    });
    worst = n.due ? 'due' : n.near ? 'near' : 'ok';
    var pill = $('#s-pill'), k = n[worst]; pill.dataset.s = worst;
    pill.textContent = worst === 'ok' ? 'كل القطع سليمة' : worst === 'due' ? count(k, 'صيانة مستحقة', 'صيانتان مستحقتان', 'صيانات مستحقة', 'صيانة مستحقة') : count(k, 'صيانة قريبة', 'صيانتان قريبتان', 'صيانات قريبة', 'صيانة قريبة');
    $('#next').textContent = next.now.left <= 0 ? next.name + '، حان الموعد' : next.name + ' ' + after(next.now.left);
    var g = $('#g-fill'); g.dataset.s = worst; g.style.strokeDasharray = Math.min(100, (km - next.last) / next.every * 100).toFixed(1) + ' 200';
  }

  var spin;
  function roll() {
    cancelAnimationFrame(spin); var from = shown, to = km, t0 = performance.now(), el = $('#km');
    if (calm || document.hidden) { shown = to; el.textContent = fmt(to); return; }
    (function step(t) { var x = Math.min(1, Math.max(0, (t - t0) / 450)); shown = from + (to - from) * (1 - Math.pow(1 - x, 3)); el.textContent = fmt(shown); if (x < 1) spin = requestAnimationFrame(step); })(t0);
  }

  function tell(t) { $('#live').textContent = t; }
  function add(n) { stale = 0; km += n; roll(); render(); tell('الممشى ' + fmt(km) + ' كم. ' + $('#s-pill').textContent + '. أقرب صيانة قادمة: ' + $('#next').textContent + '.'); }
  $$('[data-add]').forEach(function (b) { b.addEventListener('click', function () { add(+b.dataset.add); }); });
  $('#reset').addEventListener('click', function () { km = START; stale = 2; roll(); render(); tell('أُعيد الممشى إلى ' + fmt(km) + ' كم.'); });

  // تدريجات العدّاد
  var ticks = ''; for (var i = 0; i <= 24; i++) { var a = Math.PI * (16 + 148 * i / 24) / 180, r1 = 322, r2 = i % 4 ? 315 : 308; ticks += '<line x1="' + (400 - Math.cos(a) * r1).toFixed(1) + '" y1="' + (420 - Math.sin(a) * r1).toFixed(1) + '" x2="' + (400 - Math.cos(a) * r2).toFixed(1) + '" y2="' + (420 - Math.sin(a) * r2).toFixed(1) + '"/>'; }
  $('#g-ticks').innerHTML = ticks;
  render();

  /* ---------- الظهور عند الوصول ---------- */
  if (!calm) {
    var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; seen.unobserve(e.target);
      e.target.classList.remove('wait'); e.target.classList.add('go'); }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.hl').forEach(function (h) { h.classList.add('wait'); seen.observe(h); });
  }
})();
