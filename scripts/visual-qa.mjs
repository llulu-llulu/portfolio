import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const round=process.argv[2]||'round1';
const dir=resolve('qa',round);mkdirSync(dir,{recursive:true});mkdirSync('public/assets',{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined,args:['--no-sandbox','--disable-gpu']});
try {
  const pdf=await browser.newPage();await pdf.goto(pathToFileURL(resolve('scripts/resume.html')).href);await pdf.pdf({path:'public/assets/wanli-lu-resume.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});await pdf.close();
  const builds=spawn(process.execPath,['--experimental-strip-types','scripts/build-offline.mjs'],{stdio:'inherit',windowsHide:true});await new Promise((resolve,reject)=>builds.on('exit',c=>c===0?resolve():reject(new Error('Preview generation failed'))));
  // The sandbox may block loopback sockets. Intercept browser requests and
  // fulfill the exact generated static files, preserving ordinary URL semantics.
  const origin='http://portfolio.local';
  const base=(process.env.PAGES_BASE||'').replace(/\/$/,'');
  const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.pdf':'application/pdf'};
  const serve=async(route)=>{
    let path=decodeURIComponent(new URL(route.request().url()).pathname);
    if(base)path=path.slice(base.length);
    let f=resolve('offline-preview','.'+path);
    if(existsSync(f)&&statSync(f).isDirectory())f=join(f,'index.html');
    if(!existsSync(f)){await route.fulfill({status:404,body:'Not found'});return;}
    const ext=f.slice(f.lastIndexOf('.'));await route.fulfill({path:f,contentType:mime[ext]||'application/octet-stream'});
  };
  try {
    const root=origin+base+'/';
    const urls=['','en/','projects/','en/projects/','notes/','en/notes/',...['research-compass','food-engine','local-life','icu-optimization'].flatMap(x=>[`projects/${x}/`,`en/projects/${x}/`]),...['cache-aside','bounded-agents','icu-decision'].flatMap(x=>[`notes/${x}/`,`en/notes/${x}/`])];
    const results=[];const errors=[];let downloadVerified=false, downloadCompleted=false, downloadError=null;
    for(const viewport of [{width:1440,height:900},{width:768,height:1024},{width:390,height:844},{width:320,height:800}]){
      const page=await browser.newPage({viewport,colorScheme:'light',deviceScaleFactor:1});
      await page.route(origin+'/**',serve);
      page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
      for(const path of urls){const response=await page.goto(root+path);await page.evaluate(() => document.fonts.ready);const layout=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,h1:document.querySelector('h1')?.textContent,lang:document.documentElement.lang,bodyHeight:document.body.scrollHeight}));results.push({path,viewport:viewport.width,status:response?.status(),...layout,overflow:layout.scroll>layout.width+1});}
      if([1440,390].includes(viewport.width)){await page.goto(root);await page.screenshot({path:join(dir,`home-${viewport.width}-light.png`),fullPage:true});await page.screenshot({path:join(dir,`home-${viewport.width}-viewport.png`)});if(viewport.width===1440){const pdfCheck=await page.evaluate(async()=>{const a=document.querySelector('.hero-actions a[download]');const response=await fetch(a.href);const bytes=new Uint8Array(await response.arrayBuffer());return {status:response.status,bytes:bytes.length,magic:String.fromCharCode(...bytes.slice(0,5))}});const promise=page.waitForEvent('download');await page.locator('.hero-actions a[download]').click();const dl=await promise;downloadVerified=dl.suggestedFilename()==='wanli-lu-resume.pdf'&&pdfCheck.status===200&&pdfCheck.bytes>1000&&pdfCheck.magic==='%PDF-';try{await dl.saveAs(join(dir,'resume-download.pdf'));downloadCompleted=true}catch(e){downloadError=String(e.message)}if(!downloadVerified)errors.push('Resume route or download-event check failed');}await page.locator('.theme-toggle').click();await page.waitForTimeout(220);await page.screenshot({path:join(dir,`home-${viewport.width}-dark.png`),fullPage:true});await page.locator('.language').click();await page.evaluate(()=>document.fonts.ready);if(await page.locator('html').getAttribute('lang')!=='en'||await page.locator('html').getAttribute('data-theme')!=='dark')errors.push('Theme/language persistence failure');await page.screenshot({path:join(dir,`home-${viewport.width}-en-dark.png`)});await page.locator('.theme-toggle').click();await page.goto(root+'projects/local-life/');await page.screenshot({path:join(dir,`detail-${viewport.width}.png`),fullPage:true});await page.locator('.language').click();await page.evaluate(()=>document.fonts.ready);if(!page.url().endsWith('/en/projects/local-life/'))errors.push('Detail language switch did not retain slug');await page.locator('.theme-toggle').click();await page.waitForTimeout(220);await page.screenshot({path:join(dir,`detail-${viewport.width}-en-dark.png`),fullPage:true});await page.locator('.theme-toggle').click();}
      if(viewport.width<760){await page.goto(root);await page.locator('.mobile-menu').click();if(await page.locator('.mobile-menu').getAttribute('aria-expanded')!=='true'||!await page.locator('#nav-links').isVisible())errors.push('Mobile menu failed to open');await page.keyboard.press('Escape');if(await page.locator('.mobile-menu').getAttribute('aria-expanded')!=='false')errors.push('Mobile menu failed to close');}
      await page.close();
    }
    const resumeFile=resolve('offline-preview/assets/wanli-lu-resume.pdf');const resumeStatus=existsSync(resumeFile)&&statSync(resumeFile).size>1000?200:404;if(resumeStatus!==200)errors.push('Resume PDF unavailable');
    const failed=results.filter(x=>x.overflow||x.status!==200||!x.h1);
    writeFileSync(join(dir,'results.json'),JSON.stringify({root,results,failed,errors,resumeStatus,downloadVerified,downloadCompleted,downloadError},null,2));console.log(`Checked ${results.length} page/viewport pairs; ${failed.length} failures, ${errors.length} interaction/resource errors; verified PDF download: ${downloadVerified}.`);if(failed.length||errors.length||!downloadVerified)process.exitCode=1;
  } finally {}
} finally {await browser.close();}
