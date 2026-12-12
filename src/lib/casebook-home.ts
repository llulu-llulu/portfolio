import { profile, projects, routeUrl, t, url, type Locale, type Project } from './content.ts';
import { flowView } from './flow-view.ts';

const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const play = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5z" fill="currentColor" stroke-width="1"/></svg>';

export function casebookHero(locale: Locale, base: string): string {
  const zh = locale === 'zh';
  const github = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2.2c-3.2.69-3.87-1.36-3.87-1.36-.52-1.34-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.27-5.25-5.69 0-1.26.45-2.29 1.18-3.1-.12-.3-.51-1.47.12-3.06 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.64 1.59.24 2.76.12 3.06.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.68.41.36.79 1.07.79 2.15v3.21c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .8Z"/></svg>`;
  const scenes = zh ? ['山脊','涟漪','波谷'] : ['Ridges','Ripples','Valley'];
  return `<section class="intro" aria-labelledby="intro-name">
    <div class="bio-copy">
      <p class="intro-status"><i aria-hidden="true"></i>${zh?'正在寻找实习机会':'Open to internships'}</p>
      <h1 id="intro-name">${esc(t(profile.name,locale))}<span aria-hidden="true">.</span></h1>
      <p class="bio-role">${zh?'Java 后端':'Java Backend'} <span>/</span> ${zh?'AI Agent 开发':'AI Agents'}</p>
      <p class="intro-text">${zh?'大连理工大学管理科学与工程硕士在读。<br>我开发高并发订单系统和多智能体应用，也研究 ICU 资源分配。':'I’m a master’s student at Dalian University of Technology. I build order processing systems and AI agents, and study ICU resource allocation.'}</p>
      <div class="intro-actions">
        <a class="action-main" href="#projects">${zh?'查看项目':'View projects'} ${arrow}</a>
        <a class="action-git" href="${esc(profile.github)}" target="_blank" rel="noopener noreferrer">${github} GitHub</a>
        ${profile.resume?`<a href="${esc(url(profile.resume,base))}" download>${zh?'简历':'Résumé'}</a>`:''}
      </div>
    </div>
    <div class="terrain">
      <canvas width="800" height="480" aria-hidden="true"></canvas>
      <div class="terrain-controls" role="group" aria-label="${zh?'切换曲面':'Choose a surface'}" hidden>
        ${scenes.map((scene,i)=>`<button type="button" aria-label="${scene}" title="${scene}" aria-pressed="${i===0}"><span></span></button>`).join('')}
      </div>
    </div>
  </section>`;
}

function feature(project: Project, locale: Locale, base: string) {
  const zh = locale==='zh', agent = project.slug==='research-compass';
  const title = esc(t(project.title,locale));
  const href = routeUrl({locale, type:'project', slug:project.slug},base);
  const tools = agent ? ['Python','FastAPI','LiteLLM'] : ['Java','Redis','RocketMQ'];
  const category = agent ? (zh?'多智能体':'Multi-agent AI') : (zh?'后端工程':'Backend');
  return `<article class="feature ${agent?'agents':'orders'}">
    <img width="280" height="266" alt="" src="${url('assets/'+(agent?'agents':'orders')+'.svg',base)}">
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
    <div class="section-head"><h2 id="projects-title">${zh?'精选项目':'Selected work'}</h2>
      <a class="quiet-link" href="${routeUrl({locale,type:'projects'},base)}">${zh?'全部项目':'All projects'} ${arrow}</a></div>
    <div class="featured-grid">${featured.map(p=>feature(p,locale,base)).join('')}</div>
    <div class="more-work">${others.map(p=>`<a href="${routeUrl({locale,type:'project',slug:p.slug},base)}">
      <span>${esc(p.number)}</span><div><h3>${esc(t(p.title,locale))}</h3><p>${esc(t(p.subtitle,locale))}</p></div>${arrow}</a>`).join('')}</div>
  </section>`;
}
