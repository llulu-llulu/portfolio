import { routeUrl, type Locale, type Route } from './content.ts';

export const escape = (v:string) => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const e = escape;
export const tr = (l:Locale,zh:string,en:string)=>l==='zh'?zh:en;
const icons:Record<string,string> = {
  arrow:'<path d="M7 17 17 7M7 7h10v10"/>', right:'<path d="m9 18 6-6-6-6"/>', left:'<path d="m15 18-6-6 6-6"/>',
  github:'<path d="M9 19c-4.8 1.5-4.8-2.5-6.7-3m13.4 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3.1-.4 6.4-1.5 6.4-7A5.4 5.4 0 0 0 19.7 5a5 5 0 0 0-.2-3.9S18.3.7 15.6 2.6a14.4 14.4 0 0 0-7.1 0C5.8.7 4.6 1.1 4.6 1.1A5 5 0 0 0 4.4 5a5.4 5.4 0 0 0-1.5 3.5c0 5.5 3.3 6.6 6.4 7a3.4 3.4 0 0 0-.9 2.6V22"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', download:'<path d="M12 3v12m-4-4 4 4 4-4M5 17v4h14v-4"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19"/>',
  moon:'<path d="M21 13a8.7 8.7 0 0 1-10-10A9 9 0 1 0 21 13Z"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5.25 5.25"/>',
  menu:'<path d="M4 7h16M4 12h16M4 17h16"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
  code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>', file:'<path d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6m-6 4h6"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.6"/><path d="m3 17 6-5 4 3 4-6 4 5"/>', film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 8 5 4-5 4z"/>',
};
export const icon=(name:string,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${icons[name]||icons.arrow}</svg>`;
export const link=(href:string,label:string,cls='',ico='')=>`<a class="${cls}" href="${e(href)}">${e(label)}${ico?icon(ico):''}</a>`;
export const tags=(items:string[])=>`<div class="tags">${items.map(x=>`<span>${e(x)}</span>`).join('')}</div>`;
export const route=(l:Locale,type:Route['type'],base:string,slug?:string)=>routeUrl({locale:l,type,slug},base);
