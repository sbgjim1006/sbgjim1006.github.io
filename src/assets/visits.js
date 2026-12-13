(() => {
  'use strict';
  const { origin } = document.currentScript.dataset;
  const slot = document.querySelector('[data-article-visits]');
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!slot || !canonical || location.origin !== origin || window.self !== window.top ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  const article = new URL(canonical.href);
  if (article.origin !== origin) return;

  function showCounter() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', showCounter);

    // One badge request records one hit and returns both counts.
    const path = article.pathname.replace(/\/$/, '');
    const badge = new URL(`https://hits.sh/${article.host}${path}.svg`);
    badge.search = new URLSearchParams({
      view: 'today-total', label: '今日 / 累計', style: 'flat-square',
      labelColor: '556366', color: 'edf2fa'
    });

    const image = new Image();
    image.alt = '今日與累計瀏覽次數';
    image.referrerPolicy = 'no-referrer';
    image.fetchPriority = 'low';
    image.decoding = 'async';
    slot.style.visibility = 'hidden';
    slot.hidden = false;
    image.onload = () => { slot.style.visibility = ''; };
    image.onerror = () => { slot.hidden = true; };
    slot.append(image);
    image.src = badge.href;
  }

  if (document.visibilityState === 'visible') showCounter();
  else document.addEventListener('visibilitychange', showCounter);
})();
