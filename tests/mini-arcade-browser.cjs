// Browser regression checks for the isolated cleanup branch. No live network or user data.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const base = 'http://127.0.0.1:8765';
const results = [];
let browser;
async function scenario(name, run, options = {}) {
  const context = await browser.newContext({ locale: 'de-CH', acceptDownloads: true,
    viewport: {width: 1280, height: 800}, ...options });
  const errors = [];
  try {
    // Permit only the isolated test origin. Browser DNS also blocks external hosts.
    await context.route('**/*', route => {
      const u = new URL(route.request().url());
      return u.origin === base || ['data:', 'blob:'].includes(u.protocol)
        ? route.continue() : route.abort();
    });
    await context.routeWebSocket('**/*', ws => {
      if (new URL(ws.url()).host === new URL(base).host) ws.connectToServer();
      else ws.close();
    });
    await context.addInitScript(() => {
      if (location.origin === 'http://127.0.0.1:8765' && localStorage.getItem('miniArcade.language') === null)
        localStorage.setItem('miniArcade.language', '6');
    });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', async d => {
      if (d.type() === 'confirm') await d.accept();
      else { errors.push('Unexpected dialog: ' + d.message()); await d.dismiss(); }
    });
    await run(page, context);
    assert.deepEqual(errors, [], 'uncaught browser errors');
    results.push({name, status: 'passed'});
  } catch (error) {
    results.push({name, status: 'failed', error: String(error), browserErrors: errors});
  } finally { await context.close(); }
}
async function ready(page, url = '/index.html') {
  const response = await page.goto(base + url);
  assert(response && response.ok(), 'navigation failed');
  await page.waitForFunction(() => !!window.arcadeMenu && !!window.arcadeUi && !!window.arcadeBackup);
}
async function arcadeMenu(page, mode) {
  await ready(page);
  await page.locator('#menuCards button[data-mode="' + mode + '"]').click();
  await page.locator('#sub').waitFor({state:'visible'});
}
async function arcadeSettings(page) {
  await page.locator('#settings').click();
  await page.locator('#panel details').nth(4).waitFor({state:'visible'});
  assert.equal(await page.locator('#panel details').count(), 5);
}
async function checkbox(page) {
  const group = page.locator('#panel details').nth(1);
  if (!await group.evaluate(el => el.open)) await group.locator('summary').click();
  return group.locator('input[type=checkbox]').first();
}
(async () => {
  browser = await chromium.launch({headless:true,args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
  try {
    for (const mode of [0,1,2]) {
      await scenario('Arcade ' + mode + ': settings, ranks, stats, start and keyboard', async page => {
        await arcadeMenu(page, mode);
        await arcadeSettings(page);
        const field = await checkbox(page);
        const original = await field.isChecked();
        await field.setChecked(!original);
        await arcadeMenu(page, mode);
        await arcadeSettings(page);
        assert.equal(await (await checkbox(page)).isChecked(), !original, 'setting persisted');
        await page.locator('#back').click();
        await page.locator('#ranks').click();
        await page.locator('#panel').waitFor({state:'visible'});
        assert((await page.locator('#panel').innerText()).trim().length > 0);
        await page.locator('#back').click();
        await page.locator('#stats').click();
        await page.locator('#panel').waitFor({state:'visible'});
        assert((await page.locator('#panel').innerText()).trim().length > 0);
        await page.locator('#back').click();
        await page.locator('#play').click();
        if (await page.locator('#panel').isVisible())
          await page.locator('#panel').getByRole('button',{name:'Spielen',exact:true}).click();
        await page.locator('#c').waitFor({state:'visible'});
        await page.keyboard.down('ArrowLeft');
        await page.keyboard.up('ArrowLeft');
        await page.locator('#pause').click();
      });
    }
    await scenario('Complete backup download and restore', async page => {
      await arcadeMenu(page, 0);
      await arcadeSettings(page);
      const field = await checkbox(page);
      const saved = await field.isChecked();
      const data = page.locator('#panel details').nth(4);
      await data.locator('summary').click();
      const downloaded = page.waitForEvent('download');
      await data.getByRole('button',{name:'Gesamtsicherung exportieren',exact:true}).click();
      const file = await downloaded;
      const tmp = await fs.mkdtemp(path.join(os.tmpdir(),'arcade-regression-'));
      try {
        const target = path.join(tmp,'backup.json');
        await file.saveAs(target);
        const parsed = JSON.parse(await fs.readFile(target,'utf8'));
        assert.equal(parsed.format,'mini-arcade-complete');
        assert(Array.isArray(JSON.parse(parsed.payload)));
        await field.setChecked(!saved);
        const reload = page.waitForEvent('framenavigated', {predicate:f => f === page.mainFrame()});
        await data.locator('input[type=file]').first().setInputFiles(target);
        await reload;
        await arcadeMenu(page,0);
        await arcadeSettings(page);
        assert.equal(await (await checkbox(page)).isChecked(),saved,'restored setting');
      } finally { await fs.rm(tmp,{recursive:true,force:true}); }
    });
    await scenario('Pixel Rush settings and solo start', async page => {
      await ready(page,'/pixel-rush.html');
      await page.locator('#screen button[onclick="show(\'settings\')"]').click();
      await page.locator('.settingsCategory29').first().waitFor({state:'visible'});
      assert.equal(await page.locator('.settingsCategory29').count(),5);
      await page.locator('.settingsCategory29').first().click();
      await page.locator('.settingsPanel29').waitFor({state:'visible'});
      await page.locator('.settingsHead29 button').click();
      await page.locator('.settingsHead29 button').click();
      await page.locator('#screen button.play-action').click();
      await page.locator('#screen button[onclick="chooseVariant(\'normal\')"]').click();
      await page.locator('#screen button[onclick="instructions(0)"]').click();
      const start = page.locator('#screen button[onclick="start(0)"]');
      if (await start.isVisible()) await start.click();
      await page.locator('#screen canvas').waitFor({state:'visible'});
      await page.keyboard.press('ArrowLeft');
      await page.locator('#pause').click();
    });
    await scenario('Character page and shared utilities', async page => {
      await ready(page,'/characters.html');
      await page.locator('#screen h2').waitFor({state:'visible'});
      assert.equal(await page.evaluate(() => window.arcadeUtils.isHexColor('#abcdef')),true);
      assert(await page.locator('#screen button').count() > 0);
    });
    await scenario('Offline service worker and cache', async (page,context) => {
      await ready(page);
      await page.waitForFunction(() => navigator.serviceWorker.controller !== null, {timeout:30000});
      await context.setOffline(true);
      await page.reload();
      await page.locator('#menuCards button[data-mode="0"]').click();
      await page.locator('#sub').waitFor({state:'visible'});
      await page.locator('#settings').click();
      await page.locator('#panel details').first().waitFor({state:'visible'});
    },{serviceWorkers:'allow'});
    await scenario('Mobile layout and local load measurement', async page => {
      await ready(page);
      assert(await page.locator('#menuCards button[data-mode="0"]').isVisible());
      const measurement = await page.evaluate(() => {
        const n = performance.getEntriesByType('navigation')[0];
        return {domContentLoadedMs:n.domContentLoadedEventEnd,loadMs:n.loadEventEnd,
          transferBytes:n.transferSize,heapBytes:performance.memory?.usedJSHeapSize ?? null,
          horizontalOverflow:document.documentElement.scrollWidth > innerWidth + 1};
      });
      console.log('MEASUREMENT',JSON.stringify(measurement));
      assert(!measurement.horizontalOverflow,'horizontal viewport overflow');
    },{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  } finally { await browser.close(); }
  console.log(JSON.stringify(results,null,2));
  if (results.some(x=>x.status==='failed')) process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
