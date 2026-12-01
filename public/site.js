(() => {
  const html = document.documentElement;
  const toggle = document.querySelector('.theme-toggle');
  const set = (v) => {
    html.dataset.theme = v;
    toggle?.setAttribute('aria-pressed', String(v === 'dark'));
    try { localStorage.setItem('wl-theme', v); } catch {}
  };
  toggle?.setAttribute('aria-pressed', String(html.dataset.theme === 'dark'));
  toggle?.addEventListener('click', () => set(html.dataset.theme === 'dark' ? 'light' : 'dark'));
  const menu = document.querySelector('.mobile-menu');
  const nav = document.querySelector('.nav-links');
  const close = () => { menu?.setAttribute('aria-expanded', 'false'); nav?.classList.remove('nav-open'); };
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('nav-open', open);
  });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
})();

for (const atlas of document.querySelectorAll('.atlas')) {
  const tabs = Array.from(atlas.querySelectorAll('[data-map-tab]'));
  function select(tab) {
    for (const item of tabs) item.setAttribute('aria-pressed', String(item === tab));
    for (const view of atlas.querySelectorAll('[data-map-view]')) {
      view.hidden = view.dataset.mapView !== tab.dataset.mapTab;
    }
  }
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const offset = event.key === 'ArrowLeft' ? -1 : 1;
      const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs.at(-1) : tabs[(index + offset + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  }
}

for (const atlas of document.querySelectorAll('.atlas')) {
  const toggle = atlas.querySelector('.wire-toggle');
  if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const active = toggle.getAttribute('aria-pressed') !== 'true';
      toggle.setAttribute('aria-pressed', String(active));
      atlas.dataset.wire = String(active);
    });
  }
  const pointerMotion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  for (const stage of atlas.querySelectorAll('.model-stage')) {
    stage.addEventListener('pointermove', event => {
      if (!pointerMotion.matches || event.pointerType === 'touch') return;
      const bounds = stage.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      stage.style.setProperty('--tilt-x', (-y * 12).toFixed(2) + 'deg');
      stage.style.setProperty('--tilt-y', (x * 15).toFixed(2) + 'deg');
    });
    stage.addEventListener('pointerleave', () => {
      stage.style.removeProperty('--tilt-x');
      stage.style.removeProperty('--tilt-y');
    });
  }
}

for (const studio of document.querySelectorAll('.qa-studio')) {
  const play = studio.querySelector('.qa-play');
  const rows = [...studio.querySelectorAll('.receipts li')];
  const hint = studio.querySelector('.qa-wait');
  const answer = studio.querySelector('.qa-answer');
  const label = play.querySelector('b');
  let timer;
  const finish = () => {
    clearTimeout(timer);
    rows.forEach(row => row.classList.add('read'));
    studio.dataset.state = 'done';
    hint.hidden = true;
    answer.hidden = false;
    label.textContent = play.dataset.replay;
  };
  const picker = studio.querySelector('.scenario-picker');
  const select = picker.querySelector('select');
  picker.hidden = false;
  select.addEventListener('change', () => {
    const option = select.selectedOptions[0];
    rows[1].querySelector('strong').textContent = option.dataset.voucher;
    answer.firstChild.textContent = option.dataset.answer;
    finish();
  });
  studio.dataset.state = 'ready';
  play.hidden = false;
  hint.hidden = false;
  answer.hidden = true;
  play.addEventListener('click', () => {
    if (studio.dataset.state === 'playing' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    studio.dataset.state = 'playing';
    label.textContent = play.dataset.skip;
    hint.hidden = false;
    answer.hidden = true;
    hint.textContent = document.documentElement.lang.startsWith('zh') ? '正在读取示例证据…' : 'Reading sample evidence…';
    rows.forEach(row => row.classList.remove('read'));
    let index = 0;
    const advance = () => {
      if (index === rows.length) { finish(); return; }
      rows[index++].classList.add('read');
      timer = setTimeout(advance, 650);
    };
    advance();
  });
}
