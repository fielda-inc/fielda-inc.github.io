// Run in the head before GA4 so the first paint uses this browser's assigned hero.
(function () {
  'use strict';
  if (!/^\/lp\/aichi(?:\/index\.html|\/)?$/.test(location.pathname)) return;

  var root = document.documentElement;
  var preview = new URLSearchParams(location.search).get('rank_preview');
  if (preview === 'a' || preview === 'b') {
    root.dataset.aichiFv = preview;
    var measurementId = document.currentScript && document.currentScript.dataset.ga4;
    if (measurementId) window['ga-disable-' + measurementId] = true;
    return;
  }

  root.dataset.aichiFv = 'a';
  if (location.hostname !== 'hajimete-tokusyuseisou.com') return;
  var experiment = 'aichi_fv_v1';
  var variant;
  try {
    variant = localStorage.getItem(experiment);
    if (variant !== 'a' && variant !== 'b') {
      variant = Math.random() < 0.5 ? 'a' : 'b';
      localStorage.setItem(experiment, variant);
    }
  } catch (_) {
    return; // Show A without including an unassigned visitor in the comparison.
  }
  root.dataset.aichiFv = variant;

  function record(action, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', experiment + '_' + variant + '_' + action, params);
      return true;
    }
    return false;
  }

  var seen = false;
  var hero;
  var observer;
  var navigation = window.performance && window.performance.getEntriesByType && window.performance.getEntriesByType('navigation')[0];
  var positionReady = !location.hash && !(navigation && ['back_forward', 'reload'].includes(navigation.type));

  function checkView() {
    if (seen || !positionReady || document.visibilityState !== 'visible') return;
    hero = hero || document.querySelector('.lp-fv-visual');
    if (!hero) return;
    var rect = hero.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0 || rect.bottom <= 0 || rect.top >= window.innerHeight ||
        rect.right <= 0 || rect.left >= window.innerWidth) return;
    seen = record('view', { transport_type: 'beacon' });
    if (!seen) return;
    if (observer) observer.disconnect();
    document.removeEventListener('visibilitychange', checkView);
    window.removeEventListener('scroll', checkView);
    window.removeEventListener('resize', checkView);
  }

  function watchHero() {
    positionReady = true;
    if (seen) return;
    hero = document.querySelector('.lp-fv-visual');
    if (!hero) return;
    document.addEventListener('visibilitychange', checkView);
    if (window.IntersectionObserver) {
      observer = new window.IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) checkView();
      }, { threshold: [0, 0.001] });
      observer.observe(hero);
    } else {
      window.addEventListener('scroll', checkView, { passive: true });
      window.addEventListener('resize', checkView);
    }
    checkView();
  }

  if (positionReady) {
    document.addEventListener('DOMContentLoaded', watchHero, { once: true });
  } else {
    // Initial anchor navigation can still be smoothly scrolling after pageshow.
    window.addEventListener('pageshow', function () {
      var previousY = window.scrollY;
      var stillFrames = 0;
      function afterScroll() {
        stillFrames = window.scrollY === previousY ? stillFrames + 1 : 0;
        previousY = window.scrollY;
        if (stillFrames >= 2) watchHero();
        else window.requestAnimationFrame(afterScroll);
      }
      window.requestAnimationFrame(afterScroll);
    }, { once: true });
  }

  function recordOutbound(event) {
    if (document.visibilityState !== 'visible' || (event.type === 'auxclick' && event.button !== 1)) return;
    var link = event.target.closest && event.target.closest('a[data-rank-one-outbound][data-company="clean-estate"]');
    if (!link || !/^(?:www\.)?clean-estate\.co\.jp$/.test(link.hostname)) return;
    // A visitor can follow a link before the first observer callback.
    checkView();
    if (seen) record('outbound', { placement: link.dataset.cta || 'content', transport_type: 'beacon' });
  }
  document.addEventListener('click', recordOutbound);
  document.addEventListener('auxclick', recordOutbound);
})();
