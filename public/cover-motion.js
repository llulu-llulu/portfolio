(() => {
  const cover = document.querySelector('.field-cover');
  if (!cover) return;
  const object = cover.querySelector('.field-object');
  const title = cover.querySelector('.field-heading h1');
  if (!object || !title) return;

  const svgNS = 'http://www.w3.org/2000/svg';
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 740px)');
  const clamp = value => Math.min(1, Math.max(0, value));

  // The arcs share a focal point with the interactive object. Their front halves
  // are drawn above it so the ribbons appear to pass through the same volume.
  function orbitPath(radius, height, tilt, from = 0, to = 1) {
    const points = [];
    const angle = tilt * Math.PI / 180;
    for (let step = 0; step <= 144; step++) {
      const t = (from + (to - from) * step / 144) * Math.PI * 2;
      const x = radius * Math.cos(t);
      const y = height * Math.sin(t) + 7 * Math.sin(2 * t + .7);
      const screenX = 500 + x * Math.cos(angle) - y * Math.sin(angle);
      const screenY = 350 + x * Math.sin(angle) + y * Math.cos(angle);
      points.push((step ? 'L' : 'M') + screenX.toFixed(1) + ' ' + screenY.toFixed(1));
    }
    return points.join(' ');
  }

  function svgLayer(layer) {
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 1000 700');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('class', 'cover-orbits cover-orbits--' + layer);
    return svg;
  }
  function line(parent, path, className) {
    const item = document.createElementNS(svgNS, 'path');
    item.setAttribute('class', className);
    item.setAttribute('d', path);
    item.setAttribute('pathLength', '100');
    item.setAttribute('vector-effect', 'non-scaling-stroke');
    parent.append(item);
    return item;
  }

  const far = svgLayer('far');
  const near = svgLayer('near');
  for (let lane = 0; lane < 5; lane++) {
    const radius = 423 + lane * 12;
    const height = 95 + lane * 3;
    const tilt = -23 + lane * .35;
    const path = orbitPath(radius, height, tilt);
    line(far, path, 'orbit-thread');
    if (lane === 0 || lane === 3) {
      line(far, path, 'orbit-packet orbit-packet--' + lane);
    }
    if (lane === 0 || lane === 2) {
      const arc = orbitPath(radius, height, tilt, .11, .36);
      line(near, arc, 'orbit-frontline');
    }
  }
  const hairline = orbitPath(405, 185, 23);
  line(far, hairline, 'orbit-guide');
  line(far, hairline, 'orbit-packet orbit-packet--outer');
  object.prepend(far);
  object.append(near);

  const fullName = title.textContent.trim();
  const words = fullName.split(/\s+/);
  title.setAttribute('aria-label', fullName);
  title.replaceChildren();
  words.forEach((word, i) => {
    if (i) title.append(' ');
    const span = document.createElement('span');
    span.className = 'field-name-word';
    span.setAttribute('aria-hidden', 'true');
    span.style.setProperty('--word-delay', (i * 90) + 'ms');
    span.textContent = word;
    title.append(span);
  });
  cover.classList.add('has-cover-motion');
  if (!motionPreference.matches && document.documentElement.dataset.motion !== 'paused') {
    cover.classList.add('cover-entering');
    window.setTimeout(() => cover.classList.remove('cover-entering'), 1100);
  }

  let visible = true;
  let scrollFrame = 0;
  function running() {
    return visible && !document.hidden && !motionPreference.matches &&
      document.documentElement.dataset.motion !== 'paused';
  }
  function drawParallax() {
    scrollFrame = 0;
    if (!running()) return;
    const bounds = cover.getBoundingClientRect();
    const fraction = clamp(-bounds.top / Math.max(1, bounds.height));
    const small = compact.matches;
    cover.style.setProperty('--name-travel-x', (-fraction * (small ? 9 : 55)).toFixed(1) + 'px');
    cover.style.setProperty('--name-travel-y', (fraction * (small ? 7 : 88)).toFixed(1) + 'px');
    cover.style.setProperty('--art-travel-y', (fraction * (small ? 13 : 116)).toFixed(1) + 'px');
    cover.style.setProperty('--caption-travel-y', (-fraction * (small ? 4 : 20)).toFixed(1) + 'px');
  }
  function requestDraw() {
    if (!scrollFrame && running()) scrollFrame = requestAnimationFrame(drawParallax);
  }
  function refresh() {
    cover.classList.toggle('cover-running', running());
    if (running()) requestDraw();
    else if (scrollFrame) { cancelAnimationFrame(scrollFrame); scrollFrame = 0; }
  }
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    refresh();
  }).observe(cover);
  window.addEventListener('scroll', requestDraw, {passive:true});
  window.addEventListener('resize', requestDraw, {passive:true});
  window.addEventListener('portfolio:motion', refresh);
  document.addEventListener('visibilitychange', refresh);
  motionPreference.addEventListener('change', refresh);
  refresh();
})();
