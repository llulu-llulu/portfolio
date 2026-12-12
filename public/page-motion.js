(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const button = document.querySelector('.motion-toggle');
  let manual = root.dataset.motion === 'paused' && !reduced.matches;
  function readPreference() {
    try { manual = localStorage.getItem('wl-motion') === 'paused'; } catch {}
  }
  function apply() {
    const paused = manual || reduced.matches;
    root.dataset.motion = paused ? 'paused' : 'active';
    if (button) {
      button.hidden = reduced.matches;
      button.setAttribute('aria-pressed', String(paused));
      const action = paused ? button.dataset.resume : button.dataset.pause;
      button.setAttribute('aria-label', action);
      button.title = action;
      button.querySelector('.motion-pause').hidden = paused;
      button.querySelector('.motion-resume').hidden = !paused;
    }
    window.dispatchEvent(new CustomEvent('portfolio:motion', {detail:{paused}}));
  }
  readPreference();
  apply();
  reduced.addEventListener('change', apply);
  window.addEventListener('pageshow', () => { readPreference(); apply(); });
  button?.addEventListener('click', () => {
    manual = !manual;
    try { localStorage.setItem('wl-motion', manual ? 'paused' : 'active'); } catch {}
    apply();
  });
  const home = document.querySelector('.home-page');
  const thread = document.createElement('span');
  thread.className = 'reading-thread';
  thread.setAttribute('aria-hidden','true');
  document.querySelector('.site-header').append(thread);
  let pending = false;
  const links = [...document.querySelectorAll('.site-header .nav-link')];
  const sections = [...document.querySelectorAll('.intro,#projects,#about,#research,#notes')].map(el=>({
    el, link:links.find(a=>a.dataset.section===(el.id||'intro'))
  })).filter(s=>s.link);
  let selected = links[0];
  function updateProgress() {
    pending = false;
    const range = root.scrollHeight - innerHeight;
    thread.style.setProperty('--read', range > 0 ? String(Math.max(0,Math.min(1,scrollY/range))) : '0');
    if (!home) return;
    const mark = Math.min(220,innerHeight*.35);
    const current = sections.filter(s=>s.el.getBoundingClientRect().top <= mark).at(-1)?.link || links[0];
    if(selected!==current){
      selected.classList.remove('active');
      current.classList.add('active');
      selected=current;
    }
  }
  function scheduleProgress() {
    if (!pending) { pending = true; requestAnimationFrame(updateProgress); }
  }
  window.addEventListener('scroll', scheduleProgress, {passive:true});
  window.addEventListener('resize', scheduleProgress);
  window.addEventListener('pageshow', scheduleProgress);
  updateProgress();
  if (!('IntersectionObserver' in window)) return;
  const arrivals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (root.dataset.motion !== 'paused') entry.target.classList.add('motion-arrive');
      arrivals.unobserve(entry.target);
    }
  }, {threshold:.1});
  document.querySelectorAll('.inner-page [data-arrive], #about .section-head, #research .section-head, #notes .section-head, #notes .note-card, .contact-panel h2').forEach(el => arrivals.observe(el));
})();
