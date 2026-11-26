import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join, dirname, sep } from 'node:path';
const root=resolve(process.argv[2]||'dist');
const base=(process.env.PAGES_BASE||'').replace(/\/+$/,'');
const htmls=[];
function walk(p){for(const item of readdirSync(p,{withFileTypes:true})){const child=join(p,item.name);if(item.isDirectory())walk(child);else if(child.endsWith('.html'))htmls.push(child);}}
walk(root);
const external=new Set(),fail=[];let refs=0;
for(const file of htmls){const html=readFileSync(file,'utf8');for(const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){
  const href=m[1].replaceAll('&amp;','&');if(/^(https?:|mailto:)/i.test(href)){external.add(href);continue;}if(href.startsWith('data:'))continue;
  refs++;const [path,fragment]=href.split('#');let target=file;
  if(path){let local=path.split('?')[0];if(base&&local.startsWith(base+'/'))local=local.slice(base.length);target=local.startsWith('/')?resolve(root,'.'+decodeURIComponent(local)):resolve(dirname(file),decodeURIComponent(local));if(!target.startsWith(root+sep)&&target!==root){fail.push(`${file}: ${href} escapes output`);continue;}if(existsSync(target)&&statSync(target).isDirectory())target=join(target,'index.html');}
  if(!existsSync(target)){fail.push(`${file}: missing ${href}`);continue;}if(fragment&&target.endsWith('.html')&&!readFileSync(target,'utf8').includes(`id="${fragment}"`))fail.push(`${file}: missing fragment ${href}`);
}}
console.log(`${htmls.length} HTML pages / ${refs} internal links and assets / ${external.size} distinct external destinations`);
for(const item of external)console.log(`External: ${item}`);
if(fail.length){for(const item of fail)console.error(item);process.exitCode=1;}else console.log('PASS: all internal routes, fragments and assets resolve.');
