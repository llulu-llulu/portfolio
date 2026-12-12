// The static cover stays visible until its own vector layers are ready.
(() => {
  if (!('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function add(parent, tag, attrs = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  }
  const move = (node, transform) => node.setAttribute('transform', transform);
  const fade = (node, opacity) => node.setAttribute('opacity', opacity.toFixed(3));
  const wave = angle => 0.5 + 0.5 * Math.sin(angle);
  const glint = (parent, scale) => add(parent, 'use', { href: '#glint', transform: 'scale(' + scale + ')' });

  function compass(svg, face) {
    const rim = face.querySelector('[href="#pips"]').parentNode;
    const dial = face.querySelector('[href="#ticks"]').parentNode;
    const polar = add(rim, 'g');
    polar.append(...[...rim.children].filter(el => el !== polar));
    glint(add(polar, 'g', { transform: 'translate(177 0) scale(1 1.45)' }), .87);
    const scale = add(dial, 'g');
    scale.append(...dial.querySelectorAll('use, path'));

    // Keep the scan and dial in the same inclined plane as the original face.
    const wash = add(svg.querySelector('defs'), 'linearGradient', { id: 'wash', x2: 0, y2: 1 });
    for (const [offset, opacity] of [[0,0],[.65,.07],[1,.65]]) {
      add(wash, 'stop', { offset, 'stop-color': '#31efff', 'stop-opacity': opacity });
    }
    const scan = add(dial, 'g');
    add(scan, 'path', { d:'M0 0 55-96A111 111 0 0 1 111 0Z', fill:'url(#wash)' });
    add(scan, 'path', { d:'M0 0H118', stroke:'#81faff', 'stroke-width':1.7 });
    glint(add(scan, 'g', {transform:'translate(118 0)'}), .8);

    // Undo the illustration's foreshortening, pivot around the hub, then project again.
    const [shadow, , needle] = face.querySelectorAll('[href="#needle"]');
    const body = add(face, 'g');
    face.insertBefore(body, shadow);
    const tips = face.querySelectorAll('use[transform^="translate(115 -79)"], use[transform^="translate(-115 64)"]');
    body.append(shadow, shadow.nextElementSibling, needle.previousElementSibling, needle, ...tips);
    const stars = [...face.querySelectorAll(':scope > use[href="#glint"]')];

    return (t, hover, aim) => {
      move(polar, 'rotate(' + t * -13 + ')');
      move(scale, 'rotate(' + t * 7.5 + ')');
      move(scan, 'rotate(' + (t * 73 + 126) + ')');
      const angle = 20 * Math.sin(1.55*t) + 4 * Math.sin(3.1*t) + hover * (aim*54 + 13);
      move(body, 'translate(0 -8) scale(1 .69) rotate(' + angle + ') scale(1 1.449275) translate(0 8)');
      stars.forEach((star, i) => fade(star, .24 + .76 * wave(t*2.6 + i*2) ** 3));
    };
  }

  function orders(svg, face) {
    const trays = [...face.querySelectorAll('[href="#tray"]')];
    const chip = face.querySelector('[href="#chip"]');
    const [core, topEdge, middleEdge, baseEdge, frontEdge] = face.querySelectorAll(':scope > use[href="#glint"]');
    const levels = trays.map((tray, i) => {
      const y = Number(tray.getAttribute('y'));
      const layer = add(face, 'g');
      face.insertBefore(layer, tray);
      if (i === 2) layer.append(tray, chip.previousElementSibling, chip, chip.nextElementSibling, core, topEdge, frontEdge);
      else layer.append(tray, tray.nextElementSibling, i ? middleEdge : baseEdge);
      const lights = add(layer, 'g', {transform:'translate(0 ' + y + ')'});
      // Follow the front bevel, including the rounded corners.
      const track = add(lights, 'path', {
        d:'M-145 2Q-145 5-139 9L-14 79Q0 87 14 79L139 9Q145 5 145 2',
        stroke:'#fff7c3', 'stroke-width':2.6, 'stroke-linecap':'round',
        pathLength:100, 'stroke-dasharray':'12 114'
      });
      const leds = [22,30,38].map(x => add(lights, 'circle', {
        cx:x, cy:96-.56*x, r:6, fill:'url(#flash)'
      }));
      return {layer, track, leds};
    });
    const packets = [-183,183].map(x => {
      const node = add(face, 'g');
      glint(node, .61);
      return {x, node};
    });
    return (t, hover) => {
      levels.forEach(({layer, track, leds}, i) => {
        const lift = (1-i) * (7*Math.sin(t*1.65) + 6*hover) + 2.6*Math.sin(t*1.65 - i*.6);
        move(layer, 'translate(0 ' + lift + ')');
        const phase = (t*.43 + 1 - i*.19) % 1;
        track.setAttribute('stroke-dashoffset', 13 - phase*126);
        leds.forEach((led,k) => fade(led, wave(phase*12.57 - k*1.5) ** 2));
      });
      packets.forEach(({node,x},i) => {
        const y = (t*.48 + i*.5) % 1;
        move(node, 'translate(' + x + ' ' + (62 - y*123) + ')');
        fade(node, Math.sin(y*Math.PI));
      });
      fade(core, .23 + .77*wave(t*3.3));
    };
  }

  async function prepare(img, index) {
    const url = new URL(img.src);
    if (url.origin !== location.origin || !/\/assets\/(compass|order)-core\.svg$/.test(url.pathname)) return;
    const response = await fetch(url, {mode:'same-origin', redirect:'error'});
    if (!response.ok) return;
    const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    const svg = document.importNode(doc.documentElement, true);
    if (svg.localName !== 'svg') return;
    const draw = (img.closest('.agents') ? compass : orders)(svg, svg.querySelector(':scope > g'));

    // Both drawings have gradients and symbols with the same names.
    const prefix = 'instrument-' + index + '-';
    for (const el of svg.querySelectorAll('[id]')) el.id = prefix + el.id;
    for (const el of svg.querySelectorAll('[href], [fill], [stroke], [filter]')) {
      for (const name of ['href','fill','stroke','filter']) {
        const value = el.getAttribute(name);
        if (value?.startsWith(name === 'href' ? '#' : 'url(#')) el.setAttribute(name, value.replace('#','#'+prefix));
      }
    }
    svg.classList.add('instrument');
    svg.setAttribute('aria-hidden','true');
    draw(0,0,0);
    img.after(svg);
    img.hidden = true;
    return draw;
  }

  document.querySelectorAll(':is(.feature,.artifact):is(.agents, .orders) > img').forEach((img,index) => {
    const card = img.parentElement;
    let visible = false, loaded = false, draw, frame, last, t = 0;
    let active = 0, hover = 0, aim = 0, target = 0;
    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (now-last < (active ? 15 : 25)) return;
      const dt = Math.min(.06, (now-last)/1000);
      last = now;
      const ease = 1 - Math.exp(-dt*9);
      hover += (active-hover)*ease;
      aim += (target-aim)*ease;
      t += dt*(1 + hover*.66);
      draw(t, hover, aim);
    }
    function sync() {
      if (!visible || document.hidden || reduced.matches || document.documentElement.dataset.motion === 'paused' || document.querySelector('dialog[open]')) {
        cancelAnimationFrame(frame);
        frame = null;
      } else if (!loaded) {
        loaded = true;
        prepare(img,index).then(render => { draw = render; sync(); }).catch(() => {
          // The static image is also the fallback for blocked fetches and incompatible SVGs.
        });
      } else if (draw && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(card);
    card.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !frame) return;
      const rect = card.getBoundingClientRect();
      active = 1;
      target = (event.clientX-rect.left) / rect.width * 2 - 1;
    });
    card.addEventListener('pointerleave', () => { active = 0; });
    document.addEventListener('visibilitychange', sync);
    const dialogs = new MutationObserver(sync);
    document.querySelectorAll('dialog').forEach(el=>dialogs.observe(el,{attributeFilter:['open']}));
    new MutationObserver(sync).observe(document.documentElement, {attributeFilter:['data-motion']});
    reduced.addEventListener('change', sync);
  });
})();
