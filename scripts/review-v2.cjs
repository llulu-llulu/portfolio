const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,headless:true,args:['--no-sandbox']});
 const base=process.env.REVIEW_URL||'http://127.0.0.1:4317/';
 const pages=fs.readdirSync('dist',{recursive:true}).filter(x=>x.endsWith('index.html')).map(x=>x.replace(/index\.html$/,''));
 const failures=[],errors=[];
 for(const width of [1440,768,390,320]){
   const page=await browser.newPage({viewport:{width,height:width>800?900:844},colorScheme:'light'});
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url()+' '+r.status())});
   for(const pagePath of pages){
     await page.goto(base+pagePath);await page.evaluate(()=>document.fonts.ready);
     if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))failures.push([width,pagePath]);
   }
   await page.goto(base);
   for(const button of await page.locator('[data-map-tab]').all()){
     await button.click();const key=await button.getAttribute('data-map-tab');
     if(!await page.locator('[data-map-view="'+key+'"]').isVisible())errors.push('atlas '+key);
   }
   await page.locator('[data-map-tab]').first().click();
   await page.locator('[data-map-tab]').first().press('ArrowRight');
   if(!await page.locator('[data-map-view="food-engine"]').isVisible())errors.push('keyboard atlas');
   await page.locator('[data-map-tab]').first().click();
   await page.waitForTimeout(400);
   if([1440,390].includes(width)){
     await page.screenshot({path:'qa/v2/home-'+width+'.png'});
     await page.locator('#projects').screenshot({path:'qa/v2/work-'+width+'.png'});
     await page.locator('.theme-toggle').click();await page.locator('.language').click();
     if(await page.locator('html').getAttribute('data-theme')!=='dark')errors.push('theme persistence');
     await page.screenshot({path:'qa/v2/dark-en-'+width+'.png'});
     await page.goto(base+'projects/local-life/');await page.screenshot({path:'qa/v2/case-'+width+'.png'});
   }
   const download=page.waitForEvent('download');await page.locator('footer a[download]').click();const file=await download;await file.saveAs('qa/v2/download.pdf');
   if(!fs.readFileSync('qa/v2/download.pdf').subarray(0,5).equals(Buffer.from('%PDF-')))errors.push('PDF download');
   await page.close();
 }
 await browser.close();const report={pages:pages.length,viewports:[1440,768,390,320],failures,errors};
 fs.writeFileSync('qa/v2/report.json',JSON.stringify(report,null,2));console.log(report);if(failures.length||errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
