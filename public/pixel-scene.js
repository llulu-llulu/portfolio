// Paint a miniature pixel city once per resize. Only the lights, traffic and water move.
(() => {
  const root = document.documentElement;
  const seed = start => () => {
    start = (Math.imul(start,1664525) + 1013904223) >>> 0;
    return start/4294967296;
  };
  for(const canvas of document.querySelectorAll('.pixel-city')) {
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    const poster = document.createElement('canvas');
    const c = poster.getContext('2d');
    const archive=canvas.classList.contains('summits');
    const home=canvas.classList.contains('home-city');
    const footer=canvas.classList.contains('last-city');
    const stars=[], lights=[];
    const PI = Math.PI;
    let w,h,night,sun,sea,visible=true,time=0,frame=0,then=0;
    const rect = (target,x,y,b,d,color) => {
      target.fillStyle=color;
      target.fillRect(Math.floor(x),Math.floor(y),Math.ceil(b),Math.ceil(d));
    };
    const paint = (x,y,b,d,color) => rect(c,x,y,b,d,color);
    function build() {
      const random = seed(archive ? 414 : home ? 71 : footer ? 117 : 911+Number(canvas.dataset.id||0));
      const rand = n=>Math.floor(random()*n);
      const choose=a=>a[rand(a.length)];
      const size = canvas.getBoundingClientRect();
      if (!size.width || !size.height) return;
      night=root.dataset.theme==='dark';
      h=archive ? 113 : home ? 98 : footer ? 62 : 76;
      w=Math.max(120,Math.min(1120,Math.round(h*size.width/size.height)));
      canvas.width=poster.width=w; canvas.height=poster.height=h;
      sea=h-(archive?17:home?10:6);
      const compact=w/h<3.1;
      sun=Math.floor(w*(compact?.78:archive?.718:home?.425:footer?.72:.718));
      stars.length=lights.length=0;
      const grad=c.createLinearGradient(0,0,0,sea);
      (night?['#080c2000','#20195180','#393a978c','#854cb5','#ef75b7','#ffc79a']:['#acdcff00','#b3daff6b','#86c8ff88','#aaa9ff','#ffd5cf','#ffeaa7']).forEach((v,i)=>grad.addColorStop([0,.22,.46,.69,.9,1][i],v));
      paint(0,0,w,h,grad);
      const glow=c.createRadialGradient(sun,.48*sea,0,sun,.48*sea,.67*sea);
      glow.addColorStop(0,night?'#ff94dfee':'#ffecb8eb');glow.addColorStop(.5,night?'#fb629959':'#fffefb85');glow.addColorStop(1,'#c46dff00');
      paint(0,0,w,h,glow);
      for(let i=0;i<w*.42;i++){
        stars.push([rand(w),rand(.58*sea),random()*PI*2,rand(13)===0]);
      }
      // The horizon sun is drawn scanline by scanline, with progressively wider gaps.
      const radius=Math.floor(sea*(archive?.244:footer?.205:.158));
      const center=Math.floor(sea*(archive?.425:.51));
      const disc=c.createLinearGradient(0,center-radius,0,center+radius);
      disc.addColorStop(0,night?'#fff4c4':'#fffce6');disc.addColorStop(.5,night?'#ffb5aa':'#ffda99');disc.addColorStop(1,night?'#ff57a8':'#ff9e8e');
      for(let y=-radius;y<=radius;y++) {
        if(y>0&&y%4===0||y>radius*.52&&y%4===1) continue;
        const r=Math.floor(Math.sqrt(radius*radius-y*y));
        paint(sun-r,center+y,2*r+1,1,disc);
      }
      for(let i=0;i<w*.064;i++){
        const x=rand(w),y=rand(sea*.38)+sea*.22;
        const cloud=night?choose(['#6853c979','#eb75b584','#655ccb72']):'#ffffffa6';
        for(let j=0;j<6;j++)paint(x+rand(24)-12,y+rand(3),2+rand(24),1,cloud);
      }
      for(let layer=0;layer<3;layer++) {
        const ridges = night?['#7450a7','#4b3b90','#282867']:['#ab9fdf','#878bd9','#606bbf'];
        let offset=0;
        for(let x=0;x<w;x++) {
          offset=offset*.84 + random()*2-1;
          const z = (x-sun)/sea;
          const dy= Math.abs(Math.sin(z*3.2+layer*.3))*.11 + Math.abs(Math.sin(z*7.1-layer*.743))*.06;
          const y = Math.round(sea*(.75+layer*.076-dy) + offset);
          paint(x,y,1,sea-y,ridges[layer]);
          if(layer===0&&rand(3))paint(x,y,1,1,night?'#ffa7ea93':'#eeeaff');
        }
      }
      if (footer) {
        // A quieter waterfront and a line of pines at the end of every route.
        for(let x=0;x<w;x+=1+rand(4)) {
          const y=sea-2-rand(8)-Math.round(4*Math.cos(x/16));
          for(let j=0;j<=sea-y;j++) {
            const span=Math.floor(.22*j);
            paint(x-span,y+j,2*span+1,1,night?'#141436':'#333e78');
          }
        }
      }
      const body=night?['#4a4194','#252657','#0e1030']:['#786fc7','#465494','#273765'];
      const side=night?['#6653ac','#383277','#1d2050']:['#9d89d4','#6372bf','#455691'];
      const signs=['#69ddff','#51ffee','#aa95ff','#ff73b4','#fa8ae3','#ffc379'];
      for(let d=0;!footer && d<3;d++) {
        for(let x=-5;x<w;){
          const b=rand(4+3*d)+4+d*3;
          const high=rand(5)===0 && Math.abs(x-sun)>radius;
          const peak= high ? (d===1?.37:.205) : 0;
          const top=Math.round(sea*(.95-d*.022 - random()*(d===2?.16:.26) - peak));
          const color=body[d], face=side[d], neon=choose(signs);
          paint(x,top,b,sea-top,color);
          paint(x,top,2+d,sea-top,face);
          if(rand(3)){
            paint(x+1,top-2,b-2,2,color);
            if (high || rand(3)===0){
              const needle=rand(6)+2;
              paint(x+2,top-2-needle,1,needle,color);
              lights.push([x+2,top-3-needle,random()*5,'#ff79bb']);
            }
          }
          if(high) {
            paint(x+2,top-4,b-4,4,color);
            paint(x+3,top-7,b-6,3,color);
            paint(x+2,top-3,b-4,1,neon);
            paint(x+b-2,top+2,1,(sea-top)*.51,neon);
            paint(x+b-3,top+2,1,(sea-top)*.51,neon+'4d');
          }
          if(rand(4)===1) paint(x,top,b,1,neon);
          for(let j=top+2;j<sea-1;j+=2){
            if(rand(7)===0) {paint(x+1,j,b-2,1,face);continue;}
            for(let k=x+1;k<x+b-1;k+=d?3:2) {
              if(rand(3)===0)continue;
              const lit = rand(6)===1;
              paint(k,j,d?2:1,1,lit?neon:rand(2)?face:neon+'60');
              if(lit && d>0 && rand(6)===0)lights.push([k,j,random()*6,neon]);
            }
          }
          if(d===2&&b>11&&rand(3)===0) {
            paint(x+2,top+2,5,10,neon+'78');
            for(let a=0;a<4;a++)paint(x+3+rand(2),top+3+a*2,2,1,neon);
          }
          x+=b+rand(d===2?9:3);
        }
      }
      paint(0,sea-1,w,1,night?'#1d1d52':'#404680');
      for(let i=0;i<w*.2;i++)paint(rand(w),sea-1,1+rand(4),1,choose(signs));
      for(let row=0;row<h-sea;row++){
        c.globalAlpha=1-0.6*row/(h-sea);
        c.drawImage(poster,0,sea-1-row*2,w,1,rand(3)-1,sea+row,w,1);
      }
      c.globalAlpha=1;
      paint(0,sea,w,h-sea,night?'#37298070':'#a4bcff60');
      for(let j=stars.length-1;j>=0;j--){
        if(Math.hypot(stars[j][0]-sun,stars[j][1]-center)<radius+2)stars.splice(j,1);
      }
      render();
    }
    function render(){
      ctx.clearRect(0,0,w,h);
      ctx.drawImage(poster,0,0);
      for(const [x,y,phase,big] of stars) {
        const shine=.6+.4*Math.sin(phase+time*1.6);
        ctx.globalAlpha=shine;
        const color=night?'#dbe8ff':'#7260c5';
        if (big && shine>.64) {
          rect(ctx,x-1,y,3,1,color);rect(ctx,x,y-1,1,3,color);
        }else rect(ctx,x,y,1,1,color);
      }
      for(const [x,y,phase,color] of lights){
        ctx.globalAlpha=.52+.46*Math.sin(phase+time*(phase<2?4:2));
        rect(ctx,x,y,1,1,color);
      }
      ctx.globalAlpha=1;
      for(let k=0;k<3;k++){
        const x=Math.floor(((w+100)*(.23+k*.31)+time*(k===1?-11:10+k*4))%(w+100)+w+100)%(w+100)-50;
        const y=Math.round((.25+.128*k)*sea)+Math.floor(1.6*Math.sin(time*.8+k));
        ctx.save();ctx.translate(x,y);if(k===1)ctx.scale(-1,1);
        for(let a=0;a<7;a++)rect(ctx,-3-3*a,1,3,1,'rgba(90,229,255,'+(1-a/7)*.72+')');
        rect(ctx,-4,0,9,2,'#292455');rect(ctx,-1,-1,4,1,'#b78cfc');
        rect(ctx,0,0,4,1,'#81efff');rect(ctx,-4,0,2,1,'#ff6190');rect(ctx,4,1,2,1,'#fffee2');
        ctx.restore();
      }
      for(let i=0;i<w*.08;i++){
        const wave=Math.floor(Math.sin(time*2+i)*2);
        rect(ctx,(i*47+wave)%w,sea+1+(i*73)%(h-sea),i%6+1,1,i%4?'#a785ff72':'#66fdfaaf');
      }
    }
    function animate(now){
      frame=requestAnimationFrame(animate);
      if(now-then<70)return;
      time+=Math.min((now-then)/1000,.14);then=now;render();
    }
    function sync(){
      const run=visible && !document.hidden && root.dataset.motion!=='paused' && !document.querySelector('dialog[open]');
      if (run && !frame) {then=performance.now(); frame=requestAnimationFrame(animate);}
      if (!run && frame) {cancelAnimationFrame(frame);frame=0;}
    }
    build();
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
    if ('ResizeObserver' in window) new ResizeObserver(build).observe(canvas);
    else window.addEventListener('resize', build);
    const observer=new MutationObserver(sync);
    for(const dialog of document.querySelectorAll('dialog')) observer.observe(dialog,{attributeFilter:['open']});
    new MutationObserver(build).observe(root,{attributeFilter:['data-theme']});
    window.addEventListener('portfolio:motion',sync);
    document.addEventListener('visibilitychange',sync);
    sync();
  }
})();
