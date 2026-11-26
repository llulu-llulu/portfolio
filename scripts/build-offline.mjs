// Same data, renderer and CSS as the Astro entry; not an Astro build substitute.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { allRoutes, routePath, url } from '../src/lib/content.ts';
import { document } from '../src/lib/render.ts';

const output = resolve('offline-preview');
const base = process.env.PAGES_BASE || '/';
if (output !== join(process.cwd(), 'offline-preview')) throw new Error('Refusing unexpected output path');
// Only writes generated preview files; never removes the directory recursively on Windows.
mkdirSync(output,{recursive:true});
cpSync('public',output,{recursive:true});
const css=readFileSync('src/styles/global.css','utf8').replace(/^@import "tailwindcss";\s*/,'');
writeFileSync(join(output,'global.css'),css);
for (const r of allRoutes()) {
  const dir=join(output,routePath(r)); mkdirSync(dir,{recursive:true});
  writeFileSync(join(dir,'index.html'),document(r,base,`<link rel="stylesheet" href="${url('global.css',base)}">`));
}
console.log(`Generated ${allRoutes().length} pages in ${output} (shared-renderer offline preview).`);
