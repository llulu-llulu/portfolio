import { projectFlows, type ProjectFlow, type FlowNode } from './project-flows.ts';
import type { Locale } from './content.ts';

const esc = (s:string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const count = (n:number) => String(n).padStart(2,'0');
type LayoutNode = FlowNode & {width:number; height:number};
type Edge = {from:string; to:string; steps:number[]};

// Node IDs refer to the same operation in both languages and both layouts.
const database = 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0';
const documentPath = 'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h4';
const glyph:Record<string,string> = {
  api:'M8 5H4v14h4M16 5h4v14h-4M8 12h8m-4-4 4 4-4 4',
  tools:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17h7m-3.5-3.5v7',
  technical:'M3 4v16h18M6 15l4-5 4 3 7-9m-5 0h5v5',
  news:'M3 6h4v12a2 2 0 0 1-4 0zM5 20h14a2 2 0 0 0 2-2V3H7v3M11 8h6m-6 4h6m-6 4h3',
  risk:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM12 7v5m0 3v.4',
  decision:'M3 4h2q4 0 6 5t6 3h4M3 20h2q4 0 6-5t6-3M17 8l4 4-4 4',
  report:documentPath, db:database, store:database, detail:documentPath,
  reserve:'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
  queue:'M3 5h18v14H3zM3 6l9 7 9-7',
  consumer:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5',
  question:'M3 4h18v13H9l-6 4zM10 9a2 2 0 1 1 3 2l-1 1m0 2v.1',
  index:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6M7 10h6',
  llm:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM18 2v6m-3-3h6',
  records:'M8 3h13v14H8zM4 7v14h13M12 8h5m-5 4h3',
  reply:'M3 4h18v13H9l-6 4zM8 10l3 3 5-5',
  cohort:'M2 12h5l3-7 4 14 3-7h5',
  stay:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l4 2',
  utility:'M3 20h18M5 16v-5m7 5V4m7 12V8',
  allocate:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zm6 10h4v6h-4z',
  assess:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 12l3 3 6-6',
  snapshot:'M3 5h18v14H3zM3 10h18M9 10v9',
  editor:'M3 20l1-5L16 3l4 4L8 19zM13 6l4 4M13 20h8',
  domain:'M8 6l-6 6 6 6m8-12 6 6-6 6m-2-15-4 18',
};

function edgesOf(flow:ProjectFlow):Edge[] {
  const edges = new Map<string,Edge>();
  flow.steps.forEach((step,index) => {
    for (const from of step.from) for (const to of step.to) {
      if (from===to) continue;
      const key=from+'/'+to;
      if (!edges.has(key)) edges.set(key,{from,to,steps:[]});
      edges.get(key)!.steps.push(index);
    }
  });
  return Array.from(edges.values());
}

function layout(flow:ProjectFlow, portrait:boolean, detail:boolean):{nodes:LayoutNode[],width:number,height:number} {
  const {nodes}=flow;
  if (detail && !portrait) return {nodes:nodes.map(n=>({...n,y:n.y+15,width:112,height:70})),width:760,height:320};
  if (!portrait) return {nodes:nodes.map(n=>({...n,width:112,height:48})),width:760,height:290};
  const depth = new Map<string,number>();
  for (const step of flow.steps) {
    const row = step.from.length ? 1+Math.max(...step.from.map(id=>depth.get(id)??0)) : 0;
    for (const id of step.to) depth.set(id,Math.max(depth.get(id)??0,row));
  }
  const ranks:FlowNode[][]=[];
  for (const node of nodes) (ranks[depth.get(node.id)??0]??=[]).push(node);
  const placed:LayoutNode[]=[];
  const pitch=detail?90:72, inset=detail?46:37;
  ranks.forEach((rank,row)=>{
    const cell=360/rank.length;
    rank.sort((a,b)=>a.y-b.y).forEach((n,col)=>placed.push({
      ...n,x:cell*(col+.5),y:inset+row*pitch,width:Math.min(147,cell-10),height:detail?58:44
    }));
  });
  return {nodes:placed,width:360,height:2*inset+pitch*(ranks.length-1)};
}

function connection(a:LayoutNode,b:LayoutNode,portrait:boolean):string {
  const vertical=portrait ? a.y!==b.y : Math.abs(a.x-b.x)<70;
  if(vertical) {
    const direction=Math.sign(b.y-a.y)||1;
    const y1=a.y+direction*a.height/2,y2=b.y-direction*(b.height/2+4), mid=(y1+y2)/2;
    return `M ${a.x} ${y1} C ${a.x} ${mid} ${b.x} ${mid} ${b.x} ${y2}`;
  }
  const direction=Math.sign(b.x-a.x)||1;
  const x1=a.x+direction*a.width/2,x2=b.x-direction*(b.width/2+4),mid=(x1+x2)/2;
  return `M ${x1} ${a.y} C ${mid} ${a.y} ${mid} ${b.y} ${x2} ${b.y}`;
}

function chart(slug:string,flow:ProjectFlow,lang:number,portrait:boolean,detail:boolean):string {
  const {nodes,width,height}=layout(flow,portrait,detail);
  const id='flow-'+slug+(portrait?'-n':'-w');
  const nodeById=new Map(nodes.map(n=>[n.id,n]));
  const edges=edgesOf(flow).map(edge=>{
    const a=nodeById.get(edge.from)!,b=nodeById.get(edge.to)!;
    const path=connection(a,b,portrait);
    return `<g class="runtime-edge" data-at="${edge.steps.join(' ')}">
      <path class="runtime-wire" d="${path}" marker-end="url(#${id}-direction)"/>
      <path class="runtime-hotwire" d="${path}" marker-end="url(#${id}-active)"/>
      <path class="runtime-packet" pathLength="100" d="${path}"/></g>`;
  }).join('');
  const boxes=nodes.map(n=>{
    const at=flow.steps.flatMap((s,i)=>s.to.includes(n.id)?[i]:[]);
    const from=flow.steps.flatMap((s,i)=>s.from.includes(n.id)?[i]:[]);
    const label=n.label[lang];
    const compact=label.length>13;
    return `<g class="runtime-node" transform="translate(${n.x} ${n.y})" data-at="${at.join(' ')}" data-from="${from.join(' ')}" data-current="${at.includes(0)}">
      <rect class="runtime-halo" x="${-n.width/2-3}" y="${-n.height/2-3}" width="${n.width+6}" height="${n.height+6}" rx="9"/>
      <rect class="runtime-box" x="${-n.width/2}" y="${-n.height/2}" width="${n.width}" height="${n.height}" rx="6"/>
      ${detail?`<path class="runtime-symbol" transform="${portrait?'translate(-9 -19) scale(.75)':'translate(-11 -24) scale(.92)'}" d="${glyph[n.id]??documentPath}"/>`:`<path class="runtime-node-notch" d="M -11 ${-n.height/2} h22"/>`}
      <text class="runtime-node-label${compact?' runtime-compact':''}" x="0" y="${detail?(portrait?11:13):1}" dominant-baseline="central" text-anchor="middle">${esc(label)}</text></g>`;
  }).join('');
  const marker=(name:string,fill:string)=>`<marker id="${id}-${name}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 4L0 8z" fill="${fill}"/></marker>`;
  return `<svg class="runtime-chart runtime-${portrait?'narrow':'wide'}" role="img" aria-label="${esc(nodes.map(n=>n.label[lang]).join(' · '))}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><defs>${marker('direction','var(--flow-line)')}${marker('active','var(--flow-accent)')}</defs>${edges}${boxes}</svg>`;
}

export function flowView(slug:string,locale:Locale,detail=false):string {
  const flow=projectFlows[slug];
  if(!flow || !flow.steps.length) return '';
  const zh=locale==='zh',lang=zh?0:1,method=slug==='icu-optimization';
  const title=method?(zh?'研究流程推演':'Research workflow'):(zh?'系统运行推演':'System walkthrough');
  const panels=flow.steps.map((step,i)=>`<article id="flow-panel-${slug}-${i}" class="runtime-step-panel" data-panel="${i}">
    <h3><span>${count(i+1)} / ${count(flow.steps.length)}</span>${esc(step.title[lang])}</h3><dl>
    <div><dt>${zh?'输入':'Input'}</dt><dd>${esc(step.input[lang])}</dd></div>
    <div><dt>${zh?'输出':'Output'}</dt><dd>${esc(step.output[lang])}</dd></div></dl></article>`).join('');
  const buttons=flow.steps.map((step,i)=>{
    const name=esc(step.title[lang]);
    return `<button type="button" class="runtime-step" data-flow-step="${i}" aria-label="${count(i+1)} ${name}" aria-controls="flow-panel-${slug}-${i}" aria-pressed="${i===0}"><span>${count(i+1)}</span> ${detail?`<b>${name}</b>`:name}</button>`;
  }).join('');
  return `<section class="runtime-flow" data-project="${esc(slug)}" data-step="0" data-playing="false" aria-labelledby="flow-title-${slug}" data-start="${zh?'播放':'Play'}" data-pause="${zh?'暂停':'Pause'}" data-replay="${zh?'重播':'Replay'}">
    <div class="runtime-heading"><h2 id="flow-title-${slug}">${title}</h2><p>${esc(flow.caption[lang])}</p></div>
    <div class="runtime-console">
      <div class="runtime-board">${chart(slug,flow,lang,false,detail)}${chart(slug,flow,lang,true,detail)}</div>
      <div class="runtime-reader">${panels}</div>
      <div class="runtime-controls" hidden><button type="button" data-flow-play class="runtime-play">
        <svg class="runtime-play-icon" aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path class="runtime-glyph-play" d="M4 2.5 13 8 4 13.5Z"/>
          <path class="runtime-glyph-pause" d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"/>
        </svg><span class="runtime-play-label">${zh?'播放':'Play'}</span></button>
        <div class="runtime-steps" role="group" aria-label="${zh?'选择步骤':'Select a step'}">${buttons}</div></div>
    </div></section>`;
}
