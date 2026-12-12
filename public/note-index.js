(() => {
  const journal = document.querySelector('.journal');
  if (!journal) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const input = journal.querySelector('input');
  const filters = [...journal.querySelectorAll('button[data-topic]')];
  const empty = journal.querySelector('.journal-empty');
  const status = journal.querySelector('[role="status"]');
  const language = document.querySelector('a.language');
  const normalize = text => text.normalize('NFKC').toLowerCase();
  const entries = [...journal.querySelectorAll('li[data-search]')].map(row => ({
    row, text: normalize(row.dataset.search),
  }));
  let topic = '';

  function filter() {
    const query = input.value.trim();
    const terms = normalize(query).split(/\s+/);
    let count = 0;
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button.dataset.topic === topic));
    }
    for (const { row, text } of entries) {
      row.hidden = Boolean(topic && row.dataset.topic !== topic) || !terms.every(term => text.includes(term));
      if (!row.hidden) count++;
    }
    empty.hidden = count !== 0;
    status.textContent = zh ? `${count} 篇` : `${count} ${count === 1 ? 'note' : 'notes'}`;

    // Keep Back useful by replacing this list entry instead of recording every keystroke.
    const url = new URL(location.href);
    const alternate = language && new URL(language.href);
    for (const target of [url, alternate]) {
      if (!target) continue;
      for (const [key, value] of [['topic', topic], ['q', query]]) {
        if (value) target.searchParams.set(key, value);
        else target.searchParams.delete(key);
      }
    }
    if (alternate) language.href = alternate.href;
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    const requested = params.get('topic');
    topic = filters.some(button => button.dataset.topic === requested) ? requested : '';
    input.value = params.get('q') || '';
    filter();
  }

  input.addEventListener('input', filter);
  for (const button of filters) {
    button.addEventListener('click', () => {
      topic = button.dataset.topic;
      filter();
    });
  }
  empty.querySelector('button').addEventListener('click', () => {
    input.value = topic = '';
    filter();
    input.focus();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  window.addEventListener('popstate', restore);
  journal.querySelector('.journal-controls').hidden = false;
  restore();
})();
