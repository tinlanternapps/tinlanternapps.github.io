/* Tin Lantern: a little script. The page reads fully without it.
   1. Sections ease in as they are reached.
   2. In the hero, the light behind the punched tin follows the pointer. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var items = [].slice.call(document.querySelectorAll('.reveal'));
  function showAll() { items.forEach(function (el) { el.classList.add('in'); }); }
  if (still || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
    /* a fast flick can pass a section between observer checks */
    var due = false;
    window.addEventListener('scroll', function () {
      if (due) return;
      due = true;
      requestAnimationFrame(function () {
        due = false;
        items.forEach(function (el) {
          if (!el.classList.contains('in') && el.getBoundingClientRect().top < window.innerHeight * 0.92) el.classList.add('in');
        });
      });
    }, { passive: true });
    /* never leave anything hidden if the observer is slow or blocked */
    window.addEventListener('load', function () { setTimeout(function () {
      items.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in'); });
    }, 400); });
  }

  var hero = document.querySelector('.hero');
  if (hero && !still && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var raf = 0, x = 72, y = 38;
    hero.addEventListener('pointermove', function (ev) {
      var r = hero.getBoundingClientRect();
      x = (ev.clientX - r.left) / r.width * 100;
      y = (ev.clientY - r.top) / r.height * 100;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        hero.classList.add('is-live');
        hero.style.setProperty('--lx', x.toFixed(1) + '%');
        hero.style.setProperty('--ly', y.toFixed(1) + '%');
      });
    });
    hero.addEventListener('pointerleave', function () {
      hero.classList.remove('is-live');
      hero.style.removeProperty('--lx');
      hero.style.removeProperty('--ly');
    });
  }
  doc.classList.add('ready');
})();
