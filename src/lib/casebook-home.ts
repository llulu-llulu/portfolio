import { pixelBot } from './pixel-bot.ts';
import { toolRibbon } from './tool-ribbon.ts';
import { profile, projects, routeUrl, t, url, type Locale, type Project } from './content.ts';
import { flowView } from './flow-view.ts';

const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const play = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5z" fill="currentColor" stroke-width="1"/></svg>';

// Hand-drawn 16 px signature. Keep the actual name as heading text.
const signature = `<svg aria-hidden="true" class="name-pixels" viewBox="0 0 51 16" fill="currentColor" shape-rendering="crispEdges">
  <path d="M0 1h6v3H5v2H4v1h1v1h1v5H3v-2h1V9H3V8H2v8H0zM2 3v3h1V4h1V3z" fill-rule="evenodd"/>
  <path transform="translate(1)" d="M10 0h2v3h4v2h-4v2h4v2h-4v5h2v-4h2v6H6v-6h2v4h2V9H6V7h4V5H7V3h3z"/>
  <path transform="translate(19)" d="M0 1h15v2H7v2h7v9h-1v1h-1v1H8v-2h3v-1h1V7H7v2H6v2H5v2H4v1H3v1H2v1H0v-3h1v-1h1v-1h1V9h1V7h1V3H0z"/>
  <path transform="translate(36)" fill-rule="evenodd" d="M1 0h13v9H9v1h5v2H9v2h6v2H0v-2h6v-2H1v-2h5V9H1zM3 2v2h3V2zM9 2v2h3V2zM3 5v2h3V5zM9 5v2h3V5z"/>
</svg>`;

export function casebookHero(locale: Locale, base: string): string {
  const zh = locale === 'zh';
  const github = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2.2c-3.2.69-3.87-1.36-3.87-1.36-.52-1.34-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.27-5.25-5.69 0-1.26.45-2.29 1.18-3.1-.12-.3-.51-1.47.12-3.06 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.64 1.59.24 2.76.12 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.68.41.36.79 1.07.79 2.15v3.21c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .8Z"/></svg>`;
  const scenes = zh ? ['黑洞','光结','焰环','星球'] : ['Eclipse','Knot','Flare','Orb'];
  const specialties = zh ? ['AI Agent 开发','多智能体协作','高并发交易','RAG 系统开发'] : ['AI Agents','Multi-agent AI','Order Systems','RAG Systems'];
  const marks = [
    '<g transform="rotate(-25 12 12)"><circle cx="12" cy="12" r="6.6"/><ellipse cx="12" cy="12" rx="11.4" ry="2.6"/></g>',
    '<path d="M6.5 7C2 15 13 22 18 18S12 2 8 4s-9 13-3 15 18-5 16-10S9 6 6.5 7Z"/>',
    '<path d="M2 9c6-11 13 11 20 0M2 13c6-11 13 11 20 0M2 17c6-11 13 11 20 0"/>',
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  ];
  return `<section class="intro" aria-labelledby="intro-name">
    <canvas class="pixel-city home-city" aria-hidden="true"></canvas>
    ${pixelBot(locale)}
    <canvas class="constellations" aria-hidden="true"></canvas>
    <div class="bio-copy">
      <p class="intro-status"><i aria-hidden="true"></i>${zh?'正在寻找实习机会':'Open to internships'}</p>
      <h1 id="intro-name"><b>${esc(t(profile.name,locale))}</b>${zh?signature:''}<span aria-hidden="true"></span></h1>
      <p class="bio-role">${zh?'Java 后端':'Java Backend'} <span>/</span> <b class="specialties"><span class="role-static">${specialties[0]}</span>${specialties.map((name,index)=>`<i aria-hidden="true" data-role-index="${index}">${name}</i>`).join('')}</b></p>
      <p class="intro-text">${zh?'大连理工大学管理科学与工程硕士在读。<br>我做高并发订单系统和多智能体应用，<span>也研究 ICU 资源分配。</span>':'I’m a master’s student at Dalian University of Technology. I build order processing systems and AI agents, and study ICU resource allocation.'}</p>
      <div class="intro-actions">
        <a class="action-main" href="#projects">${zh?'探索项目':'Explore projects'} ${arrow}</a>
        <a class="action-git" href="${esc(profile.github)}" target="_blank" rel="noopener noreferrer">${github} GitHub</a>
        ${profile.resume?`<a href="${esc(url(profile.resume,base))}" download>${zh?'简历':'Résumé'}</a>`:''}
      </div>
    </div>
    <div class="sculpture-stage" data-scene="0">
      <img width="1305" height="930" fetchpriority="high" src="${url('assets/eclipse.jpg',base)}" alt="${zh?'蓝紫色星尘围绕黑洞旋转':'Blue and violet stardust orbiting a black hole'}">
      <canvas width="870" height="620" aria-label="${zh?'三维光雕，拖动或按方向键旋转，按 Home 复位':'Light sculpture. Drag or use arrow keys to rotate, Home to reset.'}"></canvas>
      <button class="stage-expand" type="button" hidden aria-haspopup="dialog" aria-controls="observatory" aria-label="${zh?'全屏探索':'Explore fullscreen'}" title="${zh?'全屏探索':'Explore fullscreen'}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>
        ${zh?'全屏探索':'Fullscreen'}
      </button>
      <div class="stage-dock">
        <div class="sculpture-controls" role="group" aria-label="${zh?'切换光雕形态':'Sculpture shape'}" hidden>
          ${scenes.map((scene,i)=>`<button type="button" aria-label="${scene}" title="${scene}" aria-pressed="${i===0}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.45" aria-hidden="true">${marks[i]}</svg></button>`).join('')}
          <span class="sculpture-name" aria-live="polite">${scenes[0]}</span>
        </div>
        <button hidden type="button" class="icon-button motion-toggle" aria-pressed="false" aria-label="${zh?'暂停页面动效':'Pause page motion'}" data-pause="${zh?'暂停页面动效':'Pause page motion'}" data-resume="${zh?'恢复页面动效':'Resume page motion'}"><span class="motion-pause"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 3h2.5v10H4zm5.5 0H12v10H9.5z"/></svg></span><span class="motion-resume" hidden><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="m4 2 9 6-9 6z"/></svg></span></button>
      </div>
      <div class="drag-prompt" aria-hidden="true">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10c-7 2-6 7 5 7s13-6 4-7m-6 4 3 3-3 3"/><circle cx="12" cy="8" r="4"/></svg>
        ${zh?'拖动旋转 · 点击扩散':'Drag to rotate · Tap to ripple'}
      </div>
    </div>
  </section>
  <dialog id="observatory" aria-label="${zh?'全屏粒子互动':'Fullscreen particle playground'}">
    <div class="sky-head">
      <div><small>WANLI.DEV &nbsp; / &nbsp; WEBGL</small><p class="sky-scene">${scenes[0]}</p></div>
      <form method="dialog"><button class="sky-close" aria-label="${zh?'退出全屏':'Exit fullscreen'}"><svg width="23" height="23" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="m5 5 14 14 M5 19 19 5"/></svg></button></form>
    </div>
    <div class="sky-tools">
      <label>${zh?'缩放':'Zoom'}<input type="range" id="sky-zoom" min="65" max="175" step="5" value="100"><output for="sky-zoom">100%</output></label>
      <button type="button" class="sky-reset">${zh?'复位':'Reset'}</button>
    </div>
    <p class="sky-tips">${zh?'拖动旋转 · 点击扩散':'Drag to rotate · Tap to ripple'}<span>${zh?' · 数字键 1–4 切换 · Esc 退出':' · 1–4 to switch · Esc to exit'}</span></p>
  </dialog>
  ${toolRibbon(locale)}`;
}

function feature(project: Project, locale: Locale, base: string) {
  const zh = locale==='zh', agent = project.slug==='research-compass';
  const title = esc(t(project.title,locale));
  const href = routeUrl({locale, type:'project', slug:project.slug},base);
  const tools = agent ? ['Python','FastAPI','LiteLLM'] : ['Java','Redis','RocketMQ'];
  const category = agent ? (zh?'多智能体':'Multi-agent AI') : (zh?'后端工程':'Backend');
  return `<article class="feature ${agent?'agents':'orders'}">
    <img width="420" height="360" alt="" src="${url('assets/'+(agent?'compass':'order')+'-core.svg',base)}">
    <div class="feature-copy">
      <p class="feature-label">${esc(project.number)} <span>/</span> ${category}</p>
      <h3><a href="${href}">${title} ${arrow}</a></h3>
      <p class="feature-description">${esc(t(project.subtitle,locale))}</p>
      <ul>${tools.map(tool=>`<li>${tool}</li>`).join('')}</ul>
    </div>
    <button type="button" class="demo-open" aria-haspopup="dialog" aria-label="${zh?'查看流程演示':'View walkthrough'} · ${title}" hidden>${play} ${zh?'流程演示':'Walkthrough'}</button>
    <dialog class="walkthrough" aria-label="${title}">
      <div class="walkthrough-head"><a href="${href}">${title} ${arrow}</a><form method="dialog"><button aria-label="${zh?'关闭':'Close'}">×</button></form></div>
      ${flowView(project.slug,locale)}
    </dialog>
  </article>`;
}

export function casebookWork(locale: Locale, base: string): string {
  const zh = locale === 'zh';
  const featured = projects.filter(p=>['research-compass','food-engine'].includes(p.slug));
  const others = projects.filter(p=>!featured.includes(p));
  return `<section id="projects" aria-labelledby="projects-title">
    <div class="section-head"><h2 id="projects-title">${zh?'精选项目':'Selected work'}${zh?'<small>Selected work</small>':''}</h2>
      <a class="quiet-link" href="${routeUrl({locale,type:'projects'},base)}">${zh?'全部项目':'All projects'} ${arrow}</a></div>
    <div class="featured-grid">${featured.map(p=>feature(p,locale,base)).join('')}</div>
    <div class="more-work">${others.map(p=>`<a href="${routeUrl({locale,type:'project',slug:p.slug},base)}">
      <span>${esc(p.number)}</span><div><h3>${esc(t(p.title,locale))}</h3><p>${esc(t(p.subtitle,locale))}</p></div>${arrow}</a>`).join('')}</div>
  </section>`;
}
