// The same visitor keeps the same opening on the Aichi advertising page.
(function () {
  'use strict';
  var root = document.documentElement;
  var preview = new URLSearchParams(location.search).get('rank_preview');
  var isPreview = preview === 'a' || preview === 'b';
  var assignmentKey = 'aichi_rank_v1'; // Preserve the visitor's original group.
  var experiment = 'aichi_rank_v2';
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
    if (variant === 'b') {
      var pick = document.querySelector('.lp-first-pick');
      var table = document.querySelector('#s-compare table');
      if (!pick || !table || !table.tHead || !table.tBodies.length) {
        delete root.dataset.aichiRank;
        return;
      }
      // Keep the same three companies, guarantee, official link and click tracking.
      var cell = table.tBodies[0].insertRow(0).insertCell(0);
      cell.colSpan = table.tHead.rows[0].cells.length;
      cell.className = 'aichi-ranking-pick-cell';
      cell.appendChild(pick);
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
