/* 그림꽃집 퍼스널컬러 preview — lightweight interactions (no dependencies) */
(function () {
  'use strict';

  var topbar = document.getElementById('topbar');
  if (topbar) {
    var onScroll = function () {
      topbar.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* 18시즌 — mobile tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.season-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.season'));
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var key = tab.getAttribute('data-season');
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      panels.forEach(function (p) {
        p.classList.toggle('is-active', p.getAttribute('data-season') === key);
      });
    });
  });

  /* Booking — collapsible price accordion (collapsed by default) */
  var acc = document.getElementById('price-acc');
  var accToggle = document.getElementById('price-toggle');
  var accPanel = document.getElementById('price-panel');
  if (acc && accToggle && accPanel) {
    var accSign = accToggle.querySelector('.price-acc-sign');
    var setAcc = function (open) {
      accToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      acc.classList.toggle('is-open', open);
      accPanel.hidden = !open;
      accPanel.classList.toggle('is-open', open);
      if (accSign) accSign.textContent = open ? '−' : '+';
    };
    accToggle.addEventListener('click', function () {
      var open = accToggle.getAttribute('aria-expanded') !== 'true';
      setAcc(open);
      if (!open) {
        var top = acc.getBoundingClientRect().top;
        var headH = topbar ? topbar.offsetHeight : 0;
        if (top < headH) acc.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  /* Scroll-spy for header nav + mobile tab bar */
  var ids = ['seasons', 'programs', 'process', 'reviews', 'booking'];
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
  var sections = ids
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function setCurrent(id) {
    links.forEach(function (a) {
      a.classList.toggle('is-current', a.getAttribute('data-nav') === id);
    });
  }

  function updateSpy() {
    var probe = (topbar ? topbar.offsetHeight : 0) + window.innerHeight * 0.32;
    var current = null;
    for (var i = 0; i < sections.length; i++) {
      var r = sections[i].getBoundingClientRect();
      if (r.top <= probe) current = sections[i].id;
    }
    var doc = document.documentElement;
    if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }
    if (current) setCurrent(current);
    else setCurrent(null);
  }

  var ticking = false;
  function requestSpy() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      updateSpy();
    });
  }
  window.addEventListener('scroll', requestSpy, { passive: true });
  window.addEventListener('resize', requestSpy);
  updateSpy();

  /* Clear active state when a link is clicked so the anchor target wins immediately */
  links.forEach(function (a) {
    a.addEventListener('click', function () {
      setCurrent(a.getAttribute('data-nav'));
    });
  });

  /* Scroll reveal — below-the-fold blocks fade up once as they enter the view.
     Content stays visible unless JS adds html.js-reveal; hero is never hidden. */
  (function () {
    var targets = Array.prototype.slice.call(document.querySelectorAll(
      '.sec-head, .season-grid, .program, .process-block, .process-figure, ' +
      '.director-figure, .director-copy, .reviews-grid > div:first-child, .review-card, ' +
      '.price-acc, .branch'
    ));
    if (!targets.length) return;

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;

    targets.forEach(function (el) { el.setAttribute('data-reveal', ''); });
    document.documentElement.classList.add('js-reveal');

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(function (el) { io.observe(el); });

    /* Safety net: anything sitting inside or above the viewport (e.g. after a
       jump to #booking) is shown even if the observer never fires for it. */
    window.setTimeout(function () {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      targets.forEach(function (el) {
        if (el.classList.contains('is-in')) return;
        if (el.getBoundingClientRect().top < vh) {
          el.classList.add('is-in');
          io.unobserve(el);
        }
      });
    }, 1500);
  })();
})();
