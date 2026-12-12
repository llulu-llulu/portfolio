import { pixelBot } from './pixel-bot.ts';
import { projects, notes, t, url, type Locale, type Project } from './content.ts';
import { escape as e, icon, link, tags, route } from './ui.ts';
import { showcase } from './atlas.ts';
import { caseArt } from './case-art.ts';
import { caseLab } from './case-lab.ts';
import { flowView } from './flow-view.ts';
import { signalStage } from './signal-stage.ts';
import { shopDemo } from './shop-demo.ts';

const covers: Record<string,{hue:number, topics:string[], label:string, image?:string}> = {
  'research-compass': {hue:216, topics:['ai'], label:'Multi-agent AI', image:'compass'},
  'food-engine': {hue:25, topics:['backend'], label:'Order engine', image:'order'},
  'local-life': {hue:172, topics:['ai','backend'], label:'Local services'},
  'icu-optimization': {hue:289, topics:['research'], label:'Operations research'},
  'portfolio-studio': {hue:150, topics:['backend'], label:'Portfolio tools'},
};
const number = (n:number) => String(n).padStart(2,'0');

function artifact(p:Project,base:string){
  const {image}=covers[p.slug];
  const layers=image
    ? `<img src="${url('assets/'+image+'-core.svg',base)}" width="420" height="360" alt="">`
    : caseArt(p.slug);
  return `<div class="artifact ${image==='compass'?'agents':image?'orders':'model'}" aria-hidden="true">
    <div class="orbital-plane"><i></i><i></i><i></i></div>${layers}
  </div>`;
}

export function projectIndex(l:Locale,base:string) {
  const zh=l==='zh';
  const groups=[['all',zh?'全部':'All'],['ai',zh?'AI 应用':'AI apps'],['backend',zh?'后端工程':'Backend'],['research',zh?'科研':'Research']];
  const tiles=projects.map(p=>{
    const {hue,topics,label}=covers[p.slug];
    return `<a class="exhibit" data-topics="${topics.join(' ')}" style="--hue:${hue}" href="${route(l,'project',base,p.slug)}">
      <div class="exhibit-cover">
        <span class="exhibit-label"><b>${e(p.number)}</b> / ${label}</span>
        ${artifact(p,base)}
      </div>
      <div class="exhibit-copy"><div><h2>${e(t(p.title,l))}</h2><span>${icon('arrow',22)}</span></div>
        <p>${e(t(p.subtitle,l))}</p>${tags(p.tags.slice(0,3))}
      </div>
    </a>`;
  }).join('');
  return `<header class="collection">
    <canvas class="summits pixel-city" aria-hidden="true"></canvas>
    ${pixelBot(l)}
    <div class="collection-copy"><div class="catalog-mark"><i></i> PROJECT ARCHIVE</div>
    <h1>${zh?'项目作品':'Projects'}<sup>${number(projects.length)}</sup></h1>
    <p>${zh?'从接口到决策，逐步演示系统如何运行。':'Step through each system, from API calls to decisions.'}</p></div>
    </header>
    <div class="gallery-bar" hidden>
      <div role="group" aria-label="${zh?'按方向筛选':'Filter projects'}" class="gallery-filters">
        ${groups.map(([key,label])=>`<button type="button" data-group="${key}" aria-pressed="${key==='all'}">${label}</button>`).join('')}
      </div>
      <div role="group" aria-label="${zh?'切换布局':'Change layout'}" class="gallery-layout">
        ${['grid','list'].map((key,i)=>{
          const label=i?(zh?'列表':'List'):(zh?'画廊':'Gallery');
          return `<button aria-label="${label}" title="${label}" type="button" data-layout="${key}" aria-pressed="${!i}">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round"><path d="${i?'M2 4h1m4 0h9M2 9h1m4 0h9M2 14h1m4 0h9':'M2 2h5v5H2zM11 2h5v5h-5zM2 11h5v5H2zM11 11h5v5h-5z'}"/></svg></button>`;
        }).join('')}
      </div>
    </div>
    <div class="exhibits" data-view="grid" aria-live="polite">${tiles}</div>
    <details class="atlas-index"><summary>${zh?'探索项目架构图':'Explore architecture models'}</summary>${showcase(l,base)}</details>`;
}

function details(p:Project,l:Locale,base:string) {
  const zh=l==='zh', research=p.slug==='icu-optimization';
  const options = notes.filter(n=>n.project===p.slug);
  const sections = [
    {id:'context', heading:research?(zh?'研究问题':'Research question'):(zh?'项目背景':'Context'),
      body:`<p>${e(t(p.problem,l))}</p><p>${e(t(p.role,l))}</p>`},
    {id:'design', heading:zh?'关键设计':'Design decisions',
      body:`<ol class="decisions">${p.highlights.map((x,i)=>`<li><span>${number(i+1)}</span><p>${e(t(x,l))}</p></li>`).join('')}</ol>`},
    {id:'architecture', heading:research?(zh?'研究框架':'Study design'):(zh?'系统架构':'Architecture'),
      body:`<ol class="strata">${p.architecture.map((a,i)=>`<li>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">
            ${p.architecture.map((_,k)=>`<path opacity="${k===i?1:.38}" fill="${k===i?'currentColor':'none'}" d="M2 ${7+k*4}l12-5 12 5-12 5z"/>`).join('')}
          </svg><strong>${e(t(a.label,l))}</strong>${tags(a.nodes)}</li>`).join('')}</ol>`},
    {id:'sequence', heading:research?(zh?'研究步骤':'Study sequence'):(zh?'调用时序':'Call sequence'),
      body:`<ol class="requests">${p.sequence.map((s,i)=>`<li><small>${number(i+1)}</small><span>${e(s.from)}</span><div><span>${e(t(s.action,l))}</span><i></i></div><span>${e(s.to)}</span></li>`).join('')}</ol>`},
  ];
  if(p.media.length||p.code.length)sections.push({id:'sources',heading:zh?'项目资料':'Project materials',
    body:p.media.map(m=>`<figure>${m.kind==='image'?`<img loading="lazy" src="${url(m.src,base)}" alt="${e(t(m.caption,l))}">`:`<video controls preload="metadata" src="${url(m.src,base)}"></video>`}<figcaption>${e(t(m.caption,l))}</figcaption></figure>`).join('')+
      p.code.map(c=>`<div class="code-block"><div class="code-head"><div><strong>${e(c.title)}</strong><span>${e(t(c.label,l))}</span></div>${c.url?link(c.url,zh?'原始文件':'Source','quiet-link','arrow'):''}</div><pre tabindex="0"><code>${e(c.content)}</code></pre></div>`).join('')});
  if(options.length)sections.push({id:'articles',heading:zh?'相关笔记':'Related notes',
    body:`<div class="related-notes">${options.map(n=>link(route(l,'note',base,n.slug),t(n.title,l),'sibling-link','arrow')).join('')}</div>`});
  return `<div class="case-chapters">
    <aside><nav aria-label="${zh?'本页目录':'On this page'}">
      ${sections.map(({id,heading},i)=>`<a href="#${id}"><span>${number(i+1)}</span> ${heading}</a>`).join('')}
      <div class="scope"><strong>${zh?'范围说明':'Scope'}</strong><p>${e(t(p.evidence,l))}</p></div>
    </nav></aside>
    <div>${sections.map(({id,heading,body},i)=>`<section class="detail-section" id="${id}" data-arrive><h2><small>${number(i+1)}</small>${heading}</h2>${body}</section>`).join('')}</div>
  </div>`;
}

export function projectDetail(p:Project,l:Locale,base:string){
  const zh=l==='zh', {hue,label}=covers[p.slug];
  const i=projects.indexOf(p), count=projects.length;
  const next=projects[(i+1)%count], prev=projects[(i+count-1)%count];
  const period=t(p.period,l);
  const extra=p.slug==='local-life'?shopDemo(l,base):p.slug==='food-engine'
    ? `<details class="atlas-index"><summary>${zh?'探索订单与 Agent 的电路板演示':'Explore the order and agent circuit boards'}</summary>${signalStage(l)}</details>`
    : caseLab(p.slug,l);
  const adjacent=(item:Project,back:boolean)=>`<a class="adjacent" href="${route(l,'project',base,item.slug)}" aria-label="${back?(zh?'上一个':'Previous'):(zh?'下一个':'Next')} · ${e(t(item.title,l))}">${icon(back?'left':'right',17)}</a>`;
  return `<article class="case-study" style="--hue:${hue}">
    <nav class="case-return">${link(route(l,'projects',base),zh?'全部项目':'All projects','back-link','left')}<div>
      ${adjacent(prev,true)} <span>${number(i+1)} / ${number(count)}</span> ${adjacent(next,false)}
    </div></nav>
    <header class="case-cover"><canvas class="pixel-city case-city" data-id="${p.number}" aria-hidden="true"></canvas>
      <div class="case-copy">
        <div class="catalog-mark"><i></i> ${label} ${period?`<time>${e(period)}</time>`:''}</div>
        <h1>${e(t(p.title,l))}</h1>
        <h2>${e(t(p.subtitle,l))}</h2>
        <p>${e(t(p.summary,l))}</p>
        ${tags(p.tags)}
        <div class="case-actions">
          <a href="#walkthrough" class="start-case"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M3 2.7q0-1 1-.6l9 5.3q.7.6 0 1.2L4 14q-1 .5-1-.6z"/></svg>${zh?(p.slug==='icu-optimization'?'查看研究流程':'流程演示'):'Walkthrough'}</a>
          ${p.github?`<a href="${e(p.github)}" target="_blank" rel="noopener noreferrer">${icon('github')} GitHub ${icon('arrow',16)}</a>`:link('#architecture',zh?'查看架构':'Architecture','','arrow')}
        </div>
      </div>
      ${artifact(p,base)}
    </header>
    <div id="walkthrough">${flowView(p.slug,l,true)}</div>
    ${extra}
    ${p.metrics.length?`<div class="case-stats">${p.metrics.map(m=>`<div><b>${e(m.value)}</b> <span>${e(t(m.label,l))}</span></div>`).join('')}</div>`:''}
    ${details(p,l,base)}
    <a class="next-project" style="--hue:${covers[next.slug].hue}" href="${route(l,'project',base,next.slug)}">
      <div><small>${zh?'下一个项目':'Next project'} &nbsp; / &nbsp; ${e(next.number)}</small><strong>${e(t(next.title,l))} ${icon('arrow',26)}</strong></div>
      ${artifact(next,base)}
    </a>
  </article>`;
}
