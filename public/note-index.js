(() => {
  const art = document.querySelector('.journal-art');
  if (art && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => art.classList.toggle('is-sleeping', !entry.isIntersecting));
    observer.observe(art);
  }
  const reader = document.querySelector('.journal-reader');
  if (reader) {
    const links = [...reader.querySelectorAll('.reader-toc a')];
    const parts = links.map(link => document.getElementById(link.hash.slice(1)));
    const language = document.querySelector('a.language');
    const back = reader.querySelector('.reader-back');
    if (document.referrer) {
      const previous = new URL(document.referrer);
      if (previous.origin === location.origin && previous.pathname === back.pathname) {
        back.search = previous.search;
      }
    }
    let selected = -1;
    const update = () => {
      // A short article can reach the bottom before its last heading reaches the top.
      const target = links.findIndex(link => link.hash === location.hash);
      const tops = parts.map(part => part.getBoundingClientRect().top);
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 24;
      let current = Math.max(0, tops.findLastIndex(top => top <= 150));
      if (bottom) current = links.length - 1;
      if (target >= 0 && tops[target] >= 76 && tops[target] < innerHeight && (bottom || tops[target] < 150)) {
        current = target;
      }
      if (selected === current) return;
      selected = current;
      links.forEach((link,i) => {
        if (i === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };
    const syncLanguage = () => {
      if (language) language.hash = links.some(link => link.hash === location.hash) ? location.hash : '';
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('hashchange', () => { syncLanguage(); update(); });
    syncLanguage();
    update();
    return;
  }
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
    journal.dataset.topic = topic;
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
