(() => {
  'use strict';
  const { origin } = document.currentScript.dataset;
  if (location.origin !== origin || window.self !== window.top ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  function badge(path, view, label) {
    const url = new URL(`https://hits.sh/${location.host}${path}.svg`);
    url.search = new URLSearchParams({
      view, label, style: 'flat-square', labelColor: '556366', color: 'edf2fa'
    });
    return url.href;
  }

  function display(slot, url, alt) {
    const image = new Image();
    image.alt = alt;
    image.referrerPolicy = 'no-referrer';
    image.fetchPriority = 'low';
    image.decoding = 'async';
    slot.style.visibility = 'hidden';
    slot.hidden = false;
    image.onload = () => { slot.style.visibility = ''; };
    image.onerror = () => {
      if (slot.hasAttribute('data-site-visits')) {
        slot.textContent = '全站瀏覽次數暫時無法顯示';
        slot.style.visibility = '';
      } else {
        slot.hidden = true;
      }
    };
    slot.append(image);
    image.src = url;
  }

  function recordPage() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', recordPage);

    // The homepage image itself records a hit. Use the same key on every other page.
    const total = badge('/site-total', 'today-total', '全站瀏覽 今日 / 累計');
    const home = document.querySelector('[data-site-visits]');
    if (home) {
      display(home, total, '全站今日與累計瀏覽次數');
    } else {
      fetch(total, {
        mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer',
        cache: 'no-store', priority: 'low', keepalive: true
      }).catch(() => {});
    }

    // Preserve the existing per-article counter independently of the site total.
    const article = document.querySelector('[data-article-visits]');
    const canonical = document.querySelector('link[rel="canonical"]');
    if (!article || !canonical) return;
    const url = new URL(canonical.href);
    if (url.origin !== origin) return;
    const path = url.pathname.replace(/\/$/, '');
    display(article, badge(path, 'today-total', '今日 / 累計'), '今日與累計瀏覽次數');
  }

  if (document.visibilityState === 'visible') recordPage();
  else document.addEventListener('visibilitychange', recordPage);
})();
