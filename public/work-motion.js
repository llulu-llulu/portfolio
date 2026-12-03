/* Each cover keeps its static illustration; the extra layers follow the same scene. */
(() => {
  const gallery = document.querySelector('.work-spreads');
  if (!gallery) return;

  const entries = [...gallery.querySelectorAll('.folio-entry')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const svgNS = 'http://www.w3.org/2000/svg';

  function shape(name, attributes) {
    const element = document.createElementNS(svgNS, name);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
  }

  function addCompass() {
    const cover = gallery.querySelector('.compass-art');
    if (!cover) return;
    const dial = shape('svg', {class: 'wm-dial', viewBox: '0 0 400 400', 'aria-hidden': 'true'});
    const marks = shape('g', {class: 'wm-marks', fill:'none', stroke:'currentColor'});
    for (let degrees = 0; degrees < 360; degrees += 5) {
      const major = degrees % 30 === 0;
      marks.append(shape('path', {
        d: major ? 'M200 15v12' : 'M200 15v4',
        transform: 'rotate(' + degrees + ' 200 200)',
        'stroke-width': major ? 1.8 : 1
      }));
    }
    dial.append(marks);
    const sweep = shape('g', {class:'wm-dial-arm'});
    sweep.append(shape('path', {d:'M200 15A185 185 0 0 1 321 60',fill:'none',stroke:'currentColor','stroke-width':'2.8'}));
    sweep.append(shape('circle', {cx:200,cy:15,r:4,fill:'currentColor'}));
    dial.append(sweep);
    cover.prepend(dial);
  }

  function addRoute() {
    const map = gallery.querySelector('.map-sheet');
    if (!map) return;
    const route = shape('svg', {class:'wm-map-route',viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true'});
    const d='M14 78 L27 72 L24 57 L37 51 L42 62 L53 56 L51 50 L59 46';
    for (const cls of ['wm-route-underlay','wm-route-ink']) {
      route.append(shape('path', {class:cls,d,pathLength:'1',fill:'none','stroke-linecap':'round','stroke-linejoin':'round','vector-effect':'non-scaling-stroke'}));
    }
    route.append(shape('circle',{cx:14,cy:78,r:1.8,fill:'#fff6d8',stroke:'#21655b','stroke-width':1}));
    map.insertBefore(route, map.querySelector('b'));
  }

  function addContours() {
    const graph=gallery.querySelector('.strata-art svg');
    if (!graph) return;
    const pulse=shape('g', {class:'wm-wavefront','aria-hidden':'true'});
    const contours=[...graph.querySelectorAll('path')];
    contours.forEach((path, index)=>{
      const offset = index / contours.length;
      path.style.setProperty('--wm-delay', (-offset * 3.1).toFixed(2)+'s');
      if (index % 2) return;
      const highlight=shape('path',{d:path.getAttribute('d'),pathLength:1,fill:'none',stroke:'#eeffe8','stroke-width':'2.8','stroke-linecap':'round'});
      highlight.style.setProperty('--wm-delay', (-offset * 3.1).toFixed(2)+'s');
      pulse.append(highlight);
    });
    graph.append(pulse);
  }

  addCompass();
  addRoute();
  addContours();
  for (const entry of entries) entry.classList.add('wm-ready');

  function sync() {
    for (const entry of entries) {
      entry.toggleAttribute('data-work-playing', visible.has(entry) && !document.hidden && !reduce.matches && document.documentElement.dataset.motion !== 'paused');
    }
  }

  const observer = new IntersectionObserver(changes => {
    for (const change of changes) {
      if (change.isIntersecting) visible.add(change.target);
      else visible.delete(change.target);
    }
    sync();
  }, {threshold:0});
  for (const entry of entries) observer.observe(entry);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('portfolio:motion', sync);
  reduce.addEventListener('change', sync);
})();
