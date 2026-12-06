// Enlisting the Government — scroll behavior
// Everything here is progressive enhancement: the page reads fully with JS off.
(function () {
  document.documentElement.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Missing-image fallback (until photos are added) ---
  document.querySelectorAll('img[data-img]').forEach(function (img) {
    var mark = function () { img.classList.add('is-missing'); };
    if (img.complete && img.naturalWidth === 0) mark();
    img.addEventListener('error', mark);
  });

  // --- Nav: show after hero, highlight current chapter ---
  var nav = document.querySelector('.nav');
  var hero = document.querySelector('.hero');
  if (nav && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      nav.classList.toggle('is-visible', !entries[0].isIntersecting);
    }, { threshold: 0.05 }).observe(hero);

    var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { navIO.observe(s); });
  }

  // --- One-time reveals ---
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.1 });
    document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('in'); });
  }

  // --- Chapter 3: pinned figure follows the steps ---
  var steps = document.querySelectorAll('.step[data-step]');
  var figs = document.querySelectorAll('.fig[data-fig]');
  function showFig(n) {
    figs.forEach(function (f) { f.classList.toggle('is-active', f.getAttribute('data-fig') === n); });
  }
  if (steps.length && figs.length) {
    showFig('1');
    if ('IntersectionObserver' in window) {
      var stepIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) showFig(e.target.getAttribute('data-step')); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      steps.forEach(function (s) { stepIO.observe(s); });
    }
  }

  // --- Chapter 1: count-down number, once ---
  var counter = document.querySelector('.count');
  if (counter && !reduceMotion && 'IntersectionObserver' in window) {
    var from = parseInt(counter.getAttribute('data-from'), 10);
    var to = parseInt(counter.getAttribute('data-to'), 10);
    var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
    var run = function () {
      var start = null, dur = 1600;
      function frame(t) {
        if (!start) start = t;
        var p = Math.min((t - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        counter.textContent = fmt(from + (to - from) * eased);
        if (p < 1) requestAnimationFrame(frame); else counter.textContent = fmt(to);
      }
      requestAnimationFrame(frame);
    };
    var cio = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { run(); cio.disconnect(); }
    }, { threshold: 0.6 });
    cio.observe(counter);
  } else if (counter) {
    counter.textContent = '10,000,000';
  }

  // --- Progress bar fallback for browsers without scroll-driven animations ---
  var bar = document.querySelector('.progress');
  if (bar && !CSS.supports('animation-timeline: scroll()')) {
    var ticking = false;
    var update = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }
})();
