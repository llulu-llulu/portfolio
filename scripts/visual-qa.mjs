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
  page.setDefaultTimeout(15000);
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

async function sculpture(page) {
  const ribbon = page.locator('.tool-ribbon');
  assert(await ribbon.isVisible(), 'Missing technology ribbon');
  const firstGroup = ribbon.locator('.tool-ribbon-track > ul').first();
  assert(await firstGroup.locator('li').first().isVisible() && await firstGroup.getAttribute('aria-hidden') !== 'true',
    'Missing primary group in technology ribbon');
  const stage = page.locator('.sculpture-stage');
  const canvas = stage.locator('canvas');
  const fallback = stage.locator('img').first();
  const controls = stage.locator('.sculpture-controls');
  const scenes = controls.locator('button');
  const expand = stage.locator(':scope > button.stage-expand');
  const observatory = page.locator('dialog#observatory');
  async function checkScene(index) {
    const current = await stage.evaluate(el => ({
      scene: el.dataset.scene,
      pressed: [...el.querySelectorAll('.sculpture-controls button')].map(b => b.getAttribute('aria-pressed')),
    }));
    assert.equal(current.scene, String(index));
    assert.deepEqual(current.pressed, [0, 1, 2, 3].map(i => String(i === index)));
  }
  assert.equal(await canvas.count(), 1);
  assert(await fallback.evaluate(img => img.complete && img.naturalWidth > 0), 'Sculpture fallback missing');
  assert.equal(await expand.count(), 1);
  assert.equal(await observatory.count(), 1);
  assert(await observatory.isHidden());
  await checkScene(0);
  if (!await controls.isVisible()) {
    assert(!await stage.evaluate(el => el.classList.contains('has-gl')));
    assert(await expand.isHidden());
    assert(await fallback.isVisible());
    assert(await canvas.isHidden() || await canvas.evaluate(el => getComputedStyle(el).opacity === '0'));
    return;
  }
  // The controls become available just before the first WebGL frame.
  await page.locator('.sculpture-stage.has-gl').waitFor();
  assert(await canvas.isVisible());
  for (const index of [1, 2, 3, 0]) {
    await scenes.nth(index).click();
    await checkScene(index);
  }
  const parent = await stage.evaluateHandle(el => el.parentElement);
  await expand.click();
  await observatory.locator('.sculpture-stage .sculpture-controls').waitFor();
  assert.equal(await stage.count(), 1, 'The expanded stage must reuse the original canvas');
  for (const key of ['2', '3', '4', '1']) {
    await page.keyboard.press(key);
    await checkScene(Number(key) - 1);
  }
  await page.keyboard.press('Escape');
  await observatory.waitFor({ state: 'hidden' });
  await expand.waitFor({ state: 'visible' });
  assert(await stage.evaluate((el, original) => el.parentElement === original, parent));
  await parent.dispose();
  await checkScene(0);
}

async function palette(page, width, english) {
  const dialog = page.locator('#quick-search');
  const input = dialog.locator('#quick-query');
  const opener = page.locator('[data-quick-open]:visible').first();
  if (width <= 760) {
    await opener.click();
    assert(await dialog.isVisible());
    await page.keyboard.press('Escape');
    assert(await dialog.isHidden());
    assert(await opener.evaluate(el => el.matches(':focus')));
  }
  await page.keyboard.press('Control+k');
  assert(await input.evaluate(el => el.matches(':focus')));
  await input.fill(english ? '研策罗盘' : 'Research Compass');
  const selected = dialog.locator('a[aria-selected=true]');
  const prefix = base + (english ? 'en/' : '');
  assert.equal(await selected.evaluate(a => a.href), prefix + 'projects/research-compass/');
  await input.fill('RocketMQ');
  assert.equal(await selected.evaluate(a => a.href), prefix + 'projects/food-engine/');
  await page.keyboard.press('ArrowDown');
  const note = prefix + 'notes/order-redelivery/';
  assert.equal(await selected.evaluate(a => a.href), note);
  assert.equal(await input.getAttribute('aria-activedescendant'), await selected.getAttribute('id'));
  await page.keyboard.press('ArrowUp');
  assert.equal(await selected.evaluate(a => a.href), prefix + 'projects/food-engine/');
  if (english) {
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.waitForURL(note);
    await page.goto(prefix);
  } else {
    await page.keyboard.press('Escape');
    assert(await dialog.isHidden());
  }
}

async function interact(page, width) {
  const get = selector => page.locator(selector);
  await page.goto(base);
  assert.equal(await get('html').getAttribute('data-theme'), 'dark');
  await sculpture(page);
  assert(await get('.home-city').evaluate(canvas=>canvas.width>0 && canvas.height>0));
  const bot = get('.intro .pixel-bot');
  await bot.click();
  assert.equal(await bot.getAttribute('data-face'), '1');
  const motion = get('.motion-toggle');
  if (width === 1440 || await motion.isVisible()) {
    await motion.click();
    assert.equal(await get('html').getAttribute('data-motion'), 'paused');
    assert.equal(await motion.getAttribute('aria-pressed'), 'true');
    await motion.click();
    assert.equal(await get('html').getAttribute('data-motion'), 'active');
    assert.equal(await motion.getAttribute('aria-pressed'), 'false');
  }
  await palette(page, width, false);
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
  assert.equal(await get('html').getAttribute('data-theme'),'light');
  assert.equal(await get('html').getAttribute('lang'),'en');
  if (width === 1440) await page.screenshot({path: resolve(output,'light-en.png')});
  await palette(page, width, true);
  await get('.feature.agents h3 a').click();
  await get('.related-notes a').first().click();
  assert((await get('.note-disclaimer a').getAttribute('href')).endsWith('/projects/research-compass/'));
  await page.goto(base + 'notes/');
  await get('.journal input').fill('RocketMQ');
  await get('button[data-topic="backend"]').click();
  assert.equal(await get('.journal-entry:visible').count(), 1);
  await get('.language').click();
  await page.waitForURL(url => url.pathname.endsWith('/en/notes/') && url.searchParams.get('q') === 'RocketMQ');
  await get('.journal-controls').waitFor({ state: 'visible' });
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
  const bar = get('.gallery-bar');
  await bar.locator('[data-group=ai]').click();
  assert.equal(await get('.exhibit:visible').count(), 2);
  await bar.locator('[data-layout=list]').click();
  assert.equal(await get('.exhibits[data-view=list] .exhibit[data-topics~=ai]:visible').count(), 2);
  await bar.locator('[data-group=all]').click();
  assert(await get('.exhibits').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await bar.locator('[data-layout=grid]').click();
  assert.equal(await get('.exhibits[data-view=grid] .exhibit:visible').count(), await get('.exhibit').count());
  await get('.atlas-index summary').click();
  await get('[data-map-tab]').first().click();
  await page.keyboard.press('ArrowRight');
  assert(await get('[data-map-view="food-engine"]').isVisible());
  for (const [section, path] of [['about','about/'], ['research','projects/icu-optimization/']]) {
    if (await get('.nav-links').isHidden()) await get('.mobile-menu').click();
    const link = get(`.nav-links [data-section="${section}"]`);
    await link.click();
    await page.waitForURL(base + path);
    assert.equal(await link.getAttribute('aria-current'), 'page');
    if (section === 'about') assert(await get('.about-page h1').isVisible());
  }
  const limit = get('#lab-limit');
  await limit.press('Home');
  assert.match(await get('.lab-result strong').textContent(), /^0 \/ 6/);
  await limit.press('End');
  assert.match(await get('.lab-result strong').textContent(), /^6 \/ 6/);
  assert.equal(await get('.lab-pair[data-fit=true]').count(), 6);
  const flow = get('.runtime-flow[data-project="icu-optimization"]');
  await flow.locator('.runtime-chart:visible .runtime-node[data-at="2"]').click();
  assert.equal(await flow.getAttribute('data-playing'), 'false');
  assert.equal(await flow.locator('[data-flow-step="2"]').getAttribute('aria-pressed'), 'true');
  assert(await flow.locator('[data-panel="2"]').isVisible());
  assert.equal(await flow.locator('.runtime-chart:visible .runtime-edge[data-current=true]').count(), 3);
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
  assert.equal(await reduced.locator('html').getAttribute('data-motion'), 'paused');
  assert(await reduced.locator('.motion-toggle').isHidden());
  await sculpture(reduced);
  await reduced.locator('.demo-open').first().click();
  assert(await reduced.locator('dialog[open] [data-flow-play]').isHidden());
  await reduced.locator('dialog[open] [data-flow-step]').last().click();
  await reduced.close();
  const noGL = await open(390);
  await noGL.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...options) {
      return type === 'webgl2' ? null : original.call(this, type, ...options);
    };
  });
  await noGL.goto(base);
  await sculpture(noGL);
  assert(await noGL.locator('.sculpture-controls').isHidden());
  await noGL.locator('.demo-open').first().click();
  assert(await noGL.locator('.walkthrough[open]').isVisible());
  await noGL.close();
  const basic = await open(320,{javaScriptEnabled:false});
  await basic.goto(base);
  await sculpture(basic);
  assert(await basic.locator('.nav-links').isVisible());
  assert(await basic.locator('.demo-open').first().isHidden());
  await basic.goto(base+'en/notes/');
  assert(await basic.locator('.journal-entry').first().isVisible());
  await basic.close();
  assert.deepEqual(failures, []);
  console.log('PASS: pixel companion, gallery, research lab, about, sculpture, expanded view, technology ribbon, command palette, navigation, walkthroughs, theme, language, filters, citations, reduced motion and no-JS fallback.');
} finally {
  await browser.close();
}
