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
