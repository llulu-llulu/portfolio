import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export type Locale = 'zh' | 'en';
export type Localized = Record<Locale, string>;
export type Text = string | Localized;
export interface Project {
  slug: string; number: string; kind: string; period: Text; title: Localized; subtitle: Localized;
  summary: Localized; tags: string[]; status: Localized; metrics: {value:string;label:Localized}[];
  problem: Localized; role: Localized; highlights: Localized[];
  architecture: {label:Localized;nodes:string[]}[];
  sequence: {from:string;to:string;action:Localized}[];
  evidence: Localized; github?: string;
  media: {kind:'image'|'video';src:string;caption:Localized}[];
  code: {title:string;language:string;label:Localized;url?:string;content:string}[];
}
export interface Note { project?:string; source?:string; slug:string; date:string; category:Localized; title:Localized; summary:Localized; sections:{title:Localized;body:Localized}[] }
interface Profile { name:Localized; email:string; github:string; githubHandle:string; resume:string; role:Localized; education:{school:Localized;degree:Localized;period:string;note:Localized}[]; skills:{label:Localized;items:string[]}[] }
const root = join(process.cwd(), 'src', 'content');
const read = <T,>(path:string):T => JSON.parse(readFileSync(join(root,path),'utf8').replace(/^\uFEFF/,''));
export const profile = read<Profile>('profile.json');
export const projects = readdirSync(join(root,'projects')).filter(p=>p.endsWith('.json')).map(p=>read<Project>('projects/'+p)).sort((a,b)=>a.number.localeCompare(b.number));
export const notes = read<Note[]>('notes.json');
export function t(value:Text, locale:Locale):string { return typeof value==='string' ? value : value[locale]; }
export type Route = { locale:Locale; type:'home'|'about'|'projects'|'project'|'notes'|'note'; slug?:string };
export function allRoutes():Route[] { return (['zh','en'] as const).flatMap(locale=>[
  {locale,type:'home' as const},{locale,type:'about' as const},{locale,type:'projects' as const}, ...projects.map(p=>({locale,type:'project' as const,slug:p.slug})),
  {locale,type:'notes' as const}, ...notes.map(n=>({locale,type:'note' as const,slug:n.slug})),
]); }
export function routePath(route:Route):string { return [route.locale==='en'?'en':'',route.type==='home'?'':route.type==='project'?'projects':route.type==='note'?'notes':route.type,route.slug||''].filter(Boolean).join('/'); }
export function url(path:string,base='/'):string { const clean=base.replace(/\/+$/,''); return `${clean}/${path.replace(/^\/+|\/+$/g,'')}${path && !/\.[a-z0-9]+$/i.test(path)?'/':''}`; }
export function routeUrl(route:Route,base='/'):string {return url(routePath(route),base);}
