(() => {
  const root = document.documentElement;
  const hero = document.querySelector('.intro');
  if (!hero) return;
  const ribbon = document.querySelector('.tool-ribbon');
  const roles = [...hero.querySelectorAll('.specialties i')];
  const canvas = hero.querySelector('.constellations');
  const ctx = canvas.getContext('2d');
  const animated = [hero,ribbon,document.querySelector('#research'),document.querySelector('.contact-panel')];
  const visible = new Set();
  let frame = 0, last = 0, clock = 0, w = 0, h = 0;
  let stars = [], pointer = null, activeRole = -1;
  let dark = root.dataset.theme === 'dark';
  const stopped = () => root.dataset.motion === 'paused';
  const random = (i) => {
    const v = Math.sin(i*83.37 + 411.21)*14352.917;
    return v - Math.floor(v);
  };

  function role(index) {
    if (activeRole === index) return;
    activeRole = index;
    roles.forEach((el,i) => el.classList.toggle('is-current', i === index));
    roles[0].parentElement.classList.add('roles-ready');
  }

  function resize() {
    if (!ctx) return;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio,1.5);
    canvas.width = Math.round(w*ratio);
    canvas.height = Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    stars = Array.from({length: Math.min(590,Math.round(w*h/1840))}, (_,i) => ({
      x: random(i+10)*w, y: random(i+1726)*h, depth:.18+random(i+830)*.82,
      size:.36+1.14*Math.pow(random(i+2587),5), phase:random(i+4644)*6.28
    }));
    draw();
  }

  function comet(offset) {
    const cycle = clock/4.7 + offset;
    const step = (cycle % 1) * 3.3;
    if (step > 1) return;
    const start = random(Math.floor(cycle)+offset);
    const length = Math.min(210,w*.23);
    const x = w*(.22+.85*start)-step*length*2.1;
    const y = h*(.02+.52*random(start)) + step*length*1.35;
    const alpha = .85*Math.sin(step*Math.PI);
    const shade = ctx.createLinearGradient(x,y,x+length,y-length*.64);
    shade.addColorStop(0,dark?'#f5fdff':'#4964ff');
    shade.addColorStop(.17,dark?'#8fb7ff99':'#5581ff88');
    shade.addColorStop(1,'#7184ff00');
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = shade;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x+length,y-length*.64);
    ctx.stroke();
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#7ab2ff';
    ctx.fillStyle = dark?'#effbff':'#3246f0';
    ctx.beginPath();
    ctx.arc(x,y,1.8,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function draw() {
    if (!ctx || !w || !h) return;
    const cursor = stopped()?null:pointer;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = dark?'#c9ddff':'#3853cb';
    for (const star of stars) {
      const d = star.depth;
      const x = (star.x + clock*5.2*d) % w + (cursor ? (cursor.x/w-.5)*24*d:0);
      const y = (star.y + clock*1.7*d) % h + (cursor ? (cursor.y/h-.5)*16*d:0);
      const alpha = (.45+.33*Math.cos(star.phase+clock*(1.2+d))) * d;
      const reach = cursor ? Math.max(0,1-Math.hypot(x-cursor.x,y-cursor.y)/115) : 0;
      ctx.globalAlpha = Math.min(1,alpha*(dark?.92:.58)+reach);
      ctx.beginPath();
      ctx.arc(x,y,star.size+reach*1.75,0,Math.PI*2);
      ctx.fill();
      if (star.size>1.36 && d>.66) {
        ctx.fillRect(x-4,y-.45,8,.9);
        ctx.fillRect(x-.45,y-4,.9,8);
      }
      if (reach>0) {
        ctx.strokeStyle = dark?'#7caeff':'#375bfb';
        ctx.globalAlpha = reach*.48;
        ctx.lineWidth = .8;
        ctx.beginPath();
        ctx.moveTo(x,y);
        ctx.lineTo(cursor.x,cursor.y);
        ctx.stroke();
      }
    }
    if (!stopped()) { comet(.04); comet(.57); }
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now-last < 32) return;
    clock += Math.min(.07,(now-last)/1000);
    last = now;
    role(Math.floor(clock/4.4)%roles.length);
    draw();
  }
  function sync() {
    const sleep = document.hidden || !!document.querySelector('dialog[open]');
    for (const el of animated) el.classList.toggle('is-sleeping',sleep || !visible.has(el));
    if (stopped() || sleep || !visible.has(hero)) {
      cancelAnimationFrame(frame);
      frame = 0;
      if (stopped()) { role(0); draw(); }
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    sync();
  });
  animated.forEach(el=>observer.observe(el));
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!stopped()) entry.target.classList.add('reveal');
      reveal.unobserve(entry.target);
    }
  },{ threshold:.08 });
  document.querySelectorAll('.feature, .more-work a, #about .panel, .research-panel, .contact-panel').forEach(el => {
    const order = [...el.parentElement.children].indexOf(el);
    el.style.setProperty('--lag',Math.min(order,2)*95+'ms');
    reveal.observe(el);
  });
  hero.addEventListener('pointermove',e => {
    if (stopped() || e.pointerType!=='mouse') return;
    const r=canvas.getBoundingClientRect();
    pointer={x:e.clientX-r.left,y:e.clientY-r.top};
  });
  hero.addEventListener('pointerleave',()=>{pointer=null;});
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(()=>{
    dark=root.dataset.theme==='dark';
    draw();
  }).observe(root,{attributeFilter:['data-theme']});
  const modals = new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(el => modals.observe(el,{attributeFilter:['open']}));
  window.addEventListener('portfolio:motion',sync);
  document.addEventListener('visibilitychange',sync);
  role(0);
  sync();
})();
