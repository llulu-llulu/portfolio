import { projects, routeUrl, t, url, type Locale } from './content.ts';

const escapeText = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const arrow = '<span class="spread-arrow" aria-hidden="true">↗</span>';

function cover(slug: string, base: string): string {
  if (slug === 'research-compass') {
    return `<div class="spread-art compass-art" aria-hidden="true"><img loading="lazy" decoding="async" width="820" height="820" alt="" src="${url('assets/compass-instrument.webp',base)}"></div>`;
  }
  if (slug === 'food-engine') {
    return '<div class="spread-art receipt-art" aria-hidden="true"><div class="print-roll"><b>A17</b><div class="ticket-rule"></div><small>Redis&nbsp; → &nbsp;RocketMQ<br>→ &nbsp;MySQL</small><i></i></div></div>';
  }
  if (slug === 'local-life') {
    return '<div class="spread-art paper-map" aria-hidden="true"><div class="map-sheet"><i></i><i></i><i></i><b></b></div></div>';
  }
  if (slug === 'icu-optimization') {
    const wave = Array.from({length:24}, (_,i)=> {
      const points = Array.from({length:62}, (_,j)=>{
        const x=j*9-20, elevation=47*Math.exp(-((j-25-i*.37)**2)/92);
        return `${j?'L':'M'}${x} ${(32+i*6+9*Math.sin(j*.10+i*.08)-elevation).toFixed(1)}`;
      }).join(' ');
      return `<path d="${points}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
    }).join('');
    return `<div class="spread-art strata-art" aria-hidden="true"><svg viewBox="0 0 500 188" preserveAspectRatio="xMidYMid slice">${wave}</svg></div>`;
  }
  return `<div class="spread-art proof-art" aria-hidden="true"><img loading="lazy" decoding="async" width="823" height="900" alt="" src="${url('assets/rebalancing-preview.webp',base)}"></div>`;
}

export function workSpreads(locale: Locale, base: string): string {
  const zh=locale==='zh';
  const entries=projects.map(project=>({
    slug:project.slug, name:t(project.title,locale), description:t(project.subtitle,locale),
    tools:project.tags.slice(0,3).join(' · '), href:routeUrl({locale,type:'project',slug:project.slug},base)
  }));
  entries.push({slug:'portfolio-studio',name:zh?'衡量':'Hengliang',description:zh?'投资组合分析与调仓模拟':'Portfolio analysis and rebalancing simulator',tools:'Python · SQLite · GitHub',href:'https://github.com/llulu-llulu/portfolio-studio'});
  const items=entries.map(entry=>`<article class="folio-entry folio-${entry.slug}"><a class="spread-link" href="${escapeText(entry.href)}">
    ${cover(entry.slug,base)}
    <div class="spread-caption"><p class="spread-tools">${escapeText(entry.tools)}</p><h3>${escapeText(entry.name)}</h3><p class="spread-summary">${escapeText(entry.description)}</p></div>${arrow}
  </a></article>`).join('');
  return `<section id="projects" class="work-spreads" aria-labelledby="spreads-title"><div class="spreads-head">
    <h2 id="spreads-title">${zh?'精选作品':'Selected work'}</h2>
    <a href="${routeUrl({locale,type:'projects'},base)}">${zh?'项目目录':'Project index'} <span aria-hidden="true">↗</span></a>
    </div><div class="spread-grid">${items}</div></section>`;
}
