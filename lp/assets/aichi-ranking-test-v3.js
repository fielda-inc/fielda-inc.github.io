// The same visitor keeps the same guarantee CTA on the Aichi advertising page.
(function () {
  'use strict';
  var root = document.documentElement;
  var preview = new URLSearchParams(location.search).get('rank_preview');
  var isPreview = preview === 'a' || preview === 'b';
  var assignmentKey = 'aichi_rank_v1'; // Preserve the visitor's original group.
  var experiment = 'aichi_rank_v3';
  var variant = preview;
  if (isPreview) {
    window['ga-disable-' + document.currentScript.dataset.ga4] = true;
  } else {
    try {
      variant = localStorage.getItem(assignmentKey);
      if (variant !== 'a' && variant !== 'b') {
        variant = Math.random() < 0.5 ? 'a' : 'b';
        localStorage.setItem(assignmentKey, variant);
      }
    } catch (_) {
      return; // Show the original page when a stable assignment cannot be saved.
    }
  }
  root.dataset.aichiRank = variant;

  function record(action) {
    if (!isPreview && typeof window.gtag === 'function') {
      window.gtag('event', experiment + '_' + variant + '_' + action, { transport_type: 'beacon' });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var action = document.querySelector('.aichi-quick-action a[data-rank-one-outbound]');
    if (!action) return;
    if (variant === 'b') {
      var label = 'クリーンエステートの再脱臭条件を見る';
      action.querySelector('span').textContent = label;
      action.setAttribute('aria-label', label + '（公式サイトを別タブで開きます）');
    }
    if (isPreview) return;
    if (typeof window.clarity === 'function') window.clarity('set', experiment, variant);
    record('view');
    function recordOutbound(event) {
      if (event.type === 'auxclick' && event.button !== 1) return;
      if (event.target.closest && event.target.closest('a[data-rank-one-outbound]')) record('outbound');
    }
    document.addEventListener('click', recordOutbound);
    document.addEventListener('auxclick', recordOutbound);
  });
})();
