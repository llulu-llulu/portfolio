// Instanced filaments + free particles, projected into one light buffer.
// All coordinates and colors are generated on the GPU. No textures or network dependencies.
(() => {
  const stage = document.querySelector('.sculpture-stage');
  if (!stage) return;
  const canvas = stage.querySelector('canvas');
  const controls = stage.querySelector('.sculpture-controls');
  const buttons = [...controls.querySelectorAll('button')];
  const root = document.documentElement;
  const expand = stage.querySelector('.stage-expand');
  const room = document.getElementById('observatory');
  const zoom = room.querySelector('#sky-zoom');
  const slot = document.createComment('sculpture');
  stage.before(slot);
  const gl = canvas.getContext('webgl2', {
    alpha:false, antialias:false, depth:false, stencil:false, powerPreference:'low-power'
  });
  if (!gl) return;

  const vertex = `#version 300 es
  precision highp float;
  uniform float t, scale, density, aspect, segmentCount, transitionPhase;
  uniform vec2 turn, pointer, impact;
  uniform float age;
  uniform int scene, target, layer;
  out vec3 light;
  const float TAU = 6.283185307;
  float hash(float n) {
    vec3 p = fract(vec3(n) * vec3(.1031,.11369,.13787));
    p += dot(p,p.yzx+19.19);
    return fract((p.x+p.y)*p.z);
  }
  mat2 rot(float a) {float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  vec3 knot(float u) {
    return vec3(sin(u)+2.*sin(2.*u), cos(u)-2.*cos(2.*u), -1.12*sin(3.*u));
  }
  vec3 braid(float u, float s, float radius, float phase) {
    vec3 path=knot(u);
    vec3 tangent=normalize(vec3(cos(u)+4.*cos(2.*u),-sin(u)+4.*sin(2.*u),-3.36*cos(3.*u)));
    vec3 n=normalize(cross(tangent,vec3(0,0,1)));
    vec3 b=cross(tangent,n);
    float twist=2.*u + 1.3*sin(3.*u+t*.19) + t*.1;
    float wave=phase + .44*sin(6.*u+phase+t*.56)+.32*sin(3.*u-phase-t*.58);
    vec2 section=vec2(cos(wave),.6*sin(wave));
    section=rot(twist)*section;
    float width=.59+.13*cos(5.*u-t*.35)+.08*cos(8.*u+t*.2+phase);
    vec3 p=path+width*radius*(section.x*n+section.y*b);
    p.yz=rot(.25+.15*sin(t*.33))*p.yz;
    p.xz=rot(-.4+.19*sin(t*.27))*p.xz;
    p.xy=rot(.43+.08*sin(t*.22))*p.xy;
    return p;
  }
  vec3 wave(float u,float s,float radius,float phase) {
    float v=phase+1.1*sin(3.*u+t*.33)+t*.2;
    float r=2.06+(.48*cos(4.*u+t*.44)+.67*cos(v))*radius;
    vec3 p=vec3(r*cos(u),r*sin(u),1.24*sin(u*2.+.5)+.53*radius*sin(v));
    p.yz=rot(.78+.16*sin(t*.34))*p.yz;
    p.xy=rot(.33+.13*cos(t*.26))*p.xy;
    return p;
  }
  vec3 globe(float u,float s,float radius,float phase) {
    float lat=asin(s*1.99-.995);
    float a=lat+.18*sin(3.*u+lat*4.+t*.48)+.08*cos(7.*u-2.*lat-t*.37);
    float r=2.39+.24*radius*cos(4.*lat+3.*u+t*.42)+.15*sin(6.*u+lat*7.+t*.31);
    vec3 p=r*vec3(cos(a)*cos(u),sin(a),cos(a)*sin(u));
    p.xz=rot(-t*.15)*p.xz;
    p.xy=rot(-.42)*p.xy;
    return p;
  }
  // A tilted accretion disk, a lensed image of its far side and a thin photon ring.
  // The three paths share the same angular phase, so light can race across the seams.
  vec3 horizon(float u,float a,float b,float d) {
    float orbit=fract(5.1*b+7.*a);
    float j=.45*sin(3.*u+d*5.-t*.92)+.25*sin(7.*u+a*6.-t*1.45)+.30*cos(2.*u+b*9.+t*.7);
    float r=1.04+2.78*pow(orbit,1.5);
    float theta=u+orbit*.5+t*.37/(r*.65);
    r+=j*(.038+.14*orbit);
    vec3 p;
    if(a<.55) {
      p=vec3(r*cos(theta),.175*r*sin(theta)+(.065+.06*orbit)*j,-r*sin(theta));
      p.y+=.06*orbit*sin(2.*theta+t*.77)+.058*sin(t*.28)*p.z;
    } else if(a<.93) {
      // Far-side arcs fold towards the equator at grazing angles.
      float h=sin(theta);
      float lens=1.05+1.22*pow(orbit,1.16);
      p=vec3(r*cos(theta),lens*h*(h>0.?1.:.79)+j*.037,-.31*h);
    } else {
      r=.993+.072*orbit+.009*j;
      p=vec3(r*cos(theta),r*sin(theta),-.03);
    }
    p.xy=rot(.32+.105*sin(t*.29))*p.xy;
    return p;
  }
  vec3 diskLight(float a,float b,float d,float u) {
    float o=fract(5.1*b+7.*a);
    float side=.5+.5*cos(u+o*.5+t*.37/(.65*(1.04+2.78*pow(o,1.5))));
    vec3 cool=mix(vec3(.04,.13,1.),vec3(.19,.015,1.),side);
    vec3 color=mix(cool,vec3(.42,.022,1.),.44+.39*sin(2.*u+o+t*.24));
    color=mix(color,vec3(1.,.11,.27),smoothstep(.44,.96,side)*(1.-o*.52));
    color=mix(color,vec3(.015,.54,1.),smoothstep(.18,.86,o));
    float flare=pow(.5+.5*cos(3.*u+o*14.+d*3.-t*(2.2-o)),4.);
    float strength=(.45+flare*1.95)*(.16+1.15*(1.-o));
    if(a>.55 && a<.93)strength*=.68;
    if(a>=.93) {strength=.12+flare*.6; color+=vec3(.34,.25,.06);}
    if(b>.945)color+=vec3(.4,.28,.21);
    return color*strength;
  }
  vec3 surface(int shape,float u,float a,float radius,float phase) {
    if(shape==1)return braid(u,a,radius,phase);
    if(shape==2)return wave(u,a,radius,phase);
    return globe(u,a,radius,phase);
  }
  vec3 tint(int shape,float hue) {
    if(shape==2)return mix(vec3(1.,.065,.013),vec3(1.,.61,.19),hue);
    if(shape==3)return mix(vec3(.023,.22,1.),vec3(.015,1.,.62),hue);
    vec3 color=mix(vec3(.017,.08,1.),vec3(.39,.019,1.),smoothstep(.23,.88,hue));
    color=mix(color,vec3(.015,.73,1.),1.-smoothstep(.05,.45,hue));
    return mix(color,vec3(1.,.14,.8),smoothstep(.81,1.05,hue)*.73);
  }
  void main(){
    bool strand=layer==0;
    float id=float(strand?gl_InstanceID:gl_VertexID)+2.;
    float a=hash(id), b=hash(id+3901.), c=hash(id+571.), d=hash(id+4.);
    float u=strand?TAU*float(gl_VertexID)/segmentCount:TAU*c+t*(.17+.055*a);
    float phase=TAU*a;
    float radius=.46+.62*pow(b,.6)+.11*sin(3.*u+phase*2.+t*.46);
    if(a>.94)radius*=1.48;
    // Corresponding filaments keep their identity as the surface changes.
    float morph=smoothstep(.25*b,.75+.25*b,transitionPhase);
    float disk=mix(scene==0?1.:0.,target==0?1.:0.,morph);
    vec3 p=scene==0?horizon(u,a,b,d):surface(scene,u,a,radius,phase);
    if(scene!=target) {
      p=mix(p,target==0?horizon(u,a,b,d):surface(target,u,a,radius,phase),morph);
      p.xy=rot(.34*sin(morph*3.14159))*p.xy;
    }
    if(!strand) {
      vec3 jitter=vec3(hash(id+9.),hash(id+74.),hash(id+123.))-.5;
      p+=jitter*(.08+1.3*pow(d,6.))*(1.-disk*.25);
    }
    float back=p.z;
    p.xz=rot(turn.x)*p.xz;
    p.yz=rot(turn.y)*p.yz;
    float front=smoothstep(-2.,2.,p.z);
    float flare=pow(.5+.5*cos(5.*u+phase*.3-t*1.65),6.);
    float pulse=.28+.75*pow(.5+.5*sin(3.*u+phase*2.+t*.56),2.);
    float energy=(.28+.9*front)*pulse*(.68+flare*1.5);
    if(strand) energy*=.045+.42*pow(c,6.);
    else energy*=.11+1.5*pow(b,5.);
    float hue=.5+.46*sin(2.*u+.78+t*.13+sin(phase)*.52);
    vec3 color=tint(scene,hue);
    if(scene!=target)color=mix(color,tint(target,hue),morph);
    if(b>.964)color+=vec3(.43,.46,.54);
    float size=.72+1.1*b+.46*front;
    if(!strand && a>.985){size+=2.2;energy*=2.1;}
    if(disk>0. && layer!=2) {
      vec3 glow=diskLight(a,b,d,u)*(strand?(.112+.58*pow(c,6.)):(.12+1.1*pow(b,5.)));
      if(!strand && a>.985)glow*=1.7;
      float dist=length(p.xy);
      float visible=(a<.55 && back<0.)?smoothstep(.95,1.08,dist):1.;
      if(a>=.55 && a<.93)visible*=smoothstep(.89,1.01,dist);
      color=mix(color*energy,glow*visible,disk);
      energy=1.;
    }
    if(layer==2){
      p=vec3((a-.5)*12.,(b-.5)*8.,(c-.5)*8.);
      p.xz=rot(.05*t+turn.x*.23)*p.xz;
      p.yz=rot(turn.y*.24)*p.yz;
      size=.65+pow(d,8.)*2.5;
      energy=(.085+.8*pow(d,6.))*(.78+.22*sin(t*1.7+100.*c));
      color=mix(vec3(.19,.29,.99),vec3(.86,.9,1.),d*d);
    }
    float perspective=13./(13.-p.z);
    vec2 screen=p.xy*vec2(1./aspect,1.)*perspective*scale;
    if(layer==2)energy*=mix(1.,smoothstep(.30,.34,length(screen*vec2(aspect,1.))),disk);
    if(age<1.65) {
      vec2 delta=(screen-impact)*vec2(aspect,1.);
      float range=length(delta);
      float radius=age*1.35;
      float band=1.-smoothstep(.0,.23,abs(radius-range));
      float impulse=band*(1.-smoothstep(.28,1.65,age));
      screen+=delta/max(.04,range)/vec2(aspect,1.)*impulse*(.09+(strand?.0:.16*d));
      color+=vec3(.35,.68,.98)*impulse;
      energy*=1.+2.6*impulse;
      size+=2.*impulse;
    }
    float focus=1.-smoothstep(.01,.31,length((screen-pointer)*vec2(aspect,1.)));
    if(layer!=2) {
      color+=vec3(.14,.16,.22)*focus;
      energy*=1.+focus*1.6;
      size+=focus;
    }
    gl_Position=vec4(screen,0.,1.);
    gl_PointSize=size*density;
    light=color*energy*1.85*(strand?density:1.);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  precision highp int;
  in vec3 light;
  uniform int layer;
  out vec4 value;
  void main() {
    float r=length(gl_PointCoord-.5);
    float strength=layer==0 ? 1. : 1.-smoothstep(.08,.5,r);
    value=vec4(light*strength,1.);
  }`;
  const screenVertex=`#version 300 es
  out vec2 uv;
  void main() {
    uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
    gl_Position=vec4(uv*2.-1.,0.,1.);
  }`;
  const screenFragment=`#version 300 es
  precision highp float;
  uniform sampler2D image;
  in vec2 uv;
  out vec4 color;
  void main(){
    vec3 direct=textureLod(image,uv,0.).rgb;
    vec3 halo=textureLod(image,uv,2.).rgb*.32+textureLod(image,uv,4.).rgb*.61
             +textureLod(image,uv,5.6).rgb*.74+textureLod(image,uv,7.).rgb*.59;
    vec3 radiance=direct+halo;
    vec3 mapped=1.-exp(-radiance*1.28);
    color=vec4(pow(mapped,vec3(.84)),1.);
  }`;

  function program(vs,fs) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    return program;
  }

  function setup() {
    const field=program(vertex,fragment), display=program(screenVertex,screenFragment);
    const names=['t','age','impact','turn','pointer','aspect','transitionPhase','scale','layer','scene','target','density','segmentCount'];
    const uniforms=Object.fromEntries(names.map(k=>[k,gl.getUniformLocation(field,k)]));
    const hdr=!!gl.getExtension('EXT_color_buffer_float');
    const fbo=gl.createFramebuffer();
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) {
      gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
    }
    let initialized=false;
    function resize() {
      const w=canvas.clientWidth;
      if(!w||!canvas.clientHeight)return;
      const ratio=Math.min(w<550?2:1.85,Math.max(1.5,devicePixelRatio),
        (economy?850:1740)/w,(economy?780:1430)/canvas.clientHeight);
      if(initialized && canvas.width===Math.round(w*ratio) && canvas.height===Math.round(canvas.clientHeight*ratio))return;
      canvas.width=Math.round(w*ratio);
      canvas.height=Math.round(canvas.clientHeight*ratio);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,hdr?gl.RGBA16F:gl.RGBA8,canvas.width,canvas.height,0,gl.RGBA,hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Light buffer unavailable');
      initialized=true;
    }
    const scales=[.312,.253,.274,.293];
    function render(time,x,y,index,next,amount) {
      const aspect=canvas.width/canvas.height;
      const small=canvas.width<1000;
      const segments=economy?300:small?440:680;
      gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(field);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE);
      gl.uniform1f(uniforms.t,time);
      gl.uniform1f(uniforms.age,paused()?9:time-hitTime);
      gl.uniform2f(uniforms.impact,hitX,hitY);
      gl.uniform2f(uniforms.turn,x,y);
      gl.uniform2f(uniforms.pointer,pointerX,pointerY);
      gl.uniform1i(uniforms.scene,index);
      gl.uniform1i(uniforms.target,next);
      gl.uniform1f(uniforms.aspect,aspect);
      const baseScale=scales[index]+amount*(scales[next]-scales[index]);
      gl.uniform1f(uniforms.scale,baseScale*Math.min(1,aspect/1.2)*(room.open?zoom.valueAsNumber/100:1));
      gl.uniform1f(uniforms.transitionPhase,amount);
      gl.uniform1f(uniforms.density,Math.min(canvas.height,canvas.width/1.2)/640);
      gl.uniform1f(uniforms.segmentCount,segments);
      gl.uniform1i(uniforms.layer,0);
      gl.drawArraysInstanced(gl.LINE_STRIP,0,segments+1,economy?135:small?172:245);
      gl.uniform1i(uniforms.layer,1);
      gl.drawArrays(gl.POINTS,0,economy?16500:small?24000:46000);
      gl.uniform1i(uniforms.layer,2);
      gl.drawArrays(gl.POINTS,0,1800);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.useProgram(display);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    resize();
    return {render,resize};
  }

  let gpu,hitTime=-9,hitX=0,hitY=0;
  let shown=true,frame=0,prev=0,elapsed=0,chosen=0,active=0,target=0,blend=1;
  let pointerX=-3,pointerY=-3,rotated=false;
  let yaw=0,pitch=0,aimX=0,aimY=0,grab=null;
  let autoplay=true,sceneTime=0,slowFrames=0,economy=false;
  const paused=()=>root.dataset.motion==='paused';
  const canDraw=()=>shown && !document.hidden && !gl.isContextLost() && gpu && !document.querySelector('dialog[open]:not(#observatory)');
  function schedule() {
    if(!frame && canDraw())frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    if(!canDraw())return;
    const delta=now-prev;
    if(delta<(economy?40:26)&&!paused()&&!grab){schedule();return;}
    // Lower the backing resolution once on sustained slow rendering, not on a single tab switch.
    if(!economy&&!paused()) {
      slowFrames=delta>85?slowFrames+1:0;
      if(slowFrames>=6){economy=true;gpu.resize();}
    }
    prev=now;
    const dt=Math.min(delta,100)*.001;
    if(!paused()){
      elapsed+=dt;
      if(autoplay&&!grab&&!room.open&&!stage.matches(':focus-within')) {
        sceneTime+=dt;
        if(sceneTime>=10)setScene((chosen+1)%buttons.length,false);
      }
    }
    const ease=paused()||grab?1:1-Math.exp(-dt*8);
    yaw+=(aimX-yaw)*ease;
    pitch+=(aimY-pitch)*ease;
    if(paused()){
      active=target=chosen;
      pointerX=pointerY=-3;
      blend=1;
    } else {
      if(blend===1 && chosen!==active){target=chosen;blend=0;}
      blend=Math.min(1,blend+dt*(target===chosen?1.35:3.5));
      if(blend===1)active=target;
    }
    gpu.render(elapsed,yaw,pitch,active,target,blend);
    if(!stage.classList.contains('has-gl'))stage.classList.add('has-gl');
    if(!paused())schedule();
  }
  function start() {
    try { gpu=setup(); }
    catch { return; }
    controls.hidden=false;
    expand.hidden=false;
    schedule();
  }
  start();
  if(!gpu)return;
  function setScene(index,manual=true) {
    if(manual)autoplay=false;
    sceneTime=0;
    chosen=index;
    rotated=false;
    aimX=aimY=0;
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    const label = stage.querySelector('.sculpture-name');
    label.textContent=buttons[index].title;
    room.querySelector('.sky-scene').textContent=buttons[index].title;
    stage.dataset.scene=String(index);
    schedule();
  }
  buttons.forEach((button,index)=>button.addEventListener('click',()=>setScene(index)));
  function updateZoom(){
    room.querySelector('output').textContent=zoom.value+'%';
    schedule();
  }
  function reset(){
    zoom.value='100';
    updateZoom();
    setScene(chosen);
  }
  function refit(){
    shown=true;
    gpu?.resize();
    schedule();
  }
  // Move the same canvas into the top layer. Keep one context and preserve rotation.
  expand.addEventListener('click',()=>{
    if(room.open||!gpu)return;
    room.showModal();
    room.append(stage);
    canvas.focus({preventScroll:true});
    refit();
  });
  room.addEventListener('close',()=>{
    slot.after(stage);
    refit();
    if(!expand.hidden)expand.focus({preventScroll:true});
  });
  room.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.isComposing)return;
    if(/^[1-4]$/.test(event.key)){
      event.preventDefault();
      setScene(Number(event.key)-1);
    } else if(event.key===' '&&event.target===canvas){
      event.preventDefault();
      const toggle=stage.querySelector('.motion-toggle');
      if(!toggle.hidden)toggle.click();
    }
  });
  zoom.addEventListener('input',updateZoom);
  room.querySelector('.sky-reset').addEventListener('click',reset);
  canvas.tabIndex=0;
  canvas.addEventListener('keydown',e=>{
    const dx={ArrowLeft:-.25,ArrowRight:.25}[e.key]||0;
    const dy={ArrowUp:.25,ArrowDown:-.25}[e.key]||0;
    if(!dx&&!dy&&e.key!=='Home')return;
    e.preventDefault();
    autoplay=false;
    rotated=e.key!=='Home';
    if(!rotated)aimX=aimY=0;
    aimX+=dx; aimY+=dy;
    schedule();
  });
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    grab={x:e.clientX,y:e.clientY,turnX:yaw,turnY:pitch};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return;
    if(!paused()){
      pointerX=2*e.offsetX/canvas.clientWidth-1;
      pointerY=1-2*e.offsetY/canvas.clientHeight;
    }
    if(grab) {
      autoplay=false;
      rotated=true;
      aimX=grab.turnX+(e.clientX-grab.x)*6/canvas.clientWidth;
      aimY=grab.turnY-(e.clientY-grab.y)*5/canvas.clientHeight;
    } else if(e.pointerType==='mouse'&&!paused()&&!rotated){
      aimX=(e.offsetX/canvas.clientWidth-.5)*.58;
      aimY=(.5-e.offsetY/canvas.clientHeight)*.47;
    }
    schedule();
  });
  canvas.addEventListener('lostpointercapture',()=>{grab=null;});
  canvas.addEventListener('pointerup',e=>{
    if(!grab||Math.hypot(e.clientX-grab.x,e.clientY-grab.y)>7||paused())return;
    hitX=e.offsetX*2/canvas.clientWidth-1;
    hitY=1-e.offsetY*2/canvas.clientHeight;
    hitTime=elapsed;
    schedule();
  });
  canvas.addEventListener('dblclick',reset);
  canvas.addEventListener('pointerleave',()=>{
    pointerX=pointerY=-3;
    if(!grab&&!paused()&&!rotated)aimX=aimY=0;
  });
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    gpu=null;
    controls.hidden=true;
    expand.hidden=true;
    if(room.open)room.close();
    stage.classList.remove('has-gl');
  });
  canvas.addEventListener('webglcontextrestored',start);
  document.addEventListener('visibilitychange',schedule);
  document.addEventListener('close',schedule,true);
  window.addEventListener('portfolio:motion',schedule);
  new ResizeObserver(()=>{gpu?.resize();schedule();}).observe(canvas);
  new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;schedule();}).observe(stage);
})();

for (const feature of document.querySelectorAll('.feature')) {
  const button=feature.querySelector('.demo-open');
  const dialog=feature.querySelector('dialog');
  if (!dialog?.showModal) continue;
  feature.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||document.documentElement.dataset.motion==='paused'||dialog.open)return;
    const bounds=feature.getBoundingClientRect();
    const x=event.clientX-bounds.x, y=event.clientY-bounds.y;
    feature.style.setProperty('--pointer-x',x+'px');
    feature.style.setProperty('--pointer-y',y+'px');
    feature.style.setProperty('--shift-x',16*(x/bounds.width-.5)+'px');
    feature.style.setProperty('--shift-y',16*(y/bounds.height-.5)+'px');
    feature.style.setProperty('--pitch', (3-6*y/bounds.height)+'deg');
    feature.style.setProperty('--yaw', (7*x/bounds.width-3.5)+'deg');
  });
  button.hidden=false;
  button.addEventListener('click',()=>dialog.showModal());
  dialog.addEventListener('click',event=>{
    if (event.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
  });
}
