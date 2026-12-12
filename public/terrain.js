// Parallel sections of a height field, drawn back to front for hidden-line removal.
(() => {
  const scene = document.querySelector('.terrain');
  if (!scene) return;
  const canvas = scene.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const root = document.documentElement;
  const controls = scene.querySelector('.terrain-controls');
  const choices = [...controls.children];
  let selected = 0, tilt = 0, target = 0, frame;
  const still = () => root.dataset.motion === 'paused';
  const bell = (x, z) => Math.exp(-x*x-z*z);
  function height(x,z) {
    if (selected === 1) {
      const r = Math.hypot((x-.52)*1.35,z-.46);
      return (119*Math.cos(20*r)+101)*Math.exp(-3.9*r*r);
    }
    if (selected === 2) {
      return 158*bell((x-.48)/.48,(z-.41)/.43)*(1+.54*Math.cos(15*x+7*z))
        +72*bell((x-.79)/.23,(z-.6)/.32);
    }
    const peak = 187*bell((x-.61+.072*Math.sin(7*z-2))/.136,(z-.39)/.29);
    const ridge = 151*bell((x-.324+.084*Math.cos(z*7))/.16,(z-.54)/.265);
    const shoulder = 128*bell((x-.824)/.15,(z-.53)/.32);
    const foot = 83*bell((x-.54+.13*Math.cos(z*5))/.17,(z-.8)/.19);
    const ripple = 11*Math.cos(25*x+z*6)+7*Math.sin(36*x-11*z)+6*Math.sin(46*x+17*z);
    return (peak+ridge+shoulder+foot+ripple*bell((x-.55)/.43,(z-.4)/.55))
      *(1+.038*Math.cos(31*x+19*z)+.026*Math.sin(51*x-6*z));
  }
  function draw() {
    const dark = root.dataset.theme === 'dark';
    const paper = getComputedStyle(scene).backgroundColor;
    const scale = canvas.width/800;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,800,480);
    const lines = canvas.clientWidth < 440 ? 75 : 109;
    ctx.lineWidth = canvas.clientWidth < 440 ? 1.95 : 1.35;
    ctx.lineJoin = 'round';
    const ink = ctx.createLinearGradient(0,50,0,435);
    ink.addColorStop(0,dark?'#b6dbff':'#123cdb');
    ink.addColorStop(.5,dark?'#76afff':'#2453f6');
    ink.addColorStop(.86,dark?'#5285fd':'#5889ff');
    ink.addColorStop(1,dark?'#4563c5':'#a1bbff');
    ctx.strokeStyle=ink;
    ctx.fillStyle=paper;
    for(let row=0; row<=lines; row++) {
      const z = row / lines;
      ctx.beginPath();
      for(let col=0; col<=196; col++) {
        const x = col/196;
        const h = height(x,z);
        const u = 400+(x-.5)*(700+200*z)+(z-.5)*(115+tilt*74);
        const v = 218+202*z+(x-.5)*(-63+tilt*26)+21*Math.sin(7*x+3*z)-h;
        ctx.lineTo(u,v);
      }
      ctx.stroke();
      ctx.lineTo(920,540);
      ctx.lineTo(-100,540);
      ctx.fill();
    }
  }
  function resize() {
    const w = Math.round(Math.min(2000, Math.max(800,canvas.clientWidth*devicePixelRatio*1.4)));
    canvas.width=w;
    canvas.height=Math.round(w*.6);
    draw();
  }
  function animate() {
    frame=null;
    tilt+=(target-tilt)*.16;
    if (Math.abs(target-tilt)<.01) tilt=target;
    else frame=requestAnimationFrame(animate);
    draw();
  }
  function aim(value) {
    target=value;
    if(!frame) frame=requestAnimationFrame(animate);
  }
  choices.forEach((button, index) => button.addEventListener('click', () => {
    selected=index;
    choices.forEach((choice,i)=>choice.setAttribute('aria-pressed',String(i===selected)));
    draw();
  }));
  controls.hidden=false;
  canvas.addEventListener('pointermove', event=>{
    if(event.pointerType==='mouse' && !still()) aim(2*event.offsetX/canvas.clientWidth-1);
  });
  canvas.addEventListener('pointerleave',()=>aim(0));
  window.addEventListener('portfolio:motion',()=>{
    if(still()) {
      cancelAnimationFrame(frame);
      frame=null;
      tilt=target=0;
      draw();
    }
  });
  new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['data-theme']});
  new ResizeObserver(resize).observe(scene);
  resize();
})();

for (const feature of document.querySelectorAll('.feature')) {
  const button=feature.querySelector('.demo-open');
  const dialog=feature.querySelector('dialog');
  if (!dialog?.showModal) continue;
  button.hidden=false;
  button.addEventListener('click',()=>dialog.showModal());
  dialog.addEventListener('click',event=>{
    if (event.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
  });
}
