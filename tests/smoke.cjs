const { chromium, webkit, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
  if (match[1].trim()) new vm.Script(match[1]);
}
new vm.Script(fs.readFileSync('relics.js', 'utf8'));
for (const name of ['peace','tower','disaster','resolve']) {
  const data = fs.readFileSync('assets/story-' + name + '.webp');
  assert.equal(data.toString('ascii',0,4),'RIFF');
  assert.equal(data.toString('ascii',8,12),'WEBP');
}
async function check(engine, options, label) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage(options);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:8000/');
    await page.locator('#mcStory').waitFor({state:'visible'});
    for (let i=0;i<5;i++) {
      await page.waitForFunction(i => {
        const el=document.querySelector('#mcStory');
        return el?.dataset.scene===String(i) && el.querySelector('.storyArt').style.backgroundImage.includes('story-');
      }, i);
      if(i<4) await page.evaluate(() => storyNext());
    }
    await page.locator('.storySkip').click();
    await page.locator('#mcStory').waitFor({state:'detached'});
    await page.locator('button[onclick="newTitleGame()"]').click();
    const relic = page.locator('button.relic-card').first();
    if(await relic.isVisible()) await relic.click();
    for(let i=0;i<3;i++) await page.locator('button[onclick="choose('+i+')"]').click();
    await page.locator('button[onclick="beginDraft()"]').click();
    const move=page.locator('button[onclick^="act("]:enabled').first();
    await move.waitFor({state:'visible'});
    await move.click();
    await page.waitForFunction(() => !busy);
    assert.deepEqual(errors, []);
    console.log(label + ': opening, skip, draft and first battle action passed');
  } finally { await browser.close(); }
}
(async()=> {
  await check(chromium, {viewport:{width:1280,height:800}}, 'Desktop Chromium');
  await check(webkit, devices['iPhone 13'], 'iPhone WebKit emulation');
})().catch(e=>{console.error(e);process.exitCode=1;});
