(function () {
  document.documentElement.classList.remove('no-js');

  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Solutions dropdown
  var dropBtn = document.querySelector('.nav-drop-btn');
  var drop = document.getElementById('nav-drop');
  function setDrop(open) {
    if (!dropBtn || !drop) return;
    dropBtn.setAttribute('aria-expanded', String(open));
    drop.classList.toggle('is-open', open);
  }
  if (dropBtn && drop) {
    dropBtn.addEventListener('click', function (e) { e.stopPropagation(); setDrop(dropBtn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('click', function (e) { if (!drop.contains(e.target)) setDrop(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setDrop(false); } });
    drop.addEventListener('focusout', function (e) { if (!drop.contains(e.relatedTarget) && e.relatedTarget !== dropBtn) setDrop(false); });
  }

  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn');
  var panel = document.getElementById('mobile-panel');
  function setMenu(open) {
    if (!menuBtn || !panel) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    var da = document.documentElement.lang === 'da';
    menuBtn.setAttribute('aria-label', open ? (da ? 'Luk menu' : 'Close menu') : (da ? 'Åbn menu' : 'Open menu'));
    panel.classList.toggle('is-open', open);
    panel.toggleAttribute('inert', !open);
    document.body.classList.toggle('menu-open', open);
  }
  if (menuBtn && panel) {
    panel.setAttribute('inert', '');
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) setMenu(false); });
  }

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  // 3D layer stack opens when it scrolls into view
  document.querySelectorAll('.stack').forEach(function (st) {
    if (reduce || !('IntersectionObserver' in window)) { st.classList.add('is-open'); return; }
    var o = new IntersectionObserver(function (en) { en.forEach(function (e) { st.classList.toggle('is-open', e.isIntersecting); }); }, { threshold: 0.35 });
    o.observe(st);
  });

  // Pointer tilt for 3D panels and module cards
  if (!reduce && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      var base = el.getAttribute('data-tilt-base') || '';
      var max = parseFloat(el.getAttribute('data-tilt')) || 8;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'rotateY(' + (x * max) + 'deg) rotateX(' + (-y * max) + 'deg)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = base; });
    });
    var stack = document.querySelector('.stack');
    var scene = document.querySelector('.stack-scene');
    if (stack && scene) {
      scene.addEventListener('pointermove', function (e) {
        var r = scene.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        stack.style.transform = 'rotateX(' + (58 - y * 14) + 'deg) rotateZ(' + (-38 + x * 18) + 'deg)';
      });
      scene.addEventListener('pointerleave', function () { stack.style.transform = ''; });
    }
  }

  // Self-check quiz: one question at a time, scored 0-2 per answer, nothing stored or sent
  document.querySelectorAll('[data-quiz]').forEach(function (quiz) {
    var data = JSON.parse(quiz.querySelector('.quiz-data').textContent);
    var qs = [].slice.call(quiz.querySelectorAll('.q'));
    var back = quiz.querySelector('[data-back]'), next = quiz.querySelector('[data-next]');
    var stepEl = quiz.querySelector('[data-step]'), bar = quiz.querySelector('.quiz-bar i');
    var i = 0;
    quiz.classList.add('js');
    function answered(n) { return !!qs[n].querySelector('input:checked'); }
    function show(n) {
      qs.forEach(function (q, k) { q.classList.toggle('is-active', k === n); });
      i = n;
      stepEl.textContent = data.step.replace('{n}', n + 1).replace('{t}', qs.length);
      bar.style.width = ((n + 1) / qs.length * 100) + '%';
      back.disabled = n === 0;
      next.disabled = !answered(n);
      next.firstChild.textContent = (n === qs.length - 1 ? data.finish : data.next) + ' ';
    }
    function finish() {
      var score = 0;
      qs.forEach(function (q) { score += parseInt(q.querySelector('input:checked').value, 10); });
      var max = qs.length * 2, band = data.bands.filter(function (b) { return score >= b.min; }).pop();
      quiz.querySelector('[data-score]').textContent = score;
      quiz.querySelector('[data-max]').textContent = max;
      quiz.querySelector('[data-title]').textContent = band.title;
      quiz.querySelector('[data-text]').textContent = band.text;
      quiz.classList.add('is-done');
      var g = quiz.querySelector('.quiz-gauge i');
      setTimeout(function () { g.style.left = (score / max * 100) + '%'; }, 60);
      var h = quiz.querySelector('[data-title]'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
      if (window.plausible) window.plausible('Self_Check_Completed', { props: { result: band.key, lang: document.documentElement.lang } });
    }
    quiz.addEventListener('change', function (e) {
      if (!e.target.matches('input[type=radio]')) return;
      next.disabled = false;
      if (!reduce) setTimeout(function () { if (i < qs.length - 1 && answered(i)) show(i + 1); }, 280);
    });
    next.addEventListener('click', function () { if (!answered(i)) return; if (i < qs.length - 1) show(i + 1); else finish(); });
    back.addEventListener('click', function () { if (i > 0) show(i - 1); });
    quiz.querySelector('[data-restart]').addEventListener('click', function () {
      quiz.querySelectorAll('input').forEach(function (r) { r.checked = false; });
      quiz.classList.remove('is-done'); quiz.querySelector('.quiz-gauge i').style.left = '0';
      show(0); qs[0].querySelector('input').focus();
    });
    show(0);
  });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
