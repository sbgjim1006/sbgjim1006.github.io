(() => {
  'use strict';
  const form = document.querySelector('[data-search-index]');
  if (!form) return;
  const filters = form.closest('[data-search-filters]');
  const output = document.querySelector('[data-search-results]');
  const status = document.querySelector('[data-search-status]');
  const query = form.elements.q;
  const category = form.elements.category;
  let entries = [];
  const normalized = text => String(text).normalize('NFKC').toLocaleLowerCase();
  const empty = document.createElement('div');
  empty.className = 'empty-state';
  const heading = document.createElement('h3');
  heading.textContent = '還沒找到符合的文章';
  const suggestion = document.createElement('p');
  suggestion.textContent = '試試其他關鍵字，或選擇所有分類。';
  empty.append(heading, suggestion);
  function render() {
    const terms = normalized(query.value).trim().split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const entry of entries) {
      const show = (!category.value || category.value === entry.category)
        && terms.every(term => entry.text.includes(term));
      if (show) matches++;
      if (show !== entry.visible) {
        entry.row.style.display = show ? '' : 'none';
        entry.visible = show;
      }
    }
    status.textContent = `找到 ${matches} 篇文章`;
    if (matches) empty.remove();
    else if (!empty.isConnected) output.append(empty);
    const params = new URLSearchParams();
    if (query.value.trim()) params.set('q', query.value.trim());
    if (category.value) params.set('category', category.value);
    const search = params.size ? '?' + params : '';
    if (location.search !== search) history.replaceState(null, '', location.pathname + search);
  }
  fetch(form.dataset.searchIndex).then(response => {
    if (!response.ok) throw new Error('Search index unavailable');
    return response.json();
  }).then(data => {
    // Keep Eleventy's rendered cards (including date labels and reading time).
    // Match by URL so a stale cached search index cannot filter the wrong row.
    const byUrl = new Map(data.map(entry => [entry.url, entry]));
    const rows = output.querySelectorAll('.article-row');
    if (rows.length !== byUrl.size) throw new Error('Search index out of date');
    entries = Array.from(rows, row => {
      const entry = byUrl.get(row.querySelector('h3 a').getAttribute('href'));
      if (!entry) throw new Error('Search index out of date');
      const text = normalized([entry.title, entry.description, entry.text, ...entry.tags].join(' '));
      return { row, visible: true, category: entry.category, text };
    });
    const params = new URLSearchParams(location.search);
    query.value = params.get('q') || '';
    category.value = params.get('category') || '';
    if (filters) {
      filters.hidden = false;
      filters.open = Boolean(query.value || category.value);
    }
    form.hidden = false;
    form.addEventListener('submit', event => { event.preventDefault(); render(); });
    form.addEventListener('input', render);
    form.addEventListener('reset', () => { query.value = ''; category.value = ''; render(); });
    if (query.value || category.value) render();
  }).catch(() => { status.textContent = '搜尋暫時無法載入，下方仍可瀏覽所有文章。'; });
})();
