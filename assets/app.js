/* 再审文献库 · 前端交互（无依赖） */
(function () {
  'use strict';

  // 首页筛选
  var list = document.getElementById('list');
  var input = document.getElementById('q');
  var countEl = document.getElementById('count');
  if (list && input) {
    var rows = [].slice.call(list.querySelectorAll('.row'));
    var chips = [].slice.call(document.querySelectorAll('.chip'));
    var curCat = '';
    function apply() {
      var q = input.value.trim().toLowerCase();
      var n = 0;
      rows.forEach(function (r) {
        var txt = r.getAttribute('data-k');
        var cat = r.getAttribute('data-c');
        var ok = (!q || txt.indexOf(q) > -1) && (!curCat || cat === curCat);
        r.style.display = ok ? '' : 'none';
        if (ok) n++;
      });
      if (countEl) countEl.textContent = n + ' / ' + rows.length;
      var empty = document.getElementById('empty');
      if (empty) empty.style.display = n ? 'none' : '';
    }
    input.addEventListener('input', apply);
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var v = c.getAttribute('data-cat') || '';
        if (curCat === v) { curCat = ''; c.classList.remove('on'); }
        else {
          curCat = v;
          chips.forEach(function (x) { x.classList.remove('on'); });
          c.classList.add('on');
        }
        apply();
      });
    });
    apply();
  }

  // 阅读进度
  var prog = document.getElementById('prog');
  if (prog) {
    var onScroll = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? (window.scrollY / h) * 100 : 0;
      prog.style.width = Math.min(100, Math.max(0, p)) + '%';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 目录高亮
  var tocLinks = [].slice.call(document.querySelectorAll('.toc a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[decodeURIComponent(a.getAttribute('href')).slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove('act'); });
          var a = map[e.target.id];
          if (a) a.classList.add('act');
        }
      });
    }, { rootMargin: '-88px 0px -70% 0px' });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  // 检索浮层
  var ov = document.getElementById('ov');
  var q2 = document.getElementById('q2');
  var res = document.getElementById('res');
  var idx = null;
  var sel = 0;
  var items = [];
  var BASE = (document.body && document.body.getAttribute('data-base')) || '';

  function open() {
    if (!ov) return;
    ov.classList.add('on');
    q2.focus();
    if (!idx) {
      fetch(BASE + '/search.json').then(function (r) { return r.json(); }).then(function (d) { idx = d; render(''); })
        .catch(function () { idx = []; });
    } else render(q2.value);
  }
  function close() { if (ov) ov.classList.remove('on'); }
  function render(q) {
    if (!idx) return;
    var k = q.trim().toLowerCase();
    items = idx.filter(function (x) { return !k || x.t.indexOf(k) > -1 || x.k.indexOf(k) > -1; }).slice(0, 30);
    sel = 0;
    res.innerHTML = items.map(function (x, i) {
      return '<li data-i="' + i + '"' + (i === 0 ? ' class="sel"' : '') + '><i>' + x.n + '</i><span>' + x.t + '</span></li>';
    }).join('') || '<li><span>没有匹配的文献</span></li>';
  }
  function go() { if (items[sel]) location.href = items[sel].u; }

  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if ((e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) && tag !== 'input' && tag !== 'textarea') {
      e.preventDefault(); open();
    } else if (e.key === 'Escape') close();
    else if (ov && ov.classList.contains('on')) {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); mark(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      if (e.key === 'Enter') { e.preventDefault(); go(); }
    }
  });
  function mark() {
    [].slice.call(res.children).forEach(function (li, i) { li.className = i === sel ? 'sel' : ''; });
  }
  if (q2) q2.addEventListener('input', function () { render(q2.value); });
  if (res) res.addEventListener('click', function (e) {
    var li = e.target.closest('li[data-i]');
    if (li) { sel = +li.getAttribute('data-i'); go(); }
  });
  [].slice.call(document.querySelectorAll('[data-open]')).forEach(function (b) { b.addEventListener('click', open); });
  if (ov) ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
})();