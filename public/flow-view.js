(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  for (const diagram of document.querySelectorAll('.runtime-flow')) {
    const panels = [...diagram.querySelectorAll('[data-panel]')];
    const steps = [...diagram.querySelectorAll('[data-flow-step]')];
    const nodes = [...diagram.querySelectorAll('.runtime-node')];
    const edges = [...diagram.querySelectorAll('.runtime-edge')];
    const play = diagram.querySelector('[data-flow-play]');
    if (!panels.length || steps.length !== panels.length || !play) continue;
    const label = play.querySelector('.runtime-play-label');
    const detail = !!diagram.closest('.inner-page');
    const reader = diagram.querySelector('.runtime-reader');
    let index = 0;
    let wantsPlayback = true;
    let inView = false;
    let timer;
    const last = panels.length - 1;
    const motionOff = () => {
      if (reduce.matches || document.documentElement.dataset.motion === 'paused') return true;
      try { return localStorage.getItem('wl-motion') === 'paused'; } catch { return false; }
    };
    const includesStep = (value, n) => value.split(' ').includes(String(n));
    function display() {
      diagram.dataset.step = String(index);
      panels.forEach((panel,i) => { panel.hidden = i !== index; });
      steps.forEach((step,i) => {
        step.setAttribute('aria-pressed', String(i === index));
        if (detail) step.toggleAttribute('data-visited', i < index);
      });
      [...nodes, ...edges].forEach(part => {
        part.dataset.current = String(includesStep(part.dataset.at, index));
        if (part.dataset.from !== undefined) part.dataset.source = String(includesStep(part.dataset.from, index));
        if (detail) part.toggleAttribute('data-visited', parseInt(part.dataset.at, 10) < index);
      });
    }
    function sync() {
      clearTimeout(timer);
      const muted = motionOff();
      const running = !muted && wantsPlayback && inView && !document.hidden;
      diagram.dataset.playing = String(running);
      play.hidden = muted;
      label.textContent = running ? diagram.dataset.pause : index === last ? diagram.dataset.replay : diagram.dataset.start;
      if (running) {
        timer = setTimeout(() => {
          if (index < last) {
            index++;
            display();
          } else {
            wantsPlayback = false;
          }
          sync();
        }, index === 0 ? 1450 : 3800);
      }
    }
    function choose(i) {
      wantsPlayback = false;
      if (detail) reader.setAttribute('aria-live', 'polite');
      index = i;
      display();
      sync();
    }
    if (detail) {
      // Nodes are pointer shortcuts for the corresponding keyboard-accessible buttons.
      reader.setAttribute('aria-atomic', 'true');
      for (const node of nodes) {
        const target = parseInt(node.dataset.at, 10);
        if (steps[target]) node.addEventListener('click', () => choose(target));
      }
    }
    steps.forEach((button,i) => {
      button.addEventListener('click', () => choose(i));
      button.addEventListener('keydown', event => {
        const next = {ArrowLeft:(i+last) % steps.length,ArrowRight:(i+1) % steps.length,Home:0,End:last}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        steps[next].focus();
        choose(next);
      });
    });
    play.addEventListener('click', () => {
      const wasRunning = diagram.dataset.playing === 'true';
      if (detail) reader.setAttribute('aria-live', 'off');
      if (!wasRunning && index === last) { index = 0; display(); }
      wantsPlayback = !wasRunning;
      sync();
    });
    if ('IntersectionObserver' in window) {
      const threshold = detail ? .25 : 0;
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= threshold;
        sync();
      }, {threshold}).observe(detail ? diagram.querySelector('.runtime-console') : diagram);
    } else {
      wantsPlayback = false;
      inView = true;
    }
    window.addEventListener('portfolio:motion', sync);
    window.addEventListener('storage', event => { if (event.key === 'wl-motion') sync(); });
    document.addEventListener('visibilitychange', sync);
    reduce.addEventListener('change', sync);
    diagram.classList.add('is-enhanced');
    diagram.querySelector('.runtime-controls').hidden = false;
    display();
    sync();
  }
})();
