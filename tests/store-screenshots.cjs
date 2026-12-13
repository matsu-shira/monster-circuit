const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 await page.addInitScript(()=>{let seed=149;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 fs.mkdirSync('store-screenshots',{recursive:true});
 await page.goto('http://127.0.0.1:8000/');
 await page.locator('.storySkip').click();
 const session=await page.context().newCDPSession(page);
 async function frame(scale){
  await session.send('Emulation.setDeviceMetricsOverride',{width:Math.round(1920/scale),height:Math.round(1080/scale),deviceScaleFactor:scale,mobile:false});
 }
 async function capture(name){
 await page.evaluate(async()=>{for(const i of document.images)i.loading='eager';await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.getClientRects().length).map(i=>i.decode()));});
 await page.locator('.boss-intro').waitFor({state:'detached'});
 await page.waitForTimeout(900);
 const {data}=await session.send('Page.captureScreenshot',{format:'png'});
 const png=Buffer.from(data,'base64');
 if(png.readUInt32BE(16)!==1920||png.readUInt32BE(20)!==1080)throw Error(name+' unexpected dimensions');
 fs.writeFileSync('store-screenshots/'+name+'.png',png);
 }
 await page.locator('button[onclick="newTitleGame()"]').click();
 const relic=page.locator('button.relic-card').first();
 if(await relic.isVisible()){await frame(5/3);await capture('02-relic');await frame(1);await relic.click()}
 await page.locator('button[onclick^="choose("]').first().waitFor();
 await page.locator('.mc-draft').evaluate(e=>e.scrollIntoView());await capture('03-draft');
 for(let i=0;i<3;i++)await page.locator('button[onclick="choose('+i+')"]').click();
 await page.locator('button[onclick="beginDraft()"]').click();
 await page.locator('button[onclick^="act("]').first().waitFor();
 await capture('04-battle');
 await page.evaluate(()=>{enemy.forEach(m=>m.hp=0);mode='exchange';render();const choice=document.querySelector('.result-banner').parentElement.querySelector('details');choice.open=true;choice.scrollIntoView({block:'center'})});
 await capture('05-exchange');
 await page.evaluate(()=>{eventId=9;mode='event';render();scrollTo(0,0)});
 await frame(1.5);await capture('06-event');await frame(1);
 await page.evaluate(()=>{f=7;start();b=enemy.findIndex(m=>m.boss);render()});
 await page.evaluate(()=>scrollTo(0,0));await capture('07-boss');
 await page.evaluate(()=>{f=43;draft();if(relicOffers.length)chooseRelic(relicOffers[0]);pick=[1,0,2];beginDraft()});
 await capture('08-high-floor');
 await frame(1920/1360);
 await page.evaluate(()=>{
  recordSeen(DATA.monsters.slice(0,36));openRecords();
  const section=document.querySelector('.dex-entry').closest('section');
  section.scrollIntoView();
  const row=section.querySelectorAll('.dex-entry');
  const last=Array.from(row).filter(e=>e.getBoundingClientRect().top<innerHeight-100).pop();
  const view=document.querySelector('#recordsScreen');
  view.scrollTop+=Math.max(0,last.getBoundingClientRect().bottom-innerHeight+8);
 });
 await capture('01-dex');
 if(errors.length)throw Error(errors.join('\n'));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
