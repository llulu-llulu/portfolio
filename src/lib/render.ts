import { flowView } from './flow-view.ts';
import { workSpreads } from './work-spreads.ts';
import { signalStage } from './signal-stage.ts';
import { illustration, showcase } from './atlas.ts';
import { profile, projects, notes, t, routeUrl, url, type Route, type Locale, type Project, type Note } from './content.ts';

export const escape = (v:string) => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const e = escape;
const tr = (l:Locale,zh:string,en:string)=>l==='zh'?zh:en;
const icons:Record<string,string> = {
  arrow:'<path d="M7 17 17 7M7 7h10v10"/>', right:'<path d="m9 18 6-6-6-6"/>', left:'<path d="m15 18-6-6 6-6"/>',
  github:'<path d="M9 19c-4.8 1.5-4.8-2.5-6.7-3m13.4 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3.1-.4 6.4-1.5 6.4-7A5.4 5.4 0 0 0 19.7 5a5 5 0 0 0-.2-3.9S18.3.7 15.6 2.6a14.4 14.4 0 0 0-7.1 0C5.8.7 4.6 1.1 4.6 1.1A5 5 0 0 0 4.4 5a5.4 5.4 0 0 0-1.5 3.5c0 5.5 3.3 6.6 6.4 7a3.4 3.4 0 0 0-.9 2.6V22"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', download:'<path d="M12 3v12m-4-4 4 4 4-4M5 17v4h14v-4"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
  moon:'<path d="M21 13a8.7 8.7 0 0 1-10-10A9 9 0 1 0 21 13Z"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
  code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>', file:'<path d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6m-6 4h6"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.6"/><path d="m3 17 6-5 4 3 4-6 4 5"/>', film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 8 5 4-5 4z"/>',
};
export const icon=(name:string,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${icons[name]||icons.arrow}</svg>`;
const link=(href:string,label:string,cls='',ico='')=>`<a class="${cls}" href="${e(href)}">${e(label)}${ico?icon(ico):''}</a>`;
const tags=(items:string[])=>`<div class="tags">${items.map(x=>`<span>${e(x)}</span>`).join('')}</div>`;
const sectionHead=(_n:string,_k:string,title:string,description='',action='')=>
  `<div class="section-head"><div><h2>${e(title)}</h2>${description?`<p>${e(description)}</p>`:''}</div>${action}</div>`;
const route=(l:Locale,type:Route['type'],base:string,slug?:string)=>routeUrl({locale:l,type,slug},base);

export function titleFor(r:Route):string{
  const l=r.locale;
  if(r.type==='project')return t(projects.find(p=>p.slug===r.slug)!.title,l);
  if(r.type==='note')return t(notes.find(n=>n.slug===r.slug)!.title,l);
  return r.type==='projects'?tr(l,'项目作品','Projects'):r.type==='notes'?tr(l,'技术笔记','Technical notes'):tr(l,'个人作品集','Portfolio');
}
export function head(r:Route,base:string,styling:string):string{
  const name=t(profile.name,r.locale); const title=titleFor(r);
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f9fafb"><meta name="description" content="${e(t(profile.role,r.locale))} | ${e(name)}"><title>${e(title)} · ${e(name)}</title><link rel="icon" href="${url('favicon.svg',base)}" type="image/svg+xml"><script>(()=>{try{const v=localStorage.getItem('wl-theme');document.documentElement.dataset.theme=v==='light'||v==='dark'?v:matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'}catch{document.documentElement.dataset.theme='light'}})();</script>${r.type==='home'||r.type==='project'?`<script>try{if(matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem('wl-motion')==='paused')document.documentElement.dataset.motion='paused'}catch{}</script><link rel="stylesheet" href="${url('page-motion.css',base)}">`:''}${styling}${r.type==='project'?`<link rel="stylesheet" href="${url('flow-view.css',base)}">`:''}${r.type==='home'?`<link rel="stylesheet" href="${url('field-cover.css',base)}"><link rel="stylesheet" href="${url('work-spreads.css',base)}"><link rel="stylesheet" href="${url('field-notes.css',base)}"><link rel="stylesheet" href="${url('cover-motion.css',base)}"><link rel="stylesheet" href="${url('work-motion.css',base)}">`:r.type==='project'&&r.slug==='food-engine'?`<link rel="stylesheet" href="${url('signal-stage.css',base)}">`:''}`;
}
export function header(r:Route,base:string):string{
  const l=r.locale; const home=route(l,'home',base); const alt=routeUrl({...r,locale:l==='zh'?'en':'zh'},base);
  const nav=[{label:tr(l,'首页','Home'),href:home,active:r.type==='home'},{label:tr(l,'作品','Work'),href:route(l,'projects',base),active:r.type==='projects'||r.type==='project'},{label:tr(l,'科研','Research'),href:home+'#research',active:false},{label:tr(l,'笔记','Notes'),href:route(l,'notes',base),active:r.type==='notes'||r.type==='note'}];
  return `<a class="skip-link" href="#main">${tr(l,'跳转到内容','Skip to content')}</a><header class="site-header"><div class="nav-wrap"><a class="brand" href="${home}" aria-label="${e(t(profile.name,l))}"><span class="brand-mark">WL<span></span></span><span class="brand-text">wanli<span class="muted">.dev</span></span></a><button type="button" class="mobile-menu icon-button" aria-label="${tr(l,'打开导航','Open navigation')}" aria-expanded="false" aria-controls="nav-links">${icon('menu')}</button><nav id="nav-links" class="nav-links" aria-label="${tr(l,'主导航','Main navigation')}">${nav.map(x=>`<a class="nav-link ${x.active?'active':''}" href="${x.href}"${x.active?' aria-current="page"':''}>${e(x.label)}</a>`).join('')}</nav><div class="nav-tools">${(r.type==='home'||r.type==='project')?`<button hidden type="button" class="icon-button motion-toggle" aria-pressed="false" aria-label="${tr(l,'暂停页面动效','Pause page motion')}" data-pause="${tr(l,'暂停页面动效','Pause page motion')}" data-resume="${tr(l,'恢复页面动效','Resume page motion')}"><span class="motion-pause"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 3h2.5v10H4zm5.5 0H12v10H9.5z"/></svg></span><span class="motion-resume" hidden><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="m4 2 9 6-9 6z"/></svg></span></button>`:''}<a class="icon-button language" href="${alt}" aria-label="${tr(l,'Switch to English','切换中文')}">${l==='zh'?'EN':'中文'}</a><button class="icon-button theme-toggle" type="button" aria-label="${tr(l,'切换深浅色主题','Toggle color theme')}"><span class="sun-icon">${icon('sun')}</span><span class="moon-icon">${icon('moon')}</span></button><a class="icon-button gh-header" href="${e(profile.github)}" aria-label="GitHub" target="_blank" rel="noopener noreferrer">${icon('github')}</a></div></div></header>`;
}
function footer(l:Locale,base:string):string{
  return `<footer class="footer"><div class="footer-inner"><div><strong>wanli<span class="muted">.dev</span></strong><p>${tr(l,'为可靠的软件与可追溯的 AI 而构建。','Building reliable software and traceable AI.')}</p></div><div class="footer-links"><a href="${profile.github}" target="_blank" rel="noopener noreferrer">${icon('github')} GitHub</a>${profile.email ? `<a href="mailto:${profile.email}">${icon('mail')} ${tr(l,'邮件','Email')}</a>` : ''}${profile.resume ? `<a href="${url(profile.resume,base)}" download>${icon('download')} ${tr(l,'简历','Resume')}</a>` : ''}</div><span class="copyright">© 2026 ${e(t(profile.name,l))}<br>Astro · TypeScript · Tailwind CSS</span></div></footer>`;
}
function visual(p:Project,l:Locale,base:string):string {
  if (p.slug==='portfolio-studio') return `<div class="plate"><img loading="lazy" width="823" height="900" style="width:100%;height:185px;object-fit:cover;object-position:50% 15%" src="${url('assets/rebalancing-preview.webp',base)}" alt="${tr(l,'顺序调仓模拟界面','Sequential rebalancing interface')}"></div>`;
  return `<div class="plate plate-${e(p.kind)}">${illustration(p,l)}<span class="plate-caption">${tr(l,'架构概念图','Architecture study')}</span></div>`;
}
function projectCard(p:Project,l:Locale,base:string):string {
  return `<article class="work-card"><a href="${route(l,'project',base,p.slug)}">
    ${visual(p,l,base)}
    <div class="work-copy"><div class="work-meta"><span>${e(t(p.status,l))}</span><span>${e(t(p.period,l))}</span></div>
    <div class="work-heading"><h3>${e(t(p.title,l))}</h3><span aria-hidden="true">${icon('arrow',22)}</span></div>
    <p class="work-sub">${e(t(p.subtitle,l))}</p><p class="work-desc">${e(t(p.summary,l))}</p>${tags(p.tags.slice(0,4))}</div>
  </a></article>`;
}
function noteCard(n:Note,l:Locale,base:string):string{
  return `<a class="note-card" href="${route(l,'note',base,n.slug)}"><span class="note-icon">${icon('file',20)}</span><div><span class="note-category">${e(t(n.category,l))}</span><h3>${e(t(n.title,l))}</h3><p>${e(t(n.summary,l))}</p></div><span class="note-arrow">${icon('right')}</span></a>`;
}
function shopDemo(l:Locale,base:string):string {
  const q=(zh:string,en:string)=>tr(l,zh,en);
  const project=projects.find(p=>p.slug==='local-life');
  const rag=project?.code.find(c=>c.title==='ShopRagService.java');
  const source=rag?.url?.split('#')[0];
  const evidence=[
    [q('店铺','Shop'),q('青禾小馆 · 步行约 6 分钟','Qinghe Kitchen · 6 min walk')],
    [q('优惠券','Voucher'),q('双人餐 ¥88 · 今日可用','Meal for two · ¥88 · valid today')],
    [q('探店笔记','Review'),q('“两个人点这份刚好。”','“Just the right amount for two.”')]
  ];
  const scenarios=[
    [q('券有效','Valid voucher'),evidence[1][1],q('推荐青禾小馆。步行约 6 分钟，今天可用 ¥88 双人餐券。','Try Qinghe Kitchen, a six-minute walk away. The ¥88 voucher covers two today.')],
    [q('券已过期','Expired voucher'),q('双人餐 ¥88 · 昨日到期','Meal for two · ¥88 · expired yesterday'),q('青禾小馆适合两人就餐，但这张券昨天已过期。','Qinghe Kitchen suits two diners, but this voucher expired yesterday.')],
    [q('缺少券信息','Missing voucher record'),q('未检索到优惠券记录','No voucher record retrieved'),q('青禾小馆距离约 6 分钟。现有资料不足以确认今天有券。','Qinghe Kitchen is six minutes away. The available records do not establish whether a voucher is valid today.')]
  ];
  return `<section class="qa-studio" aria-label="${q('黑马点评问答示例','Heima Dianping Q&A example')}">
    <div class="studio-cap"><span>${q('黑马点评 / 店铺问答','HEIMA DIANPING / SHOP Q&A')}</span><span>${q('示例回放','Sample replay')}</span></div>
    <label hidden class="scenario-picker">${q('选择示例','Sample scenario')}<select>${scenarios.map(([name,voucher,answer])=>`<option data-voucher="${e(voucher)}" data-answer="${e(answer)}">${e(name)}</option>`).join('')}</select></label><div class="paper-mount"><div class="paper"><div class="paper-head"><span>${q('访客提问','Visitor question')}</span><i aria-hidden="true">“</i></div>
      <h2>${q('附近哪家适合两个人吃，今天还有券？','Where can two people eat nearby with a voucher today?')}</h2>
      <ol class="receipts">${evidence.map(([label,value])=>`<li><span>${e(label)}</span><strong>${e(value)}</strong></li>`).join('')}</ol>
      <div class="qa-outcome" aria-live="polite"><span class="qa-wait" hidden>${q('播放后查看引用与回答','Play to reveal the answer and its sources')}</span><span class="qa-answer">${q('推荐青禾小馆。步行约 6 分钟，今天可用 ¥88 双人餐券。','Try Qinghe Kitchen, a six-minute walk away. The ¥88 voucher covers two today.')}<small class="qa-cites">${q('〔店铺、优惠券〕','[Shop, voucher]')}</small></span></div>
    </div></div>
    <div class="studio-actions"><button hidden type="button" class="qa-play" data-play="${q('播放示例','Play example')}" data-skip="${q('显示完整回答','Show full answer')}" data-replay="${q('重新播放','Replay')}"><span aria-hidden="true">▶</span><b>${q('播放示例','Play example')}</b></button>${source?link(source+'#L38-L70',q('看 Java 实现','Java source'),'studio-source','arrow'):link(route(l,'project',base,'local-life'),q('查看项目','View project'),'studio-source','arrow')}</div>
  </section>`;
}

function home(l:Locale,base:string):string{
  const q=(zh:string,en:string)=>tr(l,zh,en);
  return `<section class="field-cover" aria-labelledby="field-name">
    <div class="field-frame">
      <div class="field-heading"><h1 id="field-name" lang="en">Wanli Lu</h1><p>${q('陆万里 · 开发者作品集','陆万里 · Developer portfolio')}</p></div>
      <div class="field-object" data-form="knot">
        <img class="field-poster" src="${url('assets/field-knot.webp',base)}" width="760" height="660" fetchpriority="high" alt="">
        <canvas data-field-art tabindex="0" role="button" aria-label="${q('互动雕塑，拖动旋转，点按或按回车切换作品','Interactive sculpture. Drag to rotate. Click or press Enter to change project.')}"></canvas>
      </div>
      <div class="field-profile"><p class="field-role">Java Backend <i>&amp;</i> AI Agents</p>
        <p class="field-bio">${q('我在大连理工读研。写后端，做多智能体系统，也研究有限的 ICU 资源该怎样分配。','A master’s student at Dalian University of Technology. I build backend systems and AI agents, and study how to allocate scarce ICU resources.')}</p>
        <div class="field-links">${link('#projects',q('浏览作品','Selected work'),'field-primary','right')}${link(profile.github,'GitHub','field-other','arrow')}${profile.resume?link(url(profile.resume,base),q('简历','Résumé'),'field-other'):''}${profile.email?link('mailto:'+profile.email,q('联系','Email'),'field-other'):''}</div>
      </div>
      <div class="field-caption">
        <div aria-live="polite" class="field-selected">
          <a class="field-project" data-project="knot" href="${route(l,'project',base,'research-compass')}"><small>${q('拖动旋转 · 点按换形','Drag to rotate · Tap to morph')}</small><strong>${q('研策罗盘','Research Compass')} ${icon('arrow',19)}</strong></a>
          <a class="field-project" data-project="orb" href="${route(l,'project',base,'food-engine')}" hidden><small>${q('拖动旋转 · 点按换形','Drag to rotate · Tap to morph')}</small><strong>${q('食刻引擎','Food Engine')} ${icon('arrow',19)}</strong></a>
        </div>
        <button type="button" class="field-next" hidden aria-label="${q('切换雕塑与作品','Change sculpture and project')}">${icon('right',21)}</button>
      </div>
    </div>
  </section>
  ${workSpreads(l,base)}
  <section class="section" id="about">${sectionHead('02','BACKGROUND',tr(l,'教育与技术栈','Background & toolkit'))}<div class="background-grid"><div class="panel education"><div class="panel-heading"><span class="panel-kicker">EDUCATION</span><span class="panel-icon">${icon('file')}</span></div><h3>${tr(l,'教育经历','Education')}</h3>${profile.education.map((x,i)=>`<div class="edu-row"><div class="edu-mark">${i===0?'DUT':'BUCT'}</div><div><h4>${e(t(x.school,l))}</h4><p>${e(t(x.degree,l))}</p><small>${e(x.period)}</small><p class="edu-note">${e(t(x.note,l))}</p></div></div>`).join('')}</div><div class="panel stack"><div class="panel-heading"><span class="panel-kicker">TOOLKIT</span><span class="panel-icon">${icon('code')}</span></div><h3>${tr(l,'技术栈','Technical toolkit')}</h3>${profile.skills.map(g=>`<div class="skill-group"><h4>${e(t(g.label,l))}</h4>${tags(g.items)}</div>`).join('')}</div></div></section>
  <section class="section" id="research">${sectionHead('03','RESEARCH',tr(l,'科研方向','Research'))}<article class="research-panel"><div><span class="soft-tag">${tr(l,'硕士在研 · 开题阶段','MASTER’S RESEARCH · PROPOSAL')}</span><h3>${tr(l,'容量约束下 ICU 持续照护优先级配置的多目标优化与方案选择','Multi-objective optimization and solution selection for capacity-constrained ICU continued care')}</h3><p>${tr(l,'以 48 小时为决策时点，围绕资源消耗、群体机会公平与总体效用开展方法设计。拟开展多目标配置、偏好选择和资源预测误差下的稳健性评价。','A fixed 48-hour decision point and three objectives: resources, group opportunity fairness and utility. Planned multi-objective allocation, preference-based selection and robustness evaluation.')}</p>${link(route(l,'project',base,'icu-optimization'),tr(l,'查看研究方法与边界','Read methodology & scope'),'quiet-link','arrow')}</div><div class="research-objectives"><div><span>01</span><strong>${tr(l,'资源消耗','Resource usage')}</strong><span>${tr(l,'预测床日','Predicted bed-days')}</span></div><div><span>02</span><strong>${tr(l,'群体机会公平','Opportunity fairness')}</strong><span>${tr(l,'群体选择率','Group selection rates')}</span></div><div><span>03</span><strong>${tr(l,'总体效用','Total utility')}</strong><span>${tr(l,'估计增量获益','Estimated utility')}</span></div></div></article></section>
  <section class="section" id="notes">${sectionHead('04','FIELD NOTES',tr(l,'技术与研究笔记','Technical & research notes'),tr(l,'记录工程取舍，以及仍在探索的问题。','Notes on engineering trade-offs and research questions.'),link(route(l,'notes',base),tr(l,'所有笔记','All notes'),'quiet-link','arrow'))}<div class="notes-list">${notes.slice(0,3).map(n=>noteCard(n,l,base)).join('')}</div></section>
  <section class="contact-panel"><div><span class="eyebrow">LET’S CONNECT</span><h2>${tr(l,'期待下一次合作。','Let’s build something together.')}</h2><p>${tr(l,'欢迎交流 Java 后端、AI 应用开发与智能决策相关的实习机会。','Open to internship conversations in backend development, AI applications and intelligent decision systems.')}</p></div>${profile.email ? `<a class="btn primary" href="mailto:${profile.email}">${icon('mail')} ${tr(l,'发送邮件','Send an email')} ${icon('arrow')}</a>` : `<a class="btn primary" href="${profile.github}">${icon('github')} GitHub ${icon('arrow')}</a>`}</section>`;
}
function projectDetail(p:Project,l:Locale,base:string):string{
  const section=(h:string,body:string)=>`<section class="detail-section"><h2>${h}</h2>${body}</section>`;
  return `<div class="breadcrumb">${link(route(l,'projects',base),tr(l,'所有项目','All projects'),'back-link','left')}<span>/</span><span>${e(t(p.title,l))}</span></div><section class="detail-hero project-flow-intro"><div><div class="eyebrow"><span class="soft-tag">${e(t(p.status,l))}</span></div><h1 style="view-transition-name:case-${e(p.slug)}">${e(t(p.title,l))}</h1><p class="detail-subtitle">${e(t(p.subtitle,l))}</p></div><div><p>${e(t(p.summary,l))}</p>${tags(p.tags)}<div class="detail-actions">${p.github?`<a class="btn primary" href="${p.github}" target="_blank" rel="noopener noreferrer">${icon('github')} ${tr(l,'查看公开源码','View public repository')} ${icon('arrow')}</a>`:''}${t(p.period,l)?`<span class="project-period">${e(t(p.period,l))}</span>`:''}</div></div></section>${flowView(p.slug,l)}${p.slug==='local-life'?shopDemo(l,base):p.slug==='food-engine'?`<details class="atlas-index"><summary>${tr(l,'探索订单与 Agent 的电路板演示','Explore the order and agent circuit boards')}</summary>${signalStage(l)}</details>`:''}${p.metrics.length?`<div class="metric-grid">${p.metrics.map(m=>`<div class="metric"><strong>${e(m.value)}</strong><span>${e(t(m.label,l))}</span></div>`).join('')}</div>`:''}<div class="detail-layout"><div class="detail-main">${section(tr(l,'背景与问题','Context & problem'),`<p>${e(t(p.problem,l))}</p><h3>${tr(l,'职责与边界','Role & scope')}</h3><p>${e(t(p.role,l))}</p>`)}${section(tr(l,'工程决策','Engineering decisions'),`<div class="highlight-list">${p.highlights.map((x,i)=>`<div><span>${String(i+1).padStart(2,'0')}</span><p>${e(t(x,l))}</p></div>`).join('')}</div>`)}${section(tr(l,'系统架构','System architecture'),`<p class="figure-caption">${tr(l,'依据已提供材料整理的架构示意，不代表实际运行拓扑。','Architecture sketch distilled from supplied material, not a live deployment topology.')}</p><div class="architecture">${p.architecture.map((a,i)=>`<div class="arch-node"><span class="arch-num">${String(i+1).padStart(2,'0')}</span><strong>${e(t(a.label,l))}</strong><div>${a.nodes.map(n=>`<span>${e(n)}</span>`).join('')}</div></div>${i<p.architecture.length-1?`<span class="arch-arrow" aria-hidden="true">→</span>`:''}`).join('')}</div>`)}${section(tr(l,'关键流程 / 时序图','Key flow / sequence diagram'),`<p class="figure-caption">${tr(l,'按主要调用先后顺序概括；并非完整时序或异常处理清单。','Summarizes the principal interaction sequence, not every edge case.')}</p><div class="sequence">${p.sequence.map((s,i)=>`<div class="sequence-row"><span class="seq-num">${String(i+1).padStart(2,'0')}</span><span class="seq-actor">${e(s.from)}</span><div class="seq-message"><span>${e(t(s.action,l))}</span><i></i></div><span class="seq-actor">${e(s.to)}</span></div>`).join('')}</div>`)}${p.media.length||p.code.length?section(tr(l,'项目资料','Project materials'),`
  <div class="asset-grid">${p.media.map(m=>`<figure>${m.kind==='image'?`<img loading="lazy" src="${url(m.src,base)}" alt="${e(t(m.caption,l))}">`:`<video controls preload="metadata" src="${url(m.src,base)}"></video>`}<figcaption>${e(t(m.caption,l))}</figcaption></figure>`).join('')}</div>
  ${p.code.map(c=>`<div class="code-block"><div class="code-head"><div><strong>${e(c.title)}</strong><span>${e(t(c.label,l))}</span></div>${c.url?link(c.url,tr(l,'原始文件','Original file'),'quiet-link','arrow'):''}</div><pre tabindex="0"><code>${e(c.content)}</code></pre></div>`).join('')}`):''}</div><aside class="detail-sidebar"><div class="panel evidence-panel"><span class="panel-kicker">EVIDENCE / SCOPE</span><h3>${tr(l,'材料来源与边界','Evidence & scope')}</h3><p>${e(t(p.evidence,l))}</p></div><nav class="panel sibling-panel"><span class="panel-kicker">MORE WORK</span>${projects.filter(x=>x.slug!==p.slug).map(x=>link(route(l,'project',base,x.slug),t(x.title,l),'sibling-link','arrow')).join('')}</nav></aside></div>`;
}
function listPage(l:Locale,base:string,type:'projects'|'notes'):string{
  const isProjects=type==='projects';return `<div class="page-heading"><div class="eyebrow">${isProjects?'WORK / INDEX':'NOTES / INDEX'}</div><h1>${isProjects?tr(l,'项目作品','Project work'):tr(l,'技术与研究笔记','Technical & research notes')}</h1><p>${isProjects?tr(l,'以可核对的项目材料组织工程方案、关键流程与研究边界。','Engineering designs, key flows and research scope grounded in supplied material.'):tr(l,'围绕项目中的工程问题与研究方法，整理学习笔记。','Learning notes drawn from engineering questions and research methods.')}</p></div>${isProjects?`<details class="atlas-index"><summary>${tr(l,'探索四个项目的架构图','Explore the four architecture studies')}</summary>${showcase(l,base)}</details><div class="project-grid">${projects.map(p=>projectCard(p,l,base)).join('')}</div>`:`<div class="notes-list notes-page">${notes.map(n=>noteCard(n,l,base)).join('')}</div>`}`;
}
function noteDetail(n:Note,l:Locale,base:string):string{
  return `<article class="note-article"><div class="breadcrumb">${link(route(l,'notes',base),tr(l,'所有笔记','All notes'),'back-link','left')}</div><div class="page-heading"><div class="eyebrow">${e(t(n.category,l))}</div><h1>${e(t(n.title,l))}</h1><p>${e(t(n.summary,l))}</p></div>${n.sections.map(s=>`<section><h2>${e(t(s.title,l))}</h2><p>${e(t(s.body,l))}</p></section>`).join('')}${n.source?link(n.source,tr(l,'阅读源码或参考文档','Read the source or documentation'),'quiet-link','arrow'):''}<p class="note-disclaimer">${tr(l,'学习整理 · 此笔记基于现有项目或研究资料形成，不是性能测试报告。','Learning note derived from the supplied work or research materials; not a benchmark report.')}</p></article>`;
}
export function body(r:Route,base:string):string{
  const l=r.locale;const content=r.type==='home'?home(l,base):r.type==='project'?projectDetail(projects.find(p=>p.slug===r.slug)!,l,base):r.type==='note'?noteDetail(notes.find(n=>n.slug===r.slug)!,l,base):listPage(l,base,r.type);
  return `${header(r,base)}<main id="main" class="container antialiased ${r.type==='home'?'home-page':'inner-page'}">${content}</main>${footer(l,base)}<script src="${url('site.js',base)}" defer></script>${r.type==='project'?`<script src="${url('page-motion.js',base)}" defer></script><script src="${url('flow-view.js',base)}" defer></script>`:''}${r.type==='home'?`<script src="${url('page-motion.js',base)}" defer></script><script src="${url('cover-motion.js',base)}" defer></script><script src="${url('work-motion.js',base)}" defer></script><script src="${url('field-art.js',base)}" defer></script><script src="${url('field-cover.js',base)}" defer></script>`:r.type==='project'&&r.slug==='food-engine'?`<script src="${url('signal-stage.js',base)}" defer></script>`:''}`;
}
export function document(r:Route,base:string,styles:string):string{return `<!doctype html><html lang="${r.locale==='zh'?'zh-CN':'en'}"><head>${head(r,base,styles)}</head><body>${body(r,base)}</body></html>`;}
