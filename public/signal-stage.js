for (const stage of document.querySelectorAll('.signal-stage')) {
  const tabs = [...stage.querySelectorAll('.signal-tab')];
  const views = [...stage.querySelectorAll('.signal-view')];
  const play = stage.querySelector('.signal-play');
  const next = stage.querySelector('.signal-next');
  const label = play.querySelector('.signal-action-label');
  const icon = play.querySelector('.signal-play-icon');
  let activeView = views[0];
  let nodes = [...activeView.querySelectorAll('.signal-node')];
  let position = 0;
  let timer;

  function render() {
    const current = nodes[position];
    const atEnd = position === nodes.length - 1;
    nodes.forEach(node => node.setAttribute('aria-pressed', String(node === current)));
    for (const path of activeView.querySelectorAll('[data-route]')) {
      const destination = Number(path.dataset.route);
      path.classList.toggle('is-visited', destination <= position);
      path.classList.toggle('is-current', destination === position);
    }
    const number = String(position + 1).padStart(2, '0');
    activeView.querySelector('.signal-counter').textContent = number + ' / 0' + nodes.length;
    activeView.querySelector('.signal-current').textContent = current.dataset.title;
    activeView.querySelector('.signal-description').textContent = current.dataset.detail;
    const running = timer !== undefined;
    stage.dataset.running = String(running);
    icon.textContent = running ? 'Ⅱ' : '▶';
    label.textContent = running ? stage.dataset.pause : atEnd ? stage.dataset.replay : stage.dataset.play;
    next.disabled = atEnd;
  }

  function stop() {
    clearInterval(timer);
    timer = undefined;
  }

  function selectStep(index) {
    stop();
    position = index;
    render();
  }

  tabs.forEach(tab => tab.addEventListener('click', () => {
    const flow = tab.dataset.select;
    if (stage.dataset.flow === flow) return;
    stage.dataset.flow = flow;
    tabs.forEach(item => item.setAttribute('aria-pressed', String(item === tab)));
    activeView = views.find(view => view.dataset.view === flow);
    views.forEach(view => { view.hidden = view !== activeView; });
    nodes = [...activeView.querySelectorAll('.signal-node')];
    selectStep(0);
  }));

  const canTilt = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  for (const view of views) {
    const map = view.querySelector('.signal-map');
    map.addEventListener('pointermove', event => {
      if (!canTilt.matches || event.pointerType === 'touch') return;
      const bounds = map.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      map.style.setProperty('--board-yaw', (x * 7).toFixed(2) + 'deg');
      map.style.setProperty('--board-pitch', (-y * 5).toFixed(2) + 'deg');
    });
    map.addEventListener('pointerleave', () => {
      map.style.removeProperty('--board-yaw');
      map.style.removeProperty('--board-pitch');
    });
    for (const node of view.querySelectorAll('.signal-node')) {
      node.addEventListener('click', () => selectStep(Number(node.dataset.node)));
      node.addEventListener('keydown', event => {
        const index = Number(node.dataset.node);
        const keys = {
          Enter: index, ' ': index, Home: 0, End: nodes.length - 1,
          ArrowLeft: (index + nodes.length - 1) % nodes.length,
          ArrowRight: (index + 1) % nodes.length
        };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        selectStep(keys[event.key]);
        nodes[position].focus();
      });
    }
  }

  play.addEventListener('click', () => {
    if (timer !== undefined) {
      stop();
    } else {
      if (position === nodes.length - 1) position = 0;
      timer = setInterval(() => {
        position++;
        if (position === nodes.length - 1) stop();
        render();
      }, 1150);
    }
    render();
  });
  next.addEventListener('click', () => selectStep(Math.min(position + 1, nodes.length - 1)));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer !== undefined) {
      stop();
      render();
    }
  });
  stage.querySelector('.signal-tabs').hidden = false;
  stage.querySelector('.signal-controls').hidden = false;
  render();
}
