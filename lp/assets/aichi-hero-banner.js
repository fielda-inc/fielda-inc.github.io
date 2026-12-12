// Keep the fixed link available once the reader has passed the opening offer.
(() => {
  const hero = document.querySelector('.aichi-estate-hero');
  const banner = document.querySelector('.lp-campaign-banner');
  if (!hero || !banner || !('IntersectionObserver' in window)) return;

  const updateBanner = bottom => banner.classList.toggle('is-past-hero', bottom <= 0);
  updateBanner(hero.getBoundingClientRect().bottom);
  new IntersectionObserver(([entry]) => updateBanner(entry.boundingClientRect.bottom)).observe(hero);
})();
