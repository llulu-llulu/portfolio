import { projects, routeUrl, t, type Locale, type Project } from './content.ts';

type Point = [number, number];
type Ink = { top: string; left: string; right: string; line: string; glow: string };
const inks: Record<string, Ink> = {
  agent: { top: '#b6cbff', left: '#6487e8', right: '#365bb4', line: '#d9e6ff', glow: '#faca94' },
  backend: { top: '#e9bc92', left: '#b37850', right: '#8d5137', line: '#ffe8ce', glow: '#f7e0ab' },
  local: { top: '#ade0cf', left: '#67a795', right: '#3b7b69', line: '#dafff1', glow: '#ffe5b1' },
  research: { top: '#c7c0f4', left: '#9185cd', right: '#645aa0', line: '#eeeaff', glow: '#f2d0ff' }
};
function iso(x: number, y: number, z: number): Point {
  return [265 + (x-y)*1.02, 223 + (x+y)*0.47-z];
}
function points(vertices: Point[]) {
  return vertices.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' ');
}
function poly(vertices: Point[], fill: string, stroke='none') {
  return '<polygon points="'+points(vertices)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".9" stroke-linejoin="round"/>';
}
function wire(a: Point,b:Point,color:string,width=1) {
  return '<path d="M'+points([a])+' L'+points([b])+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
}
function block(x:number,y:number,z:number,w:number,d:number,h:number,k:Ink) {
  const a=iso(x,y,z+h), b=iso(x+w,y,z+h), c=iso(x+w,y+d,z+h), f=iso(x,y+d,z+h);
  return poly([f,c,iso(x+w,y+d,z),iso(x,y+d,z)],k.left)
    +poly([b,c,iso(x+w,y+d,z),iso(x+w,y,z)],k.right)
    +poly([a,b,c,f],k.top,k.line);
}
function layer(z:number,scale:number,k:Ink,grid:boolean) {
  const s=scale;
  let out=block(-s,-s,z,s*2,s*2,6,k);
  if(grid){
    for(let n=-s+10;n<s;n+=12){
      out+=wire(iso(n,-s,z+6),iso(n,s,z+6),k.right,.65);
      out+=wire(iso(-s,n,z+6),iso(s,n,z+6),k.right,.65);
    }
  }
  return out;
}
function baseGrid(){
  let g='';
  for(let n=-175;n<=175;n+=20){
    g+=wire(iso(n,-170,-10),iso(n,170,-10),'currentColor',.65);
    g+=wire(iso(-170,n,-10),iso(170,n,-10),'currentColor',.65);
  }
  return '<g opacity=".12">'+g+'</g>';
}
function agent(k:Ink) {
  let out=layer(0,68,k,true);
  for(const [x,y] of [[-50,-50],[50,-50],[-50,50],[50,50]]){
    out+=wire(iso(x,y,8),iso(x,y,122),k.line,1);
  }
  out+=layer(33,58,k,false);
  for(let i=0;i<3;i++){
    const x=-44+i*32;
    out+=block(x,-26,40,22,51,18,k);
    for(let n=0;n<5;n++)out+=wire(iso(x+3,-20+n*8,58.3),iso(x+18,-20+n*8,58.3),k.right,1.5);
  }
  out+=layer(86,47,k,true);
  out+=block(-25,-25,99,50,50,15,k);
  out+=poly([iso(-17,-17,115),iso(17,-17,115),iso(17,17,115),iso(-17,17,115)],k.glow);
  return out;
}
function orders(k:Ink){
  let out=layer(-4,76,k,true);
  for(const [x,y,z] of [[-50,19,12],[-4,-14,36],[39,-46,61]]){
    for(let n=0;n<4;n++)out+=block(x-16,y-13,z+n*7,33,26,4,k);
    out+=wire(iso(x-10,y, z+26),iso(x+10,y,z+26),k.glow,3);
  }
  return out;
}
function local(k:Ink){
  let out=layer(-3,72,k,true);
  const sites=[[-41,-42,28],[0,-39,47],[37,-35,23],[-41,6,48],[0,5,77],[37,8,32],[-38,45,17],[1,41,32],[39,44,16]];
  for(const [x,y,h] of sites.sort((a,b)=>a[0]+a[1]-b[0]-b[1])){
    out+=block(x-11,y-10,5,22,20,h,k);
    out+=poly([iso(x-6,y-5,h+6),iso(x+6,y-5,h+6),iso(x+6,y+5,h+6),iso(x-6,y+5,h+6)],k.glow);
  }
  return out;
}
function research(k:Ink){
  let out=layer(-5,75,k,true);
  // Conceptual objective surface. The diagram contains no patient or experimental data.
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){
    const h=13+58*Math.exp(-((i-3.1)**2+(j-2.6)**2)/6)+i*3;
    out+=block(-62+i*18,-62+j*18,3,15,15,h,k);
  }
  return out;
}
const draw:Record<string,(k:Ink)=>string>={agent,backend:orders,local,research};
const plateLabels:Record<string,string[]>={agent:['REPORT','AGENTS','TOOLS'],backend:['ORDER','QUEUE','RESERVE'],local:['SHOP','EVIDENCE','ANSWER'],research:['BUDGET','FAIRNESS','UTILITY']};
export function illustration(p:Project,l:Locale, annotated=false):string {
  const k=inks[p.kind]??inks.agent;
  const labels=plateLabels[p.kind]??plateLabels.agent;
  const figure=(draw[p.kind]??agent)(k);
  const captions=annotated ? '<g class="drawing-labels">'+labels.map((label,i)=>{
    const y=76+i*67;
    return '<path d="M '+(348-i*5)+' '+(y+18)+' l 20 -18 h 29" fill="none" stroke="'+k.line+'" opacity=".65"/><text x="406" y="'+(y+4)+'">'+label+'</text>';
  }).join('')+'</g>':'';
  return '<svg class="blueprint" viewBox="'+(annotated?'40 32 465 260':'85 37 360 261')+'" role="img" aria-label="'+t(p.title,l)+(l==='zh'?'架构概念图':' architecture illustration')+'">'+baseGrid()+'<g class="sculpture">'+figure+'</g>'+captions+'</svg>';
}
export function showcase(l:Locale,base:string):string {
  const tabs=projects.map((p,i)=>'<button type="button" data-map-tab="'+p.slug+'" aria-pressed="'+(i===0)+'">'+({agent:'Agent',backend:'Java',local:'RAG',research:'ICU'}[p.kind]??p.kind)+'</button>').join('');
  const views=projects.map((p,i)=>'<div class="drawing-view" data-map-view="'+p.slug+'" '+(i?'hidden':'')+'><div class="drawing-title"><h2>'+t(p.title,l)+'</h2><span>'+({agent:'MULTI-AGENT SYSTEM',backend:'ORDER PIPELINE',local:'RETRIEVAL & TOOLS',research:'ALLOCATION MODEL'}[p.kind]??'')+'</span></div>'+illustration(p,l,true)+'<div class="drawing-bottom"><span>'+p.tags.slice(0,3).join(' · ')+'</span><a href="'+routeUrl({locale:l,type:'project',slug:p.slug},base)+'">'+(l==='zh'?'拆解项目':'Explore case')+' ↗</a></div></div>').join('');
  return '<section class="atlas" aria-label="'+(l==='zh'?'交互式项目图集':'Interactive project atlas')+'"><div class="atlas-controls"><span>'+(l==='zh'?'项目架构图集':'Architecture atlas')+'</span><div class="atlas-tabs" role="group" aria-label="'+(l==='zh'?'选择项目':'Select project')+'">'+tabs+'</div></div>'+views+'</section>';
}
