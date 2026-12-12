import { quickSearch } from './quick-search.ts';
import { noteIndex } from './note-index.ts';
import { casebookHero, casebookWork } from './casebook-home.ts';
import { about } from './about.ts';
import { noteReader } from './note-reader.ts';
import { projectDetail, projectIndex } from './cases.ts';
import { escape as e, tr, icon, link, tags, route } from './ui.ts';
export { escape, icon } from './ui.ts';
import { profile, projects, notes, t, routeUrl, url, type Route, type Locale, type Note } from './content.ts';

const sectionHead=(_n:string,_k:string,title:string,description='',action='')=>
  `<div class="section-head"><div><h2>${e(title)}</h2>${description?`<p>${e(description)}</p>`:''}</div>${action}</div>`;
export function titleFor(r:Route):string{
  const l=r.locale;
  if(r.type==='about')return tr(l,'关于我','About me');
  if(r.type==='project')return t(projects.find(p=>p.slug===r.slug)!.title,l);
  if(r.type==='note')return t(notes.find(n=>n.slug===r.slug)!.title,l);
  return r.type==='projects'?tr(l,'项目作品','Projects'):r.type==='notes'?tr(l,'技术笔记','Technical notes'):tr(l,'个人作品集','Portfolio');
}
export function head(r:Route,base:string,styling:string):string {
  const l = r.locale;
  const name = t(profile.name, l);
  const title = r.type === 'home' ? t(profile.role,l) : titleFor(r);
  const item = r.type === 'project' ? projects.find(p=>p.slug===r.slug)
    : r.type === 'note' ? notes.find(n=>n.slug===r.slug) : null;
  const description = item ? t(item.summary,l) : r.type === 'notes'
    ? tr(l,'检索后端、AI 应用和科研方法笔记。','Search notes on backend development, AI applications and research methods.')
    : tr(l,'陆万里的工程项目与研究笔记，涵盖 Java 后端、AI Agent 和 ICU 资源分配。','Wanli Lu’s Java backend, AI agent and ICU resource allocation projects and notes.');
  const animated = r.type === 'home' || r.type === 'project';
  const pages = process.env.PAGES_SITE || 'https://llulu-llulu.github.io';
  const href = (locale:Locale)=>e(new URL(routeUrl({...r,locale},base), pages).href);
  const css = [
    'page-motion', ...(animated ? ['flow-view'] : []),
    ...(r.type==='project' && r.slug==='food-engine' ? ['signal-stage'] : []),
    'tokens','casebook-base','quick-search',r.type==='home'?'casebook-home':'casebook-inner',
    ...(r.type==='home' ? ['tool-ribbon','kinetic'] : []),
    ...(['notes','note'].includes(r.type) ? ['note-index'] : []),
    ...(r.type==='about' ? ['about'] : []),
    ...(['project','projects'].includes(r.type) ? ['case-art','gallery'] : []),
    ...(r.type==='project' && !['food-engine','local-life'].includes(r.slug!) ? ['case-lab'] : []),
    'pixel-scene', ...(['projects','home'].includes(r.type)?['pixel-bot']:[]),
  ];
  return `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${e(title)} · ${e(name)}</title>
    <meta name="description" content="${e(description)}">
    <link rel="canonical" href="${href(l)}">
    <link rel="alternate" hreflang="zh-CN" href="${href('zh')}">
    <link rel="alternate" hreflang="en" href="${href('en')}">
    <meta property="og:title" content="${e(title)} · ${e(name)}">
    <meta property="og:description" content="${e(description)}">
    <meta property="og:url" content="${href(l)}">
    <meta property="og:type" content="${r.type==='note'?'article':'website'}">
    <link rel="icon" href="${url('favicon.svg',base)}" type="image/svg+xml">
    <script>(()=>{const root=document.documentElement;root.classList.add('has-script');
      let theme,paused;
      try{theme=localStorage.getItem('wl-theme');paused=localStorage.getItem('wl-motion')==='paused'}catch{}
      root.dataset.theme=theme==='light'?'light':'dark';
      if(paused||matchMedia('(prefers-reduced-motion:reduce)').matches)root.dataset.motion='paused';
    })();</script>${styling}${css.map(file=>`<link rel="stylesheet" href="${url(file+'.css',base)}">`).join('')}`;
}
export function header(r:Route,base:string):string{
  const l=r.locale; const home=route(l,'home',base); const alt=routeUrl({...r,locale:l==='zh'?'en':'zh'},base);
  const research=r.type==='project' && r.slug==='icu-optimization';
  const nav=[{section:'intro',label:tr(l,'首页','Home'),href:home,active:r.type==='home'},{section:'projects',label:tr(l,'项目','Projects'),href:route(l,'projects',base),active:r.type==='projects'||(r.type==='project'&&!research)},{section:'research',label:tr(l,'科研','Research'),href:route(l,'project',base,'icu-optimization'),active:research},{section:'notes',label:tr(l,'笔记','Notes'),href:route(l,'notes',base),active:r.type==='notes'||r.type==='note'},{section:'about',label:tr(l,'关于','About'),href:route(l,'about',base),active:r.type==='about'}];
  return `<a class="skip-link" href="#main">${tr(l,'跳转到内容','Skip to content')}</a>
  <header class="site-header"><div class="nav-wrap">
    <a class="brand" href="${home}" aria-label="${e(t(profile.name,l))}">
      <img src="${url('favicon.svg',base)}" width="34" height="34" alt="">
      <span class="brand-text">wanli<span>.</span>dev</span>
    </a>
    <nav id="nav-links" class="nav-links" aria-label="${tr(l,'主导航','Main navigation')}">
      ${nav.map(x=>`<a data-section="${x.section}" class="nav-link ${x.active?'active':''}" href="${x.href}"${x.active?' aria-current="page"':''}>${e(x.label)}</a>`).join('')}
    </nav>
    <div class="nav-tools">
      <button hidden type="button" class="icon-button open-search" data-quick-open aria-label="${tr(l,'搜索全站','Search site')}" aria-controls="quick-search" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k">${icon('search',19)}<kbd aria-hidden="true">Ctrl K</kbd></button>
      ${r.type!=='home'?`<button hidden type="button" class="icon-button motion-toggle" aria-pressed="false" aria-label="${tr(l,'暂停页面动效','Pause page motion')}" data-pause="${tr(l,'暂停页面动效','Pause page motion')}" data-resume="${tr(l,'恢复页面动效','Resume page motion')}"><span class="motion-pause"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 3h2.5v10H4zm5.5 0H12v10H9.5z"/></svg></span><span class="motion-resume" hidden><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="m4 2 9 6-9 6z"/></svg></span></button>`:''}
      <a class="icon-button language" href="${alt}" aria-label="${tr(l,'Switch to English','切换中文')}">${l==='zh'?'EN':'中文'}</a>
      <button class="icon-button theme-toggle" type="button" aria-label="${tr(l,'切换深浅色主题','Toggle color theme')}"><span class="sun-icon">${icon('sun',20)}</span><span class="moon-icon">${icon('moon',20)}</span></button>
      <button type="button" class="mobile-menu icon-button" aria-label="${tr(l,'打开导航','Open navigation')}" aria-expanded="false" data-open="${tr(l,'打开导航','Open navigation')}" data-close="${tr(l,'关闭导航','Close navigation')}" aria-controls="nav-links">${icon('menu',20)}</button>
    </div>
  </div></header>`;
}
function footer(l:Locale,base:string):string{
  return `<footer class="footer"><canvas aria-hidden="true" class="pixel-city last-city"></canvas><div class="footer-inner"><div><strong>wanli<span class="muted">.dev</span></strong><p>${e(t(profile.name,l))}</p></div><div class="footer-links"><a href="${profile.github}" target="_blank" rel="noopener noreferrer">${icon('github')} GitHub</a>${profile.email ? `<a href="mailto:${profile.email}">${icon('mail')} ${tr(l,'邮件','Email')}</a>` : ''}${profile.resume ? `<a href="${url(profile.resume,base)}" download>${icon('download')} ${tr(l,'简历','Resume')}</a>` : ''}</div><span class="copyright">© 2026 ${e(t(profile.name,l))}<br>Astro · TypeScript · Tailwind CSS</span></div></footer>`;
}
function noteCard(n:Note,l:Locale,base:string):string{
  return `<a class="note-card" href="${route(l,'note',base,n.slug)}"><span class="note-icon">${icon('file',20)}</span><div><span class="note-category">${e(t(n.category,l))}</span><h3>${e(t(n.title,l))}</h3><p>${e(t(n.summary,l))}</p></div><span class="note-arrow">${icon('right')}</span></a>`;
}
function home(l:Locale,base:string):string{
  const pulse = 'h21q3 0 5 -3t5 3h9l3 4 6 -23 5 33 4 -14h8q4 -10 10 0h24';
  const trace = `<svg class="pulse-trace" width="210" height="42" viewBox="0 0 200 42" fill="none" aria-hidden="true">
    <path id="pulse-line" d="M0 22${pulse}${pulse}" pathLength="100"/>
    <use href="#pulse-line"/></svg>`;
  const currents = `<svg class="currents" viewBox="0 0 800 140" preserveAspectRatio="none" fill="none" aria-hidden="true">
    ${Array.from({length:18},(_,i)=>`<path pathLength="100" d="M0 ${72+i*3} C185 ${-88+i*11},256 ${246-i*12},410 ${69-i*2} S640 ${175-i*11},800 ${34+i*5}" stroke="hsl(${190+4*i} 90% 66%)" />`).join('')}
  </svg>`;
  return `${casebookHero(l,base)}${casebookWork(l,base)}
  <section class="section" id="about">${sectionHead('02','BACKGROUND',tr(l,'教育与技术栈','Background & toolkit'),'',link(route(l,'about',base),tr(l,'更多关于我','More about me'),'quiet-link','arrow'))}<div class="background-grid"><div class="panel education"><h3>${tr(l,'教育经历','Education')}</h3>${profile.education.map((x,i)=>`<div class="edu-row"><div class="edu-mark">${i===0?'DUT':'BUCT'}</div><div><h4>${e(t(x.school,l))}</h4><p>${e(t(x.degree,l))}</p><small>${e(x.period)}</small><p class="edu-note">${e(t(x.note,l))}</p></div></div>`).join('')}</div><div class="panel stack"><h3>${tr(l,'技术栈','Technical toolkit')}</h3>${profile.skills.map(g=>`<div class="skill-group"><h4>${e(t(g.label,l))}</h4>${tags(g.items)}</div>`).join('')}</div></div></section>
  <section class="section" id="research">${sectionHead('03','RESEARCH',tr(l,'科研方向','Research'),'',trace)}<article class="research-panel"><div><span class="soft-tag">${tr(l,'硕士研究 · 开题阶段','Master’s research proposal')}</span><h3>${tr(l,'容量约束下 ICU 持续照护优先级配置的多目标优化与方案选择','Multi-objective optimization and solution selection for capacity-constrained ICU continued care')}</h3><p>${tr(l,'在患者入住 ICU 48 小时后，如果可用床日有限，如何确定持续照护的优先级？我计划比较不同分配方案的预期获益和群体选择率，并检验资源预测误差对结果的影响。','How should a limited budget of ICU bed-days be allocated 48 hours after admission? I plan to compare expected benefit and group selection rates across policies and test their sensitivity to inaccurate resource forecasts.')}</p>${link(route(l,'project',base,'icu-optimization'),tr(l,'查看研究设计','Read methodology & scope'),'quiet-link','arrow')}</div><div class="research-objectives"><div><span>01</span><strong>${tr(l,'资源消耗','Resource usage')}</strong><span>${tr(l,'预测床日','Predicted bed-days')}</span></div><div><span>02</span><strong>${tr(l,'群体机会公平','Opportunity fairness')}</strong><span>${tr(l,'群体选择率','Group selection rates')}</span></div><div><span>03</span><strong>${tr(l,'总体效用','Total utility')}</strong><span>${tr(l,'估计增量获益','Estimated utility')}</span></div></div></article></section>
  <section class="section" id="notes">${sectionHead('04','FIELD NOTES',tr(l,'技术笔记','Engineering notes'),'',link(route(l,'notes',base),tr(l,'所有笔记','All notes'),'quiet-link','arrow'))}<div class="notes-list">${notes.slice(0,3).map(n=>noteCard(n,l,base)).join('')}</div></section>
  <section class="contact-panel">${currents}<div><h2>${tr(l,'联系我','Get in touch')}</h2><p>${tr(l,'欢迎交流 Java 后端、AI 应用开发与智能决策相关的实习机会。','Open to internship conversations in backend development, AI applications and intelligent decision systems.')}</p></div>${profile.email ? `<a class="btn primary" href="mailto:${profile.email}">${icon('mail')} ${tr(l,'发送邮件','Send an email')} ${icon('arrow')}</a>` : `<a class="btn primary" href="${profile.github}">${icon('github')} GitHub ${icon('arrow')}</a>`}</section>`;
}
export function body(r:Route,base:string):string{
  const l = r.locale;
  const content = r.type==='home' ? home(l,base)
    : r.type==='about' ? about(l,base)
    : r.type==='project' ? projectDetail(projects.find(p=>p.slug===r.slug)!,l,base)
    : r.type==='projects' ? projectIndex(l,base)
    : r.type==='note' ? noteReader(notes.find(n=>n.slug===r.slug)!,l,base)
    : noteIndex(l,base);
  const scripts = ['site','quick-search','page-motion'];
  if (r.type==='home'||r.type==='project') scripts.push('flow-view');
  if (r.type==='projects'||r.type==='project') scripts.push('instruments','gallery');
  if (r.type==='project' && !['food-engine','local-life'].includes(r.slug!)) scripts.push('case-lab');
  if (r.type==='home') scripts.push('sculpture','instruments','kinetic');
  if (r.type==='notes'||r.type==='note') scripts.push('note-index');
  if (r.type==='project'&&r.slug==='food-engine') scripts.push('signal-stage');
  scripts.push('pixel-scene');
  if (r.type==='home'||r.type==='projects') scripts.push('pixel-bot');
  return `${header(r,base)}<main id="main" data-page="${r.type}" class="container antialiased ${r.type==='home'?'home-page':'inner-page'}">${content}</main>${quickSearch(l,base)}${footer(l,base)}
    ${scripts.map(file=>`<script src="${url(file+'.js',base)}" defer></script>`).join('')}`;
}
export function document(r:Route,base:string,styles:string):string{return `<!doctype html><html lang="${r.locale==='zh'?'zh-CN':'en'}"><head>${head(r,base,styles)}</head><body>${body(r,base)}</body></html>`;}
