// Same data, renderer and CSS as the Astro entry; not an Astro build substitute.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { allRoutes, routePath, url } from '../src/lib/content.ts';
import { document } from '../src/lib/render.ts';

const output = resolve('offline-preview');
const base = process.env.PAGES_BASE || '/';
if (output !== join(process.cwd(), 'offline-preview')) throw new Error('Refusing unexpected output path');
// Only writes generated preview files; never removes the directory recursively on Windows.
mkdirSync(output,{recursive:true});
// Copy regular files only. Some Windows filesystems reject cpSync copying directory attributes.
function copyAssets(source, destination) {
  mkdirSync(destination, { recursive: true });
  for (const item of readdirSync(source, { withFileTypes: true })) {
    const from = join(source, item.name), to = join(destination, item.name);
    if (item.isDirectory()) copyAssets(from, to);
    else if (item.isFile()) copyFileSync(from, to);
  }
}
copyAssets('public', output);
const css=readFileSync('src/styles/global.css','utf8').replace(/^@import "tailwindcss";\s*/,'');
writeFileSync(join(output,'global.css'),css);
for (const r of allRoutes()) {
  const dir=join(output,routePath(r)); mkdirSync(dir,{recursive:true});
  writeFileSync(join(dir,'index.html'),document(r,base,`<link rel="stylesheet" href="${url('global.css',base)}">`));
}
console.log(`Generated ${allRoutes().length} pages in ${output} (shared-renderer offline preview).`);
