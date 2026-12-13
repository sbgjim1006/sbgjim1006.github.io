(() => {
  'use strict';
  const { code, origin } = document.currentScript.dataset;
  if (location.origin !== origin || window.self !== window.top ||
      !/^[a-z0-9][a-z0-9-]{0,62}$/i.test(code) ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  const endpoint = `https://${code}.goatcounter.com`;
  const path = encodeURIComponent(new URL(document.querySelector('link[rel="canonical"]').href).pathname);
  const options = { credentials: 'omit', referrerPolicy: 'no-referrer', priority: 'low' };
  function record() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', record);
    // GoatCounter's pixel protocol. Do not include the search, fragment or referring URL.
    fetch(`${endpoint}/count?p=${path}`, {
      ...options, mode: 'no-cors', cache: 'no-store', keepalive: true
    }).catch(() => {});

    const label = document.querySelector('[data-article-visits]');
    if (!label) return;
    fetch(`${endpoint}/counter/${path}.json`, options)
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (typeof data?.count !== 'string' || !/^\d[\d,.\s]*$/.test(data.count)) return;
        label.textContent = `累計造訪 ${data.count} 次`;
        label.hidden = false;
      }).catch(() => {}); // No placeholder count when the service is unavailable.
  }
  if (document.visibilityState === 'visible') record();
  else document.addEventListener('visibilitychange', record);
})();
