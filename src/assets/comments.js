(() => {
  'use strict';
  const { origin, repo, repoId, category, categoryId } = document.currentScript.dataset;
  const section = document.getElementById('comments');
  const status = section.querySelector('[data-comments-status]');

  function notice(message) {
    status.textContent = message;
    status.hidden = false;
  }
  if (location.origin !== origin) {
    notice('本機預覽不載入留言，請到正式網站查看。');
    return;
  }

  // Display a readable fallback if the GitHub App is removed or access is revoked.
  window.addEventListener('message', event => {
    if (event.origin !== 'https://giscus.app' || !event.source ||
        event.source !== section.querySelector('.giscus-frame')?.contentWindow) return;
    const error = event.data?.giscus?.error;
    if (typeof error === 'string' && error.includes('giscus is not installed')) {
      section.querySelector('.giscus').hidden = true;
      notice('留言功能尚未啟用，請先至 GitHub Discussions 查看討論。');
    }
  });

  function load() {
    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.crossOrigin = 'anonymous';
    script.async = true;
    Object.assign(script.dataset, {
      repo, repoId, category, categoryId, mapping: 'pathname', strict: '1',
      reactionsEnabled: '1', emitMetadata: '0', inputPosition: 'top',
      theme: 'light', lang: 'zh-TW', loading: 'lazy'
    });
    script.onerror = () => notice('暫時無法載入留言區，請稍後重試。');
    section.append(script);
  }

  // A login callback must be processed immediately, even on long articles.
  if (!('IntersectionObserver' in window) || new URLSearchParams(location.search).has('giscus')) {
    load();
  } else {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      load();
    }, { rootMargin: '500px 0px' });
    observer.observe(section);
  }
})();
