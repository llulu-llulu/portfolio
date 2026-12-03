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
    const icon = play.querySelector('.runtime-play-icon');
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
      steps.forEach((step,i) => { step.setAttribute('aria-pressed', String(i === index)); });
      nodes.forEach(node => {
        node.dataset.current = String(includesStep(node.dataset.at, index));
        node.dataset.source = String(includesStep(node.dataset.from, index));
      });
      edges.forEach(edge => { edge.dataset.current = String(includesStep(edge.dataset.at, index)); });
    }
    function sync() {
      clearTimeout(timer);
      const muted = motionOff();
      const running = !muted && wantsPlayback && inView && !document.hidden;
      diagram.dataset.playing = String(running);
      play.hidden = muted;
      icon.textContent = running ? 'Ⅱ' : '▶';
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
      index = i;
      display();
      sync();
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
      if (!wasRunning && index === last) { index = 0; display(); }
      wantsPlayback = !wasRunning;
      sync();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        sync();
      }, {threshold:0}).observe(diagram);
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
