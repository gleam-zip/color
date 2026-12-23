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
})();
