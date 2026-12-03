// A closed textile surface. Both shapes share texture coordinates, so the yarn
// stays attached to the sculpture as its centreline opens into a rounded form.
(() => {
  const canvas = document.querySelector('canvas[data-field-art]');
  if (!canvas) return;
  const holder = canvas.closest('.field-object') || canvas.parentElement;
  const TAU = 2 * Math.PI;
  const mix = (a, b, t) => a + (b - a) * t;
  const unit = a => {
    const length = Math.hypot(...a) || 1;
    return a.map(x => x / length);
  };
  const cross = (a, b) => [
    a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]
  ];
  const curve = u => {
    const orbit = 1.04 + 0.42*Math.cos(3*u);
    return [orbit*Math.cos(2*u), orbit*Math.sin(2*u), 0.61*Math.sin(3*u)];
  };
  function surface(u, v, orb) {
    if (orb) {
      // A hollow, pinched lantern with ribs following a spiralling silhouette.
      const lat = v + 0.09*Math.sin(4*u);
      const rib = 1 + 0.105*Math.cos(9*u + 2*v);
      const radius = (0.68 + 0.61*Math.cos(lat))*rib;
      return [radius*Math.cos(u), 1.17*Math.sin(lat), radius*Math.sin(u)];
    }
    const c = curve(u), d = curve(u + 0.0001);
    const tangent = unit(d.map((x,i) => x-c[i]));
    const side = unit(cross(tangent, [0,0,1]));
    const up = cross(side,tangent);
    const twist = 0.6*Math.sin(3*u)+0.28;
    const width = 0.338 + 0.035*Math.cos(3*u);
    const x = width*Math.cos(v), y = 0.25*Math.sin(v);
    const dx = x*Math.cos(twist)-y*Math.sin(twist);
    const dy = x*Math.sin(twist)+y*Math.cos(twist);
    return c.map((n,i) => n+side[i]*dx+up[i]*dy);
  }
  function mesh(columns, rows) {
    const vertices=[], faces=[];
    for (let i=0; i<=columns; i++) for(let j=0;j<=rows;j++) {
      const u=i/columns*TAU, v=j/rows*TAU;
      for(const orb of [false,true]) {
        const p=surface(u,v,orb);
        const du=surface(u+0.0003,v,orb).map((x,k)=>x-p[k]);
        const dv=surface(u,v+0.0003,orb).map((x,k)=>x-p[k]);
        const n=unit(cross(du,dv));
        // Knot and lantern use opposite orientations of their transverse angle.
        vertices.push(...p,...n.map(x=>orb ? -x : x));
      }
      vertices.push(i/columns,j/rows);
      if(i<columns && j<rows) {
        const a=i*(rows+1)+j,b=a+rows+1;
        faces.push(a,b,a+1,a+1,b,b+1);
      }
    }
    return {vertices:new Float32Array(vertices),faces:new Uint16Array(faces)};
  }
  const vertexSource = `
    attribute vec3 p0,n0,p1,n1;
    attribute vec2 uv;
    uniform vec4 pose;
    uniform vec2 fit, hand;
    uniform float touch;
    varying vec3 N, P;
    varying vec2 tex;
    void main(){
      vec3 p=mix(p0,p1,pose.z),n=normalize(mix(n0,n1,pose.z));
      float cx=cos(pose.x),sx=sin(pose.x),cy=cos(pose.y),sy=sin(pose.y);
      mat3 rx=mat3(1.,0.,0.,0.,cx,sx,0.,-sx,cx);
      mat3 ry=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy);
      float bank=-0.22 + 0.1*pose.z;
      mat3 rz=mat3(cos(bank),sin(bank),0.,-sin(bank),cos(bank),0.,0.,0.,1.);
      p=rz*rx*ry*p; n=rz*rx*ry*n;
      float lens=1.-p.z*0.12;
      vec2 diff=p.xy*fit/lens-hand;
      float press=exp(-11.*dot(diff,diff))*touch;
      p+=n*press*0.09;
      N=n; P=p; tex=uv;
      gl_Position=vec4(p.xy*fit,-p.z*0.22,1.-p.z*0.12);
    }`;
  const fragmentSource = `
    precision mediump float;
    varying vec3 N,P;
    varying vec2 tex;
    uniform vec4 pose;
    const float TAU=6.283185;
    void main() {
      vec3 n=normalize(N);
      vec3 key=normalize(vec3(-0.56,0.84,0.84));
      float light=clamp(dot(n,key),0.,1.);
      float cold=clamp(dot(n,normalize(vec3(0.7,-0.05,0.5))),0.,1.);
      float rim=pow(1.-abs(n.z),2.25);
      float depth=smoothstep(-0.75,0.75,P.z);
      float wrap=tex.y+0.78*tex.x+0.014*sin(tex.x*TAU*3.);
      float warp=0.5+0.5*cos(TAU*wrap*51.);
      float weft=0.5+0.5*cos(TAU*(tex.x*114.-tex.y*2.));
      float picks=0.5+0.5*cos(TAU*(wrap*14.+tex.x*57.));
      float yarn=mix(warp,weft,smoothstep(0.32,0.68,picks));
      float cable=pow(0.5+0.5*cos(TAU*(wrap*7.)),5.);
      float sheen=pow(max(0.,dot(n,normalize(key+vec3(0.,0.,1.)))),8.);
      vec3 col=mix(vec3(0.045,0.027,0.21),vec3(0.18,0.22,0.98),light);
      col+=vec3(0.06,0.10,0.29)*cold;
      col=mix(col,vec3(0.66,0.89,1.0),sheen*0.92);
      col*=mix(0.70,1.03,depth)*(0.75+0.25*yarn);
      col+=vec3(0.33,0.46,0.62)*cable*(0.15+0.85*light)*warp;
      col+=vec3(0.28,0.38,0.61)*rim*(0.25+0.75*light);
      gl_FragColor=vec4(col,1.);
    }`;
  function gpuRenderer(gl) {
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const {vertices,faces}=mesh(144,36);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.STATIC_DRAW);
    for(const [id,offset,size] of [['p0',0,3],['n0',3,3],['p1',6,3],['n1',9,3],['uv',12,2]]) {
      const a=gl.getAttribLocation(program,id);
      gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a,size,gl.FLOAT,false,56,offset*4);
    }
    const u=Object.fromEntries(['pose','fit','hand','touch'].map(k=>[k,gl.getUniformLocation(program,k)]));
    gl.enable(gl.DEPTH_TEST);
    return (x,y,m,fit,hand,hover) => {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(u.pose,x,y,m,0);gl.uniform2fv(u.fit,fit);gl.uniform2fv(u.hand,hand);gl.uniform1f(u.touch,hover);
      gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_SHORT,0);
    };
  }
  function softwareRenderer(ctx) {
    const cols=96, rows=24, stride=14;
    const {vertices}=mesh(cols,rows);
    return (pitch,yaw,m,fit) => {
      const w=canvas.width,h=canvas.height, points=[],tiles=[];
      const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch);
      const bank=-0.22+0.1*m,d=Math.cos(bank),e=Math.sin(bank);
      for(let i=0;i<vertices.length;i+=stride) {
        const get=k=>mix(vertices[i+k],vertices[i+6+k],m);
        const x=c*get(0)+s*get(2),z=c*get(2)-s*get(0);
        const y=a*get(1)-b*z, depth=b*get(1)+a*z,lens=1-depth*.12;
        const nx=c*get(3)+s*get(5), nz=c*get(5)-s*get(3),ny=a*get(4)-b*nz;
        const X=d*nx-e*ny,Y=e*nx+d*ny,Z=b*get(4)+a*nz;
        const light=Math.max(0,(-.52*X+.76*Y+.84*Z)/1.24);
        const shine=Math.pow(Math.max(0,(-.42*X+.61*Y+1.68*Z)/1.84),8);
        points.push([w*.5*(1+(d*x-e*y)*fit[0]/lens),h*.5*(1-(e*x+d*y)*fit[1]/lens),depth,light,shine]);
      }
      for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){
        const a=i*(rows+1)+j,b=a+rows+1;
        const quad=[points[a],points[b],points[b+1],points[a+1]];
        tiles.push({quad,z:quad.reduce((n,p)=>n+p[2],0),twist:j+i*.24});
      }
      tiles.sort((l,r)=>l.z-r.z);ctx.clearRect(0,0,w,h);
      ctx.lineWidth=Math.max(.55,Math.min(w,h)/850);
      for(const {quad,twist} of tiles){
        const [p,q,r,t]=quad,v=quad.reduce((n,x)=>n+x[3],0)/4;
        const shine=quad.reduce((n,x)=>n+x[4],0)/4, cable=(1+Math.cos(twist*1.5))*.5;
        ctx.fillStyle='rgb('+Math.round(16+58*v+97*shine)+','+Math.round(13+75*v+133*shine)+','+Math.round(62+147*v+41*shine)+')';
        ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineTo(r[0],r[1]);ctx.lineTo(t[0],t[1]);ctx.closePath();ctx.fill();
        ctx.strokeStyle=ctx.fillStyle;ctx.stroke();
        ctx.strokeStyle='rgba(168,199,255,'+(.08+.5*cable*(.3+.7*v))+')';
        ctx.beginPath();
        for(const k of [.15,.6]) {
          ctx.moveTo(mix(p[0],t[0],k),mix(p[1],t[1],k));
          ctx.lineTo(mix(q[0],r[0],k+.17),mix(q[1],r[1],k+.17));
        }
        ctx.stroke();
      }
    };
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const motionPaused=()=>reduce.matches||document.documentElement.dataset.motion==='paused';
  let gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
  let draw;
  try {
    if(gl) draw=gpuRenderer(gl);
    else {
      const ctx=canvas.getContext('2d');
      if(ctx) draw=softwareRenderer(ctx);
    }
  } catch { return; }
  if(!draw) return;
  let onScreen=true,last=0,frame=0,autoYaw=0,pitch=.42,yaw=-.18,form=0,target=0;
  let press=null, hover=0, hand=[0,0], ready=false;
  let fit=[.56,.56],ratio=1;
  function visible(){return onScreen&&!document.hidden;}
  function request(){if(!frame&&visible()) frame=requestAnimationFrame(paint);}
  function paint(now){
    frame=0;
    if(!visible()) return;
    if(last&&now-last<(gl?30:64)&&!motionPaused()){request();return;}
    const dt=last?Math.min(0.07,(now-last)/1000):0;
    last=now;
    if(!motionPaused()&&!press) autoYaw+=dt*0.103;
    form=motionPaused()?target:mix(form,target,1-Math.exp(-dt*5.5));
    if(Math.abs(form-target)<0.001) form=target;
    draw(pitch,yaw+autoYaw,form,fit,hand,hover);
    if(!ready){ready=true;holder.classList.add('is-ready');canvas.dataset.ready='true';}
    if(!motionPaused()||form!==target) request();
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    ratio=Math.min(window.devicePixelRatio||1,1.6,1000/Math.max(rect.width,rect.height));
    canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);
    const side=Math.min(rect.width,rect.height);
    fit=[.515*side/rect.width,.515*side/rect.height];
    request();
  }
  function toggle(){
    target=1-target;holder.dataset.form=target?'orb':'knot';
    canvas.dispatchEvent(new CustomEvent('field:change',{bubbles:true,detail:{form:holder.dataset.form}}));
    request();
  }
  holder.dataset.form='knot';
  canvas.addEventListener('field:morph',toggle);
  canvas.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){event.preventDefault();toggle();}
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();yaw+=event.key==='ArrowLeft'?-.14:.14;request();
    }
  });
  canvas.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0)return;
    press={id:event.pointerId,x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,moved:false};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    const rect=canvas.getBoundingClientRect();
    hand=[(event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2];
    hover=motionPaused()?0:1;
    if(press&&press.id===event.pointerId){
      const scale=3/Math.min(rect.width,rect.height);
      press.moved ||= Math.hypot(event.clientX-press.startX,event.clientY-press.startY)>5;
      yaw+=(event.clientX-press.x)*scale;pitch=Math.max(-1.4,Math.min(1.4,pitch+(event.clientY-press.y)*scale));
      press.x=event.clientX;press.y=event.clientY;
    }
    request();
  });
  canvas.addEventListener('pointerup',event=>{
    if(!press||press.id!==event.pointerId)return;
    if(!press.moved)toggle();
    press=null;
  });
  canvas.addEventListener('lostpointercapture',()=>{press=null;});
  canvas.addEventListener('pointerleave',()=>{hover=0;request();});
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();holder.classList.remove('is-ready');canvas.dataset.ready='false';onScreen=false;
    cancelAnimationFrame(frame);frame=0;
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    draw=gpuRenderer(gl);onScreen=true;ready=false;resize();
  });
  const visibility=()=>{last=0;if(visible())request();else{cancelAnimationFrame(frame);frame=0;}};
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting;visibility();}).observe(canvas);
  document.addEventListener('visibilitychange',visibility);
  const syncMotion=()=>{last=0;hover=0;request();};
  reduce.addEventListener('change',syncMotion);
  window.addEventListener('portfolio:motion',syncMotion);
  resize();
})();
