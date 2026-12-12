// Run against the Astro output, or pass offline-preview for the dependency-free build.
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root = resolve(process.argv[2] || 'dist');
const output = resolve('qa/final');
mkdirSync(output, { recursive: true });
const pages = readdirSync(root, { recursive: true })
  .filter(file => file.endsWith('index.html'))
  .map(file => file.replaceAll('\\','/').replace(/index\.html$/, ''));
assert(pages.includes('') && pages.includes('en/'), 'Missing bilingual homepages');
const prefix = (process.env.PAGES_BASE || '').replace(/\/+$/, '') + '/';
const base = 'https://portfolio.test' + prefix;
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined });
const failures = [];
const widths = [1440, 768, 390, 320];

async function open(width, options = {}) {
  const page = await browser.newPage({
    viewport: { width, height: width >= 1000 ? 960 : 844 },
    colorScheme: 'light', ...options,
  });
  page.setDefaultTimeout(5500);
  page.on('pageerror', error => failures.push(error.message));
  // Serve the exact files from disk, including subpath deployments, without opening a port.
  await page.route('**/*', async route => {
    const href = route.request().url();
    if (href.startsWith(base)) {
      let path = decodeURIComponent(new URL(href).pathname.slice(prefix.length));
      if (!path || path.endsWith('/')) path += 'index.html';
      const file = resolve(root, path);
      if (file.startsWith(root + sep)) {
        try { await route.fulfill({ path: file }); return; } catch {}
      }
    }
    failures.push('Unresolved request ' + href);
    await route.abort();
  });
  return page;
}

async function interact(page, width) {
  const get = selector => page.locator(selector);
  await page.goto(base);
  await get('.terrain-controls button').nth(1).click();
  assert.equal(await get('.terrain-controls button').nth(1).getAttribute('aria-pressed'), 'true');
  await get('.terrain-controls button').first().click();
  if (width <= 760) {
    await get('.mobile-menu').click();
    assert(await get('.nav-links').isVisible());
    await page.keyboard.press('Escape');
    assert(await get('.mobile-menu').evaluate(el => el.matches(':focus')));
  }
  if (width === 1440 || width === 390) {
    await page.mouse.click(1,1);
    await page.screenshot({ path: resolve(output, `home-${width}.png`), fullPage: true });
  }
  for (const feature of await get('.feature').all()) {
    await feature.locator('.demo-open').click();
    const dialog = feature.locator('dialog');
    assert(await dialog.isVisible());
    const steps = dialog.locator('[data-flow-step]');
    await steps.first().click();
    await page.keyboard.press('ArrowRight');
    assert.equal(await steps.nth(1).getAttribute('aria-pressed'), 'true');
    assert(await dialog.locator('[data-panel="1"]').isVisible());
    if (width === 390) await page.screenshot({path:resolve(output,'dialog-'+await dialog.locator('.runtime-flow').getAttribute('data-project')+'.png')});
    await page.keyboard.press('Escape');
    assert(!await dialog.isVisible());
  }
  await get('.theme-toggle').click();
  await get('.language').click();
  assert.equal(await get('html').getAttribute('data-theme'),'dark');
  assert.equal(await get('html').getAttribute('lang'),'en');
  if (width === 1440) await page.screenshot({path: resolve(output,'dark-en.png')});
  await get('.feature.agents h3 a').click();
  await get('.related-notes a').first().click();
  assert((await get('.note-disclaimer a').getAttribute('href')).endsWith('/projects/research-compass/'));
  await page.goto(base + 'notes/');
  await get('.journal input').fill('RocketMQ');
  await get('button[data-topic="backend"]').click();
  assert.equal(await get('.journal-entry:visible').count(), 1);
  await get('.language').click();
  assert.equal(await get('.journal input').inputValue(), 'RocketMQ');
  await get('.journal-entry:visible').click();
  await page.goBack();
  assert.equal(await get('.journal-entry:visible').count(), 1);
  await get('.journal input').fill('unmatched-search-term');
  await get('.journal-empty button').click();
  assert.equal(await get('.journal-entry:visible').count(), await get('.journal-entry').count());
  await page.goto(base+'projects/local-life/');
  await get('.scenario-picker select').selectOption({index:2});
  assert.equal(await get('.qa-cites').textContent(),'〔店铺〕');
  await get('.scenario-picker select').selectOption({index:0});
  assert.equal(await get('.qa-cites').textContent(),'〔店铺、优惠券〕');
  await page.goto(base+'projects/');
  await get('.atlas-index summary').click();
  await get('[data-map-tab]').first().click();
  await page.keyboard.press('ArrowRight');
  assert(await get('[data-map-view="food-engine"]').isVisible());
}

try {
  for (const width of widths) {
    const page = await open(width);
    for (const path of pages) {
      await page.goto(base + path);
      const check = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        headings: document.querySelectorAll('h1').length,
        missingTarget: [...document.querySelectorAll('[aria-controls]')].some(el => !document.getElementById(el.getAttribute('aria-controls'))),
      }));
      if (check.overflow > 1 || check.headings !== 1 || check.missingTarget) failures.push({width,path,...check});
    }
    await interact(page,width);
    await page.close();
    console.log(`${width}px · ${pages.length} pages checked`);
  }
  const reduced = await open(390,{reducedMotion:'reduce'});
  await reduced.goto(base);
  await reduced.locator('.demo-open').first().click();
  assert(await reduced.locator('dialog[open] [data-flow-play]').isHidden());
  await reduced.locator('dialog[open] [data-flow-step]').last().click();
  await reduced.close();
  const basic = await open(320,{javaScriptEnabled:false});
  await basic.goto(base);
  assert(await basic.locator('.nav-links').isVisible());
  assert(await basic.locator('.demo-open').first().isHidden());
  await basic.goto(base+'en/notes/');
  assert(await basic.locator('.journal-entry').first().isVisible());
  await basic.close();
  assert.deepEqual(failures, []);
  console.log('PASS: navigation, walkthroughs, theme, language, filters, citations, reduced motion and no-JS fallback.');
} finally {
  await browser.close();
}
