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
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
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

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
