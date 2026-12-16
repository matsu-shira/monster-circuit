// Run with the game served at 127.0.0.1:8000.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {track}=require('../qa/006/soundtrack-routing.cjs');
(async()=>{
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage();
    const missing=[];
    page.on('request',r=>{if(/\/audio\/\d+_/.test(r.url()))missing.push(r.url())});
    await page.goto('http://127.0.0.1:8000/?soundtrack=temporary');
    await page.locator('.storySkip').click();
    await page.evaluate(()=>{muted=false;music()});
    await page.waitForFunction(()=>musicKey==='01_oath'&&!bgm.paused&&bgm.currentTime>0);
    await page.evaluate(()=>{closeTitle();mode='battle'});
    for(let floor=1;floor<=50;floor++){
      const key=await page.evaluate(n=>{f=n;music();return musicKey},floor);
      assert.equal(key,track({floor}));
      await page.waitForFunction(()=>bgm.src.startsWith('data:audio/wav')&&bgm.readyState>=2&&!bgm.paused);
    }
    assert.equal(await page.evaluate(()=>{muted=true;music();return bgm.paused}),true);
    assert.deepEqual(missing,[]);
    console.log('Temporary title, 50 battle routes and mute OK');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
