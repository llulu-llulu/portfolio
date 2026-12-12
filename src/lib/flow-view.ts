import { projectFlows, type ProjectFlow, type FlowNode } from './project-flows.ts';
import type { Locale } from './content.ts';

const esc = (s:string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const count = (n:number) => String(n).padStart(2,'0');
type LayoutNode = FlowNode & {width:number; height:number};
type Edge = {from:string; to:string; steps:number[]};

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

function layout(flow:ProjectFlow, portrait:boolean):{nodes:LayoutNode[],width:number,height:number} {
  const {nodes}=flow;
  if (!portrait) return {nodes:nodes.map(n=>({...n,width:112,height:48})),width:760,height:290};
  const depth = new Map<string,number>();
  for (const step of flow.steps) {
    const row = step.from.length ? 1+Math.max(...step.from.map(id=>depth.get(id)??0)) : 0;
    for (const id of step.to) depth.set(id,Math.max(depth.get(id)??0,row));
  }
  const ranks:FlowNode[][]=[];
  for (const node of nodes) (ranks[depth.get(node.id)??0]??=[]).push(node);
  const placed:LayoutNode[]=[];
  ranks.forEach((rank,row)=>{
    const cell=360/rank.length;
    rank.sort((a,b)=>a.y-b.y).forEach((n,col)=>placed.push({
      ...n,x:cell*(col+.5),y:37+row*72,width:Math.min(147,cell-10),height:44
    }));
  });
  return {nodes:placed,width:360,height:74+72*(ranks.length-1)};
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

function chart(slug:string,flow:ProjectFlow,lang:number,portrait:boolean):string {
  const {nodes,width,height}=layout(flow,portrait);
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
      <path class="runtime-node-notch" d="M -11 ${-n.height/2} h22"/>
      <text class="runtime-node-label${compact?' runtime-compact':''}" x="0" y="1" dominant-baseline="central" text-anchor="middle">${esc(label)}</text></g>`;
  }).join('');
  const marker=(name:string,fill:string)=>`<marker id="${id}-${name}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 4L0 8z" fill="${fill}"/></marker>`;
  return `<svg class="runtime-chart runtime-${portrait?'narrow':'wide'}" role="img" aria-label="${esc(nodes.map(n=>n.label[lang]).join(' · '))}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"><defs>${marker('direction','var(--flow-line)')}${marker('active','var(--flow-accent)')}</defs>${edges}${boxes}</svg>`;
}

export function flowView(slug:string,locale:Locale):string {
  const flow=projectFlows[slug];
  if(!flow || !flow.steps.length) return '';
  const zh=locale==='zh',lang=zh?0:1,method=slug==='icu-optimization';
  const title=method?(zh?'研究流程推演':'Research workflow'):(zh?'系统运行推演':'System walkthrough');
  const panels=flow.steps.map((step,i)=>`<article id="flow-panel-${slug}-${i}" class="runtime-step-panel" data-panel="${i}">
    <h3><span>${count(i+1)} / ${count(flow.steps.length)}</span>${esc(step.title[lang])}</h3><dl>
    <div><dt>${zh?'输入':'Input'}</dt><dd>${esc(step.input[lang])}</dd></div>
    <div><dt>${zh?'输出':'Output'}</dt><dd>${esc(step.output[lang])}</dd></div></dl></article>`).join('');
  const buttons=flow.steps.map((step,i)=>`<button type="button" class="runtime-step" data-flow-step="${i}" aria-label="${count(i+1)} ${esc(step.title[lang])}" aria-controls="flow-panel-${slug}-${i}" aria-pressed="${i===0}"><span>${count(i+1)}</span> ${esc(step.title[lang])}</button>`).join('');
  return `<section class="runtime-flow" data-project="${esc(slug)}" data-step="0" data-playing="false" aria-labelledby="flow-title-${slug}" data-start="${zh?'播放':'Play'}" data-pause="${zh?'暂停':'Pause'}" data-replay="${zh?'重播':'Replay'}">
    <div class="runtime-heading"><h2 id="flow-title-${slug}">${title}</h2><p>${esc(flow.caption[lang])}</p></div>
    <div class="runtime-console">
      <div class="runtime-board">${chart(slug,flow,lang,false)}${chart(slug,flow,lang,true)}</div>
      <div class="runtime-reader">${panels}</div>
      <div class="runtime-controls" hidden><button type="button" data-flow-play class="runtime-play">
        <svg class="runtime-play-icon" aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path class="runtime-glyph-play" d="M4 2.5 13 8 4 13.5Z"/>
          <path class="runtime-glyph-pause" d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"/>
        </svg><span class="runtime-play-label">${zh?'播放':'Play'}</span></button>
        <div class="runtime-steps" role="group" aria-label="${zh?'选择步骤':'Select a step'}">${buttons}</div></div>
    </div></section>`;
}
